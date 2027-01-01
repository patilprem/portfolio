// The scenes that art/prints.mjs draws. Every material has a flat colour, for the paper, and a grey, for how much ink it takes.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';

const C = { white: '#ffffff', butter: '#f5e69b', lavender: '#d6ceff', cobalt: '#304ffe', orange: '#ff7a45', green: '#2fa36b', ink: '#171717' };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 1;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const noise = new SimplexNoise({ random });
const { PI, sin, cos, abs, max, min, hypot } = Math;

/** A material: the flat colour, the grey from 0 (ink) to 1 (paper), and whether light and shade fall on it. */
const M = (flat, grey = 1, { lit = true, side = THREE.DoubleSide } = {}) => {
  const tone = lit ? new THREE.MeshStandardMaterial({ color: new THREE.Color(grey, grey, grey), roughness: 0.85, side }) : new THREE.MeshBasicMaterial({ color: new THREE.Color(grey, grey, grey), side });
  tone.userData.flat = new THREE.MeshBasicMaterial({ color: flat, side });
  return tone;
};
const mesh = (geometry, material, x = 0, y = 0, z = 0, turn = [0, 0, 0]) => {
  const item = new THREE.Mesh(geometry, material);
  item.position.set(x, y, z);
  item.rotation.set(...turn);
  item.castShadow = item.receiveShadow = !material.isMeshBasicMaterial;
  return item;
};
const group = (...items) => {
  const all = new THREE.Group();
  if (items.length) all.add(...items);
  return all;
};
const at = (item, x, y, z, turn = [0, 0, 0], scale = 1) => {
  item.position.set(x, y, z);
  item.rotation.set(...turn);
  item.scale.setScalar(scale);
  return item;
};
const box = (w, h, d, material, x, y, z, turn, round = 0) => mesh(round ? new RoundedBoxGeometry(w, h, d, 5, round) : new THREE.BoxGeometry(w, h, d), material, x, y, z, turn);
const ball = (r, material, x, y, z) => mesh(new THREE.SphereGeometry(r, 48, 32), material, x, y, z);
const rod = (top, bottom, h, material, x, y, z, turn, sides = 40) => mesh(new THREE.CylinderGeometry(top, bottom, h, sides), material, x, y, z, turn);
const lathe = (points, material, x, y, z) => mesh(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 72), material, x, y, z);
const tube = (points, r, material, steps = 60, closed = false) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), steps, r, 10, closed), material);
const plate = (points, material, depth = 0.02, bevel = 0) => {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4 }), material);
};
/** Land whose height is a function of the place */
const land = (w, d, height, material, steps = 200) => {
  const geometry = new THREE.PlaneGeometry(w, d, steps, Math.round((steps * d) / w)).rotateX(-PI / 2);
  const place = geometry.attributes.position;
  for (let i = 0; i < place.count; i += 1) place.setY(i, height(place.getX(i), place.getZ(i)));
  geometry.computeVertexNormals();
  return mesh(geometry, material);
};
const hills = (x, z, size, times = 4) => {
  let sum = 0;
  for (let i = 0, a = 1; i < times; i += 1, a /= 2) sum += a * noise.noise((x / size) * 2 ** i, (z / size) * 2 ** i);
  return sum;
};
/** A path that lies on the land */
const trail = (points, height, wide, narrow) => {
  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.PlaneGeometry(1, 1, 8, 300);
  const place = geometry.attributes.position;
  for (let i = 0; i < place.count; i += 1) {
    const t = min(1, max(0, 0.5 - place.getY(i)));
    const point = curve.getPointAt(t);
    const way = curve.getTangentAt(t);
    const off = place.getX(i) * (wide + (narrow - wide) * t);
    const x = point.x - way.z * off;
    const z = point.z + way.x * off;
    place.setXYZ(i, x, height(x, z) + 0.09, z);
  }
  geometry.computeVertexNormals();
  const item = mesh(geometry, M(C.white, 1));
  item.castShadow = false;
  return item;
};

// Things that more than one picture shows

