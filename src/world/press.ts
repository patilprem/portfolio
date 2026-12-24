import * as THREE from 'three';

/**
 * The last step of every frame. Each ink is its own printing plate, so the plates
 * can slide out of line and wipe on, as if the picture were being printed.
 */
export function press() {
  const uniforms = {
    uScene: { value: null as THREE.Texture | null },
    /** Offset of the cyan and yellow plates, in shares of the screen. */
    uSlip: { value: new THREE.Vector2() },
    /** How much of the yellow, magenta and cyan plates is printed, 0 to 1. */
    uPrinted: { value: new THREE.Vector3(1, 1, 1) },
    uPaper: { value: new THREE.Color('#edf0f2') },
    /** Fades the picture back to bare paper as the visitor scrolls past. */
    uFade: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D uScene;
      uniform vec2 uSlip;
      uniform vec3 uPrinted, uPaper;
      uniform float uFade;
      varying vec2 vUv;
      float plate(float progress, float edge) { return step(edge, progress * 1.02); }
      void main() {
        // Cyan ink absorbs red, magenta absorbs green and yellow absorbs blue.
        float r = texture2D(uScene, vUv + uSlip).r;
        float g = texture2D(uScene, vUv).g;
        float b = texture2D(uScene, vUv - uSlip * vec2(0.8, 1.2)).b;
        vec3 color = vec3(
          mix(uPaper.r, r, plate(uPrinted.z, vUv.x)),
          mix(uPaper.g, g, plate(uPrinted.y, 1.0 - vUv.x)),
          mix(uPaper.b, b, plate(uPrinted.x, 1.0 - vUv.y))
        );
        gl_FragColor = vec4(mix(color, uPaper, uFade), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  scene.add(quad);
  return { scene, camera: new THREE.Camera(), uniforms };
}
