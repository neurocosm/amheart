import {
  CanvasTexture, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, Scene,
  SRGBColorSpace, WebGLRenderer
} from 'three';

export function createRenderer(canvas: HTMLCanvasElement, painted: HTMLCanvasElement, onFailure: () => void) {
  try {
    const renderer = new WebGLRenderer({ canvas, alpha: false, powerPreference: 'low-power' });
    const camera = new OrthographicCamera(-1, 1, 1, -1, .01, 4);
    camera.position.z = 1;
    const scene = new Scene();
    function makeTexture() {
      const texture = new CanvasTexture(painted);
      texture.colorSpace = SRGBColorSpace;
      texture.generateMipmaps = false;
      return texture;
    }
    let texture = makeTexture();
    const geometry = new PlaneGeometry(2, 2);
    const material = new MeshBasicMaterial({ map: texture, toneMapped: false });
    scene.add(new Mesh(geometry, material));
    const handleLoss = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    canvas.addEventListener('webglcontextlost', handleLoss);
    return {
      resize: () => {
        texture.dispose();
        texture = makeTexture();
        material.map = texture;
        renderer.setSize(painted.width, painted.height, false);
      },
      present: () => {
        texture.needsUpdate = true;
        renderer.render(scene, camera);
      },
      dispose: () => {
        canvas.removeEventListener('webglcontextlost', handleLoss);
        geometry.dispose();
        material.dispose();
        texture.dispose();
        renderer.dispose();
      }
    };
  } catch {
    return null;
  }
}