const volleyball = (r) => {
  const all = group(ball(r * 0.955, M(C.ink, 0.02)));
  const paper = [M(C.white, 1), M(C.cobalt, 0.95), M(C.butter, 1)];
  const sides = [[V(1, 0, 0), V(0, 1, 0)], [V(0, 1, 0), V(0, 0, 1)], [V(0, 0, 1), V(1, 0, 0)]];
  sides.forEach(([axis, up], face) => {
    const across = V(0, 0, 0).crossVectors(axis, up);
    for (const way of [1, -1])
      for (let strip = 0; strip < 3; strip += 1) {
        const geometry = new THREE.PlaneGeometry(1, 1, 40, 14);
        const place = geometry.attributes.position;
        for (let i = 0; i < place.count; i += 1) {
          const u = place.getX(i) * 2 * 0.97;
          const v = (((place.getY(i) + 0.5) * 0.92 + 0.04 + strip) / 3) * 2 - 1;
          const point = V(0, 0, 0).addScaledVector(axis, way).addScaledVector(across, Math.tan((u * PI) / 4)).addScaledVector(up, Math.tan((v * 0.97 * PI) / 4));
          point.normalize().multiplyScalar(r);
          place.setXYZ(i, point.x, point.y, point.z);
          geometry.attributes.normal.setXYZ(i, point.x / r, point.y / r, point.z / r);
        }
        // The grid has to face outwards on every side of the ball
        if (way > 0) geometry.index.array.reverse();
        all.add(mesh(geometry, paper[strip === 1 ? 0 : face === 1 ? 2 : 1]));
      }
  });
  return all;
};
const cricketBall = (r) => {
  const all = group(ball(r, M(C.orange, 0.8)));
  for (const y of [-0.07, 0.07]) all.add(mesh(new THREE.TorusGeometry(r * 0.998, r * 0.018, 8, 90), M(C.white, 1), 0, 0, y * r));
  for (let i = 0; i < 44; i += 1) {
    const a = (i / 44) * 2 * PI;
    for (const side of [-1, 1]) all.add(at(group(box(r * 0.035, r * 0.03, r * 0.12, M(C.white, 1))), cos(a) * r, sin(a) * r, side * r * 0.16, [0, 0, a]));
  }
  return all;
};
const bat = () => {
  const wood = M(C.butter, 1);
  const blade = plate([[-0.5, 0.25], [-0.42, 0], [0.42, 0], [0.5, 0.25], [0.5, 3.1], [0.16, 3.6], [-0.16, 3.6], [-0.5, 3.1]], wood, 0.16, 0.07);
  const all = group(blade, plate([[-0.3, 1.9], [0.3, 1.9], [0.3, 2.9], [-0.3, 2.9]], M(C.cobalt, 0.85), 0.01), rod(0.15, 0.15, 1.7, M(C.cobalt, 0.8), 0, 4.3, 0.08));
  all.children[1].position.z = 0.235;
  for (let i = 0; i < 12; i += 1) all.add(mesh(new THREE.TorusGeometry(0.15, 0.028, 8, 24), M(C.cobalt, 0.9), 0, 3.6 + i * 0.135, 0.08, [PI / 2, 0, 0]));
  return all;
};
const stumps = (h = 4) => {
  const all = group();
  for (const x of [-0.62, 0, 0.62]) {
    all.add(rod(0.14, 0.14, h, M(C.white, 1), x, h / 2, 0), ball(0.14, M(C.white, 1), x, h, 0));
    for (const y of [0.76, 0.84]) all.add(rod(0.146, 0.146, 0.13, M(C.orange, 0.8), x, h * y, 0));
  }
  for (const x of [-0.32, 0.32]) all.add(rod(0.07, 0.07, 0.56, M(C.white, 1), x, h + 0.17, 0, [0, 0, PI / 2]), ball(0.1, M(C.white, 1), x, h + 0.17, 0));
  return all;
};
const person = (coat, pack) => group(
  mesh(new THREE.CapsuleGeometry(0.3, 0.5, 8, 20), M(coat, 0.9), 0, 1.25, 0),
  ball(0.24, M(C.white, 0.95), 0, 1.98, 0),
  mesh(new THREE.SphereGeometry(0.265, 24, 16, 0, 2 * PI, 0, PI / 2), M(C.ink, 0.12), 0, 2.02, 0),
  box(0.5, 0.75, 0.36, M(pack, 0.95), 0, 1.4, 0.38, [0, 0, 0], 0.14),
  box(0.56, 0.16, 0.16, M(C.white, 1), 0, 1.84, 0.38, [0, 0, 0], 0.07),
  rod(0.12, 0.1, 0.8, M(C.ink, 0.15), -0.15, 0.45, 0.1, [0.25, 0, 0]),
  rod(0.12, 0.1, 0.8, M(C.ink, 0.15), 0.15, 0.45, -0.1, [-0.3, 0, 0]),
  tube([V(0.3, 1.5, 0), V(0.5, 1.15, -0.2), V(0.62, 1.2, -0.45)], 0.08, M(coat, 0.9), 12),
  rod(0.03, 0.03, 1.5, M(C.ink, 0.1), 0.62, 0.72, -0.45),
);
/** A Maharashtra hill fort: round bastions, walls with battlements, a pointed gate and a flag */
const fort = () => {
  const stone = M(C.butter, 1);
  const dark = M(C.ink, 0.03);
  const all = group();
  const battlements = (x, z, r, y, count) => {
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * 2 * PI;
      all.add(box(((2 * PI * r) / count) * 0.62, 0.5, 0.22, stone, x + sin(a) * r, y, z + cos(a) * r, [0, a, 0]));
    }
  };
  const bastion = (x, z, r, h) => {
    all.add(rod(r, r * 1.16, h, stone, x, h / 2, z), rod(r * 1.1, r * 1.1, 0.3, stone, x, h, z));
    battlements(x, z, r * 1.02, h + 0.4, Math.round(r * 9));
    for (let i = -1; i < 2; i += 1) all.add(box(0.14, 0.5, 0.3, dark, x + sin(i * 0.8) * r * 1.04, h * 0.66, z + cos(i * 0.8) * r * 1.04, [0, i * 0.8, 0]));
  };
  const wall = (x0, x1, z, h) => {
    all.add(box(x1 - x0, h, 0.9, stone, (x0 + x1) / 2, h / 2, z));
    for (let x = x0 + 0.35; x < x1; x += 0.72) all.add(box(0.44, 0.5, 0.3, stone, x, h + 0.25, z + 0.25));
    for (let y = 0.7; y < h; y += 0.75) all.add(box(x1 - x0, 0.05, 0.02, M(C.butter, 0.35), (x0 + x1) / 2, y, z + 0.455));
  };
  wall(-6, -1.8, 0, 3);
  wall(1.8, 6, 0, 3);
  bastion(-6.4, 0.2, 1.25, 4);
  bastion(6.4, 0.2, 1.25, 4);
  bastion(-1.95, 0.45, 0.95, 4.6);
  bastion(1.95, 0.45, 0.95, 4.6);
  all.add(box(3, 4, 1, stone, 0, 2, 0.3));
  const arch = [[-0.85, 0], [0.85, 0], [0.85, 1.6], [0.6, 2.2], [0, 2.8], [-0.6, 2.2], [-0.85, 1.6]];
  all.add(at(plate(arch.map(([x, y]) => [x * 1.25, y * 1.1]), M(C.white, 1), 0.1, 0.03), 0, 0, 0.82), at(plate(arch, dark, 0.05), 0, 0, 0.95));
  all.add(box(6, 3.4, 3, stone, 0, 4, -3.2));
  for (let x = -2.7; x <= 2.8; x += 0.9) all.add(box(0.5, 0.55, 0.4, stone, x, 5.95, -1.9));
  for (const x of [-1.8, 0, 1.8]) all.add(box(0.5, 0.9, 0.1, dark, x, 4.75, -1.68));
  all.add(rod(0.07, 0.07, 4.4, M(C.ink, 0.1), 0, 7.8, -3));
  const cloth = new THREE.PlaneGeometry(2.6, 1.4, 30, 8);
  const place = cloth.attributes.position;
  for (let i = 0; i < place.count; i += 1) {
    const x = place.getX(i) + 1.3;
    place.setZ(i, sin(x * 3) * 0.22);
    place.setY(i, place.getY(i) * (1 - x * 0.12) + sin(x * 2.4) * 0.12);
    if (x > 2.55) place.setX(i, place.getX(i) - 0.7 * (1 - min(1, abs(place.getY(i)) / 0.45)));
  }
  cloth.computeVertexNormals();
  all.add(mesh(cloth, M(C.orange, 0.95), 1.35, 9.2, -3));
  return all;
};
const palm = (h) => {
  const all = group(tube([V(0, 0, 0), V(0.25, h * 0.4, 0), V(0.9, h * 0.75, 0), V(1.7, h, 0)], 0.16, M(C.ink, 0.25), 40));
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * 2 * PI;
    const leaf = new THREE.PlaneGeometry(3, 0.7, 20, 2);
    const place = leaf.attributes.position;
    for (let k = 0; k < place.count; k += 1) {
      const x = place.getX(k) + 1.5;
      const y = place.getY(k) * sin((min(x + 0.3, 3) / 3) * PI) * 1.1;
      place.setXYZ(k, x, 0.75 * sin(x * 0.9) - x * x * 0.16 - abs(y) * 0.5, y);
    }
    leaf.computeVertexNormals();
    all.add(at(mesh(leaf, M(C.ink, 0.3)), 1.7, h, 0, [0, a + 0.2, 0]));
  }
  return all;
};
const cloud = (scale = 1) => {
  const paper = M(C.white, 1.3);
  return at(group(ball(0.8, paper, 0, 0.3, 0), ball(0.6, paper, 0.95, 0.1, 0), ball(0.55, paper, -0.95, 0.05, 0), ball(0.5, paper, 1.6, -0.1, 0), ball(0.4, paper, -1.55, -0.12, 0)), 0, 0, 0, [0, 0, 0], scale);
};
const steam = (x, y, z, h) => {
  const lines = group();
  [-0.9, 0, 0.9].forEach((dx, i) => {
    const points = Array.from({ length: 9 }, (_, k) => V(dx + sin(k * 0.95 + i * 2) * 0.24, (k / 8) * h * (i === 1 ? 1 : 0.78), 0));
    lines.add(tube(points, 0.085, M(C.white, 1, { lit: false }), 60));
  });
  for (const line of [...lines.children])
    for (const t of [0, 1]) lines.add(at(ball(0.085, line.material), ...line.geometry.parameters.path.getPoint(t)));
  return at(lines, x, y, z);
};

