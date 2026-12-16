import { compile } from '/js/compiler.js';

let currentParams = {};

const navigationControllers = new Map();
const navigationVersions = new Map();

window.currentParams = currentParams;


async function navigate(pageValue, objectid = "main") {

    const insert = document.getElementById(objectid);

    if (!insert) {
        console.error(`Target slot #${objectid} not found!`);
        return;
    }

    // Cancel previous navigation in this container.
    navigationControllers.get(objectid)?.abort();

    const controller = new AbortController();
    navigationControllers.set(objectid, controller);

    const version = (navigationVersions.get(objectid) || 0) + 1;
    navigationVersions.set(objectid, version);

    try {

        // Parse page and parameters.
        const [location, ...queryParts] = pageValue.split("?");
        const query = queryParts.join("?");

        const params = Object.fromEntries(
            new URLSearchParams(query)
        );

        if (objectid === "main") {
            currentParams = params;
            window.currentParams = currentParams;
        }

        if (!location) {
            throw new Error("Invalid page name.");
        }

        // Build page URL.
        const targetUrl =
            `/pages/${location}.html${query ? `?${query}` : ""}`;

        console.log(`[NAVIGATION] ${location} -> #${objectid}`);

        // Fetch page.
        const res = await fetch(targetUrl, {
            signal: controller.signal
        });

        if (!res.ok) {
            throw new Error(`Page missing: ${res.status}`);
        }

        const rawHtml = await res.text();

        if (navigationVersions.get(objectid) !== version) return;

        // Compile page.
        const html = compile(rawHtml);

        if (navigationVersions.get(objectid) !== version) return;

        // Insert into the specified container ONLY.
        insert.innerHTML = html;

        // Update title for main page navigation.
        if (objectid === "main") {
            window.updateFromPage?.(location);
        }

        // Execute injected scripts.
        await executeScripts(insert, controller.signal);

    } catch (err) {

        if (err.name === "AbortError") return;

        if (navigationVersions.get(objectid) !== version) return;

        console.error("Navigation error:", err);

        insert.innerHTML = `
            <div class="object">
                <h3>Error loading content.</h3>
                <p>${escapeHtml(err.message)}</p>
            </div>
        `;

    } finally {

        if (navigationControllers.get(objectid) === controller) {
            navigationControllers.delete(objectid);
        }

    }
}


// Escape error messages.
function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// Execute scripts inside injected pages.
async function executeScripts(container, signal) {

    const scripts = Array.from(
        container.querySelectorAll("script")
    );

    for (const oldScript of scripts) {

        if (signal.aborted) return;

        const newScript = document.createElement("script");

        for (const attr of oldScript.attributes) {
            newScript.setAttribute(attr.name, attr.value);
        }

        // Preserve inline code.
        newScript.textContent = oldScript.textContent;

        if (oldScript.src) {

            await new Promise((resolve, reject) => {

                newScript.onload = resolve;

                newScript.onerror = () => reject(
                    new Error(`Failed to load: ${newScript.src}`)
                );

                oldScript.replaceWith(newScript);

                if (signal.aborted) {
                    newScript.remove();
                    resolve();
                }

            });

        } else {

            oldScript.replaceWith(newScript);

        }

    }

}


// Global navigation function.
window.navigate = navigate;


// Initial loading.
document.addEventListener("DOMContentLoaded", async () => {

    await Promise.all([
        navigate("main", "main"),
        navigate("music", "music")
    ]);

});
