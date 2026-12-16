export function compile(raw) {
    return raw
        // 1. Standard content blocks: [[[ content ]]]
        .replaceAll('[[[', '<div class="block">')
        .replaceAll(']]]', '</div>')

        // 2. Styled buttons: ((( Label )))
        .replace(/\(\(\(([\s\S]*?)\)\)\)/g, (_, label) => 
            `<button class="custom-btn">${label.trim()}</span></button>`
        )

        // 3. Hyperlinks: {{{ Label | url }}}
        .replace(/\{\{\{(.*?)\|(.*?)\}\}\}/g, (_, label, url) => 
            `<a href="${url.trim()}" class="custom-link"><span class="link-glow">${label.trim()}</span></a>`
        );
}