// The pictures: width, height, the colour of the paper behind, where its light is, the camera and what stands there

const scenes = {
  cooking: {
    size: [480, 600], ground: C.cobalt, camera: [0, 5.6, 15, 0, 1.25, 0, 31],
    build: () => {
      const metal = M(C.orange, 1);
      const pot = lathe([[0, -1.6], [1.4, -1.55], [2.1, -1.1], [2.5, -0.3], [2.45, 0.35], [2.15, 0.75], [2.35, 0.95], [2.55, 1], [2.5, 1.1], [2.2, 1.05]], metal);
      const all = group(pot, mesh(new THREE.TorusGeometry(2.32, 0.07, 12, 80), M(C.butter, 1), 0, 0.62, 0, [PI / 2, 0, 0]));
      for (const side of [-1, 1]) all.add(mesh(new THREE.TorusGeometry(0.42, 0.13, 14, 40), M(C.butter, 1), side * 2.75, 0.2, 0, [0, 0, 0]));
      const dome = (a, r) => V(sin(a) * sin((r * PI) / 2) * 2.15, 0.9 + 1.6 * cos((r * PI) / 2) + hills(sin(a) * r, cos(a) * r, 0.5, 2) * 0.1, cos(a) * sin((r * PI) / 2) * 2.15);
      all.add(mesh(new THREE.SphereGeometry(2.1, 40, 20, 0, 2 * PI, 0, PI / 2).scale(0.98, 0.72, 0.98), M(C.butter, 0.3), 0, 0.92, 0));
      const grain = new THREE.CapsuleGeometry(0.062, 0.34, 4, 8);
      const kinds = [M(C.white, 1), M(C.butter, 1), M(C.orange, 1)];
      for (let i = 0; i < 3600; i += 1) {
        const rice = mesh(grain, kinds[random() < 0.6 ? 0 : random() < 0.75 ? 1 : 2]);
        rice.position.copy(dome(random() * 2 * PI, Math.sqrt(random())));
        rice.rotation.set(random() * 3, random() * 3, PI / 2 + (random() - 0.5));
        all.add(rice);
      }
      const leaf = [[0, -0.5], [0.24, -0.2], [0.27, 0.1], [0, 0.55], [-0.27, 0.1], [-0.24, -0.2]];
      [[0.2, 0.25], [2.4, 0.42], [-0.5, 0.62], [0.75, 0.7], [-1.5, 0.45]].forEach(([a, r], i) => {
        for (const turn of [-0.6, 0.6]) all.add(at(plate(leaf, M(C.green, 0.9), 0.03, 0.03), ...dome(a, r).add(V(turn * 0.35, 0.16, 0.1)), [-0.9, 0.2, turn + i]));
      });
      all.add(rod(3.6, 3.6, 0.2, M(C.white, 1), 0, -1.72, 0));
      all.add(steam(0, 3, -0.6, 2.3));
      return all;
    },
  },
  games: {
    size: [480, 600], ground: C.butter, camera: [0, 3.9, 15, 0, 3, 0, 29.5],
    build: () => {
      const grass = M(C.green, 0.95);
      const all = group(land(40, 24, (x, z) => hills(x, z, 0.8, 2) * 0.05, grass), at(stumps(3.9), -1.35, 0, -0.6, [0, 0.12, 0]));
      all.add(at(bat(), 2.35, 0.1, 0.3, [-0.12, -0.35, 0.42], 0.86), at(cricketBall(0.62), 0.45, 0.62, 2.1, [0.5, 0.5, 0.7]), at(volleyball(1.2), 1.45, 5.6, -0.8, [0.5, 0.6, 0.25]));
      return all;
    },
  },
  travel: {
    size: [480, 600], ground: C.lavender, camera: [0, -0.1, 14.4, 0, -0.3, 0, 30], light: [-3, 6, 9],
    build: () => {
      const frame = new THREE.Shape();
      const hole = new THREE.Path();
      const rounded = (path, w, h, r) => {
        path.moveTo(-w + r, -h).lineTo(w - r, -h).absarc(w - r, -h + r, r, -PI / 2, 0).lineTo(w, h - r).absarc(w - r, h - r, r, 0, PI / 2).lineTo(-w + r, h).absarc(-w + r, h - r, r, PI / 2, PI).lineTo(-w, -h + r).absarc(-w + r, -h + r, r, PI, PI * 1.5);
      };
      rounded(frame, 5, 5, 0.1);
      rounded(hole, 2.15, 2.85, 0.95);
      frame.holes.push(hole);
      const wall = mesh(new THREE.ExtrudeGeometry(frame, { depth: 0.4, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 6, curveSegments: 24 }), M(C.lavender, 0.92), 0, 0.25, 0);
      wall.castShadow = false;
      const rim = new THREE.CatmullRomCurve3(hole.getSpacedPoints(80).map(({ x, y }) => V(x * 1.06, y * 1.045, 0)), true);
      const all = group(wall, mesh(new THREE.TubeGeometry(rim, 160, 0.13, 12, true), M(C.white, 1), 0, 0.25, 0.6));
      const sky = mesh(new THREE.PlaneGeometry(14, 14), M(C.orange, 1, { lit: false }), 0, 3, -8);
      sky.material.userData.gradient = true;
      all.add(sky, mesh(new THREE.CircleGeometry(1.55, 60), M(C.butter, 1, { lit: false }), -0.5, 0.35, -7.5));
      all.add(land(16, 8, (x, z) => sin(z * 5 + sin(x * 1.3) * 0.8) * 0.06, M(C.cobalt, 0.95), 160));
      at(all.children.at(-1), 0, -1.55, -4.6, [0.42, 0, 0]);
      all.children.at(-1).receiveShadow = false;
      all.add(at(group(plate([[-0.8, 0], [0.8, 0], [0.55, -0.32], [-0.5, -0.32]], M(C.ink, 0.1), 0.2), plate([[0.05, 0.12], [0.05, 1.7], [0.95, 0.12]], M(C.white, 1), 0.02), plate([[-0.06, 0.12], [-0.06, 1.35], [-0.65, 0.12]], M(C.white, 0.85), 0.02)), -1, -0.25, -3.4));
      all.children.at(-1).traverse((item) => (item.castShadow = false));
      all.add(at(palm(4), 1.1, -2.6, -1.2, [0, 0, 0.12], 0.95));
      all.children.at(-1).rotation.y = PI - 0.3;
      all.children.at(-1).traverse((item) => (item.castShadow = false));
      all.add(box(12, 0.4, 2.4, M(C.white, 1), 0, -3.35, 1.3, [0, 0, 0], 0.1));
      all.add(rod(0.52, 0.44, 0.95, M(C.orange, 1), -1.35, -2.68, 1.6), rod(0.44, 0.44, 0.02, M(C.ink, 0.05), -1.35, -2.19, 1.6), mesh(new THREE.TorusGeometry(0.28, 0.08, 12, 40), M(C.orange, 1), -0.75, -2.68, 1.6));
      return all;
    },
  },
  forts: {
    size: [480, 600], ground: C.lavender, camera: [0, 4.4, 32, 0, 5.3, 0, 26],
    build: () => {
      const height = (x, z) => 6.3 * Math.exp(-((x / 8.6) ** 4) - ((z + 6) / 6.5) ** 4) - 1.2 + hills(x, z, 3.4, 4) * 0.55;
      const all = group(land(60, 40, height, M(C.cobalt, 0.78), 420), at(fort(), 0.2, 4.7, -5.5, [0, -0.12, 0], 0.78));
      const path = Array.from({ length: 30 }, (_, i) => {
        const t = i / 29;
        const z = 13 - t * 16.5;
        return V(sin(t * 8.5) * (2.6 * (1 - t) + 0.5) + 0.2, 0, z);
      });
      all.add(trail(path, height, 1.44, 0.88));
      all.add(at(person(C.orange, C.butter), -1.9, height(-1.9, 5) + 0.1, 5, [0, 0.3, 0], 1.25), at(cloud(1.1), -5, 14.2, -16), at(cloud(0.8), 6, 11, -16));
      return all;
    },
  },
};

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setPixelRatio(1);

