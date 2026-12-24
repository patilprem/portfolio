import * as THREE from 'three';

/** Shared by every material, so the whole world is printed the same way. */
export const print = {
  uDot: { value: 7 },
  uTint: { value: new THREE.Color(1, 1, 1) },
  uShade: { value: new THREE.Color(0.42, 0.36, 0.72) },
};

export const colors = {
  paper: '#edf0f2',
  sheet: '#ffffff',
  ink: '#1b2a6b',
  cyan: '#00a3d9',
  magenta: '#e5177b',
  yellow: '#ffd400',
  red: '#f0391f',
  green: '#1f9d55',
};

/** Flat ink with halftone dots in its shadows. A glowing ink keeps its colour at night. */
export function ink(color: string, options: THREE.MeshLambertMaterialParameters = {}, glows = false) {
  const material = new THREE.MeshLambertMaterial({ color, ...options });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, print);
    shader.fragmentShader = `uniform float uDot; uniform vec3 uTint; uniform vec3 uShade;\n${shader.fragmentShader}`.replace(
      '#include <opaque_fragment>',
      `float lit = dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(diffuseColor.rgb, vec3(1.0)), 0.001);
       vec2 cell = mat2(0.866, -0.5, 0.5, 0.866) * gl_FragCoord.xy / uDot;
       float dist = length(fract(cell) - 0.5);
       float radius = clamp(1.05 - lit * 1.3, 0.0, 0.8);
       float dots = 1.0 - smoothstep(radius - 0.1, radius + 0.1, dist);
       dots *= step(0.02, radius);
       vec3 printed = mix(diffuseColor.rgb, diffuseColor.rgb * uShade, dots) * ${glows ? 'mix(uTint, vec3(1.0), 0.85)' : 'uTint'};
       gl_FragColor = vec4(printed, diffuseColor.a);`,
    );
  };
  material.customProgramCacheKey = () => `ink${glows}`;
  return material;
}

export const noise = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
  }`;
