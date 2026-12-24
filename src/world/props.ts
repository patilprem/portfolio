import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { colors, ink } from './ink';

const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[]) => {
  const object = new THREE.Mesh(geometry, material);
  object.castShadow = true;
  object.receiveShadow = true;
  return object;
};

/** One palm leaf: a long strip that droops and folds along its middle. */
function leaf() {
  const steps = 10;
  const points: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const width = 0.22 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)) + 0.01;
    const x = t * 1.5;
    const y = 0.45 * Math.sin(t * 2) - t * t * 1.05;
    points.push(x, y - width * 0.45, -width, x, y, 0, x, y - width * 0.45, width);
    if (i < steps) {
      const a = i * 3;
      index.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

export function palm(height: number, lean: number) {
  const group = new THREE.Group();
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, -0.3, 0),
    new THREE.Vector3(lean * 0.15, height * 0.6, 0),
    new THREE.Vector3(lean, height, 0),
  );
  group.add(mesh(new THREE.TubeGeometry(curve, 14, 0.09, 7), ink('#b5532a')));
  const crown = new THREE.Group();
  crown.position.set(lean, height, 0);
  const leaves = Array.from({ length: 9 }, (_, i) =>
    leaf()
      .rotateZ(i % 2 ? 0.25 : -0.1)
      .rotateY((i / 9) * Math.PI * 2),
  );
  crown.add(mesh(mergeGeometries(leaves), ink(colors.green, { side: THREE.DoubleSide })));
  for (const [x, z] of [[0.12, 0.08], [-0.1, 0.1], [0, -0.13]] as const) {
    const nut = mesh(new THREE.SphereGeometry(0.1, 10, 8), ink('#6b2f1a'));
    nut.position.set(x, -0.1, z);
    crown.add(nut);
  }
  group.add(crown);
  return { group, crown };
}

export function umbrella() {
  const group = new THREE.Group();
  const pole = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 8), ink(colors.sheet));
  pole.position.y = 0.95;
  group.add(pole);
  const panels = 10;
  for (let i = 0; i < panels; i++) {
    const panel = new THREE.SphereGeometry(1, 4, 8, (i / panels) * Math.PI * 2, (Math.PI * 2) / panels, 0, Math.PI * 0.42);
    panel.scale(1, 0.62, 1);
    const part = mesh(panel, ink(i % 2 ? colors.sheet : colors.red, { side: THREE.DoubleSide }));
    part.position.y = 1.28;
    group.add(part);
  }
  return group;
}

export function boat() {
  const group = new THREE.Group();
  const side = new THREE.Shape();
  side.moveTo(-0.95, 0.32);
  side.lineTo(1.1, 0.32);
  side.quadraticCurveTo(0.85, -0.14, 0.5, -0.14);
  side.lineTo(-0.6, -0.14);
  side.quadraticCurveTo(-0.85, -0.1, -0.95, 0.32);
  const hull = new THREE.ExtrudeGeometry(side, { depth: 0.4, bevelSize: 0.06, bevelThickness: 0.1, bevelSegments: 3 });
  hull.translate(0, 0, -0.2);
  group.add(mesh(hull, ink(colors.red)));
  const mast = mesh(new THREE.CylinderGeometry(0.025, 0.035, 2.3, 7), ink(colors.ink));
  mast.position.y = 1.35;
  group.add(mast);
  const sail = (points: [number, number][], color: string) => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    group.add(mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false }), ink(color)));
  };
  sail([[-0.06, 0.55], [-0.06, 2.4], [-0.95, 0.55]], colors.sheet);
  sail([[0.07, 0.5], [0.07, 2.15], [0.95, 0.5]], colors.yellow);
  return group;
}

export function cloud() {
  const puffs = ([[0, 0, 0.62], [0.72, -0.1, 0.46], [-0.7, -0.12, 0.44], [0.3, 0.3, 0.42], [1.2, -0.22, 0.28], [-1.12, -0.24, 0.26]] as const).map(
    ([x, y, r]) => new THREE.SphereGeometry(r, 18, 14).scale(1, 0.8, 0.8).translate(x, y, 0),
  );
  const object = new THREE.Mesh(mergeGeometries(puffs), ink(colors.sheet));
  return object;
}

/** The hills behind the bay. */
export function headland() {
  const group = new THREE.Group();
  const hills = [
    [-3.6, 4.4, 2.5, colors.green],
    [0.6, 3.6, 1.6, '#127a63'],
    [-7.5, 5, 3.6, '#127a63'],
    [3.6, 2.4, 0.8, colors.green],
  ] as const;
  for (const [x, width, height, color] of hills) {
    const hill = mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), ink(color));
    hill.scale.set(width, height, 2.2);
    hill.position.set(x, -0.05, x * 0.12);
    group.add(hill);
  }
  return group;
}

export function island() {
  const object = mesh(new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), ink('#ffe07a'));
  object.castShadow = false;
  return object;
}