window.draw = (name) => {
  seed = 7;
  const { size: [width, height], ground, camera: [x, y, z, lx, ly, lz, angle], light = [-6, 9, 8], build } = scenes[name];
  renderer.setSize(width * 2, height * 2);
  const scene = new THREE.Scene();
  const things = build();
  scene.add(things);
  const camera = new THREE.PerspectiveCamera(angle, width / height, 0.1, 400);
  camera.position.set(x, y, z);
  camera.lookAt(lx, ly, lz);
  const sun = new THREE.DirectionalLight('#fff', 2.5);
  sun.position.set(...light).normalize().multiplyScalar(60).add(V(lx, ly, lz));
  sun.target.position.set(lx, ly, lz);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  const reach = hypot(z, y) * 0.6;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 160 });
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target, new THREE.HemisphereLight('#fff', '#666', 0.6));

  // Behind everything the paper is clean around the light and takes more ink towards the edges
  const back = document.createElement('canvas');
  [back.width, back.height] = [width, height];
  const pen = back.getContext('2d');
  const shade = pen.createRadialGradient(width * 0.5, height * 0.4, 0, width * 0.5, height * 0.4, hypot(width, height) * 0.62);
  shade.addColorStop(0, '#fff');
  shade.addColorStop(0.35, '#f4f4f4');
  shade.addColorStop(1, '#a8a8a8');
  pen.fillStyle = shade;
  pen.fillRect(0, 0, width, height);
  scene.background = new THREE.CanvasTexture(back);
  scene.background.colorSpace = THREE.SRGBColorSpace;
  renderer.render(scene, camera);
  const tone = renderer.domElement.toDataURL('image/png');

  scene.background = new THREE.Color(ground);
  scene.traverse((item) => {
    if (item.isMesh) item.material = item.material.userData.flat;
  });
  renderer.render(scene, camera);
  return { tone, flat: renderer.domElement.toDataURL('image/png'), width, height };
};
window.names = Object.keys(scenes);
