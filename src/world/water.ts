import * as THREE from 'three';
import { colors, noise, print } from './ink';

export const waterUniforms = {
  uTime: { value: 0 },
  uNight: { value: 0 },
  uShore: { value: new THREE.Vector4(0, 0, 1, 1) },
  uSunX: { value: 0 },
  uDeep: { value: new THREE.Color('#0077b8') },
  uShallow: { value: new THREE.Color(colors.cyan) },
  uFoam: { value: new THREE.Color(colors.sheet) },
  uGlow: { value: new THREE.Color(colors.yellow) },
  uTint: print.uTint,
};

/** Flat cyan water with drawn wave lines, foam at the shore and a path of light. */
export function water() {
  const material = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        world.y += sin(world.x * 0.7 + uTime * 1.1) * 0.05 + sin(world.z * 0.9 - uTime * 0.8) * 0.05;
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uNight, uSunX;
      uniform vec4 uShore;
      uniform vec3 uDeep, uShallow, uFoam, uGlow, uTint;
      varying vec3 vWorld;
      ${noise}
      void main() {
        vec2 p = vWorld.xz;
        float far = smoothstep(2.0, -34.0, p.y);
        float shore = (length((p - uShore.xy) / uShore.zw) - 1.0) * uShore.w;
        float wobble = noise(p * 1.3 + uTime * 0.25);

        vec3 color = mix(uShallow, uDeep, step(0.5, far + (wobble - 0.5) * 0.25));

        // Drawn wave lines, longer and calmer far away.
        vec2 q = vec2(p.x * 0.35 + sin(p.y * 0.8) * 0.4 + uTime * 0.12, p.y * 1.5 - uTime * 0.1);
        float line = noise(vec2(q.x * 1.6, floor(q.y) * 7.3));
        float inLine = smoothstep(0.42, 0.46, fract(q.y)) - smoothstep(0.54, 0.58, fract(q.y));
        color = mix(color, uFoam, inLine * step(0.66, line) * 0.9 * (1.0 - uNight * 0.6) * (1.0 - far * 0.75));

        // Light on the water below the sun or moon.
        float spread = 0.8 + (p.y + 30.0) * 0.05;
        float rows = step(0.45, fract(p.y * 0.75 + uTime * 0.12));
        float path = step(abs(p.x - uSunX) + (noise(vec2(floor(p.y * 0.75 + uTime * 0.12), 3.0)) - 0.5) * 2.2, spread);
        color = mix(color, uGlow, path * rows * step(p.y, -5.0));

        // Two rings of foam that breathe around the island.
        float ring = shore + (wobble - 0.5) * 0.35 + sin(uTime * 0.9) * 0.07;
        float foam = 1.0 - smoothstep(0.16, 0.2, ring);
        foam = max(foam, smoothstep(0.42, 0.45, ring) - smoothstep(0.52, 0.55, ring));
        color = mix(color, uFoam, foam);

        gl_FragColor = vec4(color * uTint, 1.0);
      }`,
  });
  const geometry = new THREE.PlaneGeometry(120, 60, 120, 80).rotateX(-Math.PI / 2).translate(0, 0, -18);
  const object = new THREE.Mesh(geometry, material);
  object.frustumCulled = false;
  return object;
}
