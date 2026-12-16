import static org.lwjgl.opengl.GL11.*;
import static org.lwjgl.opengl.GL13.GL_TEXTURE0;
import static org.lwjgl.opengl.GL13.glActiveTexture;
import static org.lwjgl.opengl.GL15.GL_ARRAY_BUFFER;
import static org.lwjgl.opengl.GL15.GL_STATIC_DRAW;
import static org.lwjgl.opengl.GL15.glBindBuffer;
import static org.lwjgl.opengl.GL15.glBufferData;
import static org.lwjgl.opengl.GL15.glDeleteBuffers;
import static org.lwjgl.opengl.GL15.glGenBuffers;
import static org.lwjgl.opengl.GL20.glEnableVertexAttribArray;
import java.util.HashMap;
import java.util.Map;
import static org.lwjgl.opengl.GL20.glVertexAttribPointer;
import static org.lwjgl.opengl.GL30.*;
import org.joml.Matrix4f;
import org.joml.Vector3f;

public class Render {
    private final Shader shader;
    private final Map<String, Texture> textures = new HashMap<>();

    public Render() {
        shader = new Shader(
            "/shaders/basic.vert",
            "/shaders/basic.frag"
        );
    }

    private Texture getTexture(String path) {
        if (path == null || path.isEmpty()) {
            return null;
        }
        Texture texture = textures.get(path);
        if (texture == null) {
            texture = new Texture(path);
            textures.put(path, texture);
        }
        return texture;
    }

    public void renderMesh(
        long window,
        Mesh mesh,
        GameObject object,
        Vector3f cameraPosition,
        float yaw,
        float pitch,
        GameSettings settings
    ) {  if (object.physicsType != GameObject.ColliderType.COLLISION) {
        int[] width = new int[1];
        int[] height = new int[1];
        
      org.lwjgl.glfw.GLFW.glfwGetFramebufferSize(window, width, height);
int fbWidth = width[0];
    int fbHeight = height[0];
        int vao = glGenVertexArrays();
        int uvVbo = glGenBuffers();
        int vertexVbo = glGenBuffers();
        int normalVbo = glGenBuffers();
        float yawRadians = (float) Math.toRadians(yaw);
        float pitchRadians = (float) Math.toRadians(pitch);
        
        float aspect = (fbHeight == 0) ? 1.0f : (float) fbWidth / fbHeight;
        
        Vector3f direction = new Vector3f(
            (float)(Math.cos(yawRadians) * Math.cos(pitchRadians)),
            (float)Math.sin(pitchRadians),
            (float)(Math.sin(yawRadians) * Math.cos(pitchRadians))
        ).normalize();

        Vector3f target = new Vector3f(cameraPosition).add(direction);

        Matrix4f view = new Matrix4f().lookAt(
            cameraPosition,
            target,
            new Vector3f(0.0f, 1.0f, 0.0f)
        );
        
        Matrix4f model = new Matrix4f()
            .translate(object.position)
            .rotateXYZ(
                (float)Math.toRadians(object.rotation.x),
                (float)Math.toRadians(object.rotation.y),
                (float)Math.toRadians(object.rotation.z)
            )
            .scale(object.scale);
            
        glBindVertexArray(vao);

        glBindBuffer(GL_ARRAY_BUFFER, vertexVbo);
        glBufferData(GL_ARRAY_BUFFER, mesh.vertices, GL_STATIC_DRAW);
        glVertexAttribPointer(0, 3, GL_FLOAT, false, 0, 0);
        glEnableVertexAttribArray(0);

        glBindBuffer(GL_ARRAY_BUFFER, uvVbo);
        glBufferData(GL_ARRAY_BUFFER, mesh.uvs, GL_STATIC_DRAW);
        glVertexAttribPointer(2, 2, GL_FLOAT, false, 0, 0);
        glEnableVertexAttribArray(2);

        glBindBuffer(GL_ARRAY_BUFFER, normalVbo);
        glBufferData(GL_ARRAY_BUFFER, mesh.normals, GL_STATIC_DRAW);
        glVertexAttribPointer(1, 3, GL_FLOAT, false, 0, 0);
        glEnableVertexAttribArray(1);
        
        Matrix4f projection = new Matrix4f().perspective(
            (float)Math.toRadians(settings.Fov),
            aspect,
            0.1f,
            1000.0f
        );

        shader.bind();
        shader.setFloat("uvScale", object.uvScale);
        shader.setMatrix4("model", model);
        shader.setMatrix4("view", view);
        shader.setMatrix4("projection", projection);
        shader.setVector3f("playerPosition", cameraPosition);
        
        Texture texture = getTexture(object.texture);
        if (texture != null) {
            glActiveTexture(GL_TEXTURE0);
            texture.bind();
            shader.setInt("textureSampler", 0);
        }
        
        glDrawArrays(GL_TRIANGLES, 0, mesh.getVertexCount());

        shader.unbind();
        glBindVertexArray(0);
        glDeleteBuffers(uvVbo);
        glDeleteBuffers(vertexVbo);
        glDeleteBuffers(normalVbo);
        glDeleteVertexArrays(vao);
    }}

    public void renderUI(long window) {

        glEnable(GL_DEPTH_TEST);
    }

    public void cleanUp() {
        shader.cleanUp();
    }
}
