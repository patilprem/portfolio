import gsap from 'gsap';
import * as THREE from 'three';
import { buttonLabel, headline } from './lettering';
import { fragmentShader, shadowFragment, vertexShader } from './shaders';

const RATIO = 1.36;
const inks = {
  YELLOW: 'vec3(1.0, 0.831, 0.0)',
  MAGENTA: 'vec3(0.898, 0.090, 0.482)',
  CYAN: 'vec3(0.0, 0.639, 0.851)',
  INK: 'vec3(0.106, 0.165, 0.420)',
};

/** Colours are written straight to the screen, so read them without conversion. */
const raw = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);

function roundedBox(width: number, height: number, radius: number, depth: number, bevel: number) {
  const [x, y] = [width / 2 - bevel, height / 2 - bevel];
  const shape = new THREE.Shape();
  shape.moveTo(-x + radius, -y).lineTo(x - radius, -y);
  shape.absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0);
  shape.lineTo(x, y - radius).absarc(x - radius, y - radius, radius, 0, Math.PI / 2);
  shape.lineTo(-x + radius, y).absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI);
  shape.lineTo(-x, -y + radius).absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5);
  return new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 14,
  }).translate(0, 0, bevel);
}

/** A plain material with one light, in the poster's flat colours. */
const solid = (color: string) =>
  new THREE.ShaderMaterial({
    uniforms: { uColor: { value: raw(color) } },
    vertexShader: `varying vec3 vN; void main() { vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uColor; varying vec3 vN; void main() {
      float light = dot(normalize(vN), normalize(vec3(-0.35, 0.55, 0.9)));
      gl_FragColor = vec4(uColor * mix(0.55, 1.0, smoothstep(-0.1, 0.8, light)), 1.0); }`,
  });

export async function createPoster(lettering: string, button: string) {
  const [portrait] = await Promise.all([
    new THREE.TextureLoader().loadAsync('/images/portrait.webp'),
    document.fonts.load('800 100px Anek', lettering),
  ]);
  portrait.colorSpace = THREE.NoColorSpace;
  portrait.premultiplyAlpha = false;
  portrait.anisotropy = 8;
  const label = buttonLabel(button);

  const shared = {
    uTime: { value: 0 },
    uStiff: { value: 0 },
    /** 1 is rolled up, 0 is open. */
    uRoll: { value: 0 },
    uPeel: { value: 0.35 },
    uLift: { value: 0 },
    uPointer: { value: new THREE.Vector2(0.4, -0.5) },
    uPortrait: { value: portrait },
    uLettering: { value: headline(lettering) },
    uLabel: { value: label.texture },
    uButton: { value: 0 },
    uScreen: { value: 0 },
    uLoose: { value: 0 },
  };
  const sheet = new THREE.PlaneGeometry(1, RATIO, 60, 82);
  const layer = (name: string, order: number) => {
    const isPaper = name === 'PAPER';
    const material = new THREE.ShaderMaterial({
      uniforms: { ...shared, uOffset: { value: order * 0.0022 } },
      defines: { PLATE: name, TINT: isPaper ? 'vec3(1.0)' : inks[name as keyof typeof inks] },
      vertexShader,
      fragmentShader,
      side: THREE.DoubleSide,
      transparent: !isPaper,
      depthWrite: isPaper,
      blending: isPaper ? THREE.NoBlending : THREE.CustomBlending,
      blendSrc: THREE.DstColorFactor,
      blendDst: THREE.ZeroFactor,
    });
    const mesh = new THREE.Mesh(sheet, material);
    mesh.renderOrder = order + 1;
    mesh.frustumCulled = false;
    return mesh;
  };

  const group = new THREE.Group();
  const paper = layer('PAPER', 0);
  const plates = ['YELLOW', 'MAGENTA', 'CYAN', 'INK'].map((name, i) => layer(name, i + 1));
  group.add(paper, ...plates);

  // The parts that only exist once it is a screen
  const body = new THREE.Mesh(roundedBox(1, RATIO, 0.08, 0.09, 0.012).translate(0, 0, -0.092), solid('#1b2a6b'));
  body.visible = false;
  const key = new THREE.Group();
  key.position.set(0, 0.165 - RATIO / 2, 0.002);
  key.visible = false;
  const cap = new THREE.Mesh(roundedBox(0.8, 0.16, 0.035, 0.075, 0.01), solid('#00a3d9'));
  const words = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.16).translate(0, 0, 0.0765),
    new THREE.ShaderMaterial({
      uniforms: { uLabel: shared.uLabel },
      transparent: true,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D uLabel; varying vec2 vUv; void main() { gl_FragColor = vec4(0.106, 0.165, 0.42, texture2D(uLabel, vUv).r); }',
    }),
  );
  words.renderOrder = 9;
  key.add(cap, words);
  group.add(body, key);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2, RATIO * 2),
    new THREE.ShaderMaterial({
      uniforms: { uSoft: { value: 0.05 }, uStrength: { value: 0.2 } },
      transparent: true,
      depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: shadowFragment,
    }),
  );

  /** Turns the poster over once. It leaves as paper and comes back as a screen. */
  function work(onDone: () => void) {
    const turn = { angle: 0 };
    const swap = () => {
      const isScreen = turn.angle > Math.PI;
      shared.uScreen.value = isScreen ? 1 : 0;
      body.visible = key.visible = isScreen;
      for (const plate of plates) plate.visible = !isScreen;
      state.turn = turn.angle;
    };
    return gsap
      .timeline({ onComplete: onDone })
      .to(shared.uStiff, { value: 1, duration: 0.7, ease: 'power2.inOut' }, 0)
      .to(state, { lift: 1, duration: 0.8, ease: 'power2.inOut', yoyo: true, repeat: 1 }, 0)
      .to(turn, { angle: Math.PI * 2, duration: 1.7, ease: 'power2.inOut', onUpdate: swap, onComplete: swap }, 0.05)
      .fromTo(key.scale, { z: 0.02 }, { z: 1, duration: 0.8, ease: 'elastic.out(1, 0.45)' }, 1.5);
  }

  const state = { turn: 0, lift: 0 };
  return { group, shadow, plates, shared, key, label, work, state };
}

export type Poster = Awaited<ReturnType<typeof createPoster>>;
export { raw, RATIO };
