import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function rounded(width: number, height: number, radius: number, depth: number, bevel: number) {
  const [x, y] = [width / 2 - bevel, height / 2 - bevel];
  const shape = new THREE.Shape();
  shape.moveTo(-x + radius, -y).lineTo(x - radius, -y);
  shape.absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0);
  shape.lineTo(x, y - radius).absarc(x - radius, y - radius, radius, 0, Math.PI / 2);
  shape.lineTo(-x + radius, y).absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI);
  shape.lineTo(-x, -y + radius).absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5);
  const options = { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 20 };
  return new THREE.ExtrudeGeometry(shape, options).translate(0, 0, bevel - depth / 2);
}

export interface Screen {
  name: string;
  color: string;
  /** Address of a real screen, 1179 by 2556 or the same shape. */
  picture?: string;
}

/** The real screen if there is one, or else a marked placeholder. */
async function face(item: Screen) {
  const picture = item.picture && (await new THREE.TextureLoader().loadAsync(item.picture).catch(() => undefined));
  if (!picture) return placeholder(item);
  picture.colorSpace = THREE.SRGBColorSpace;
  picture.anisotropy = 8;
  return picture;
}

function placeholder({ name, color }: Screen, width = 720, height = 1520) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [width, height];
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = color;
  pen.fillRect(0, 0, width, height);
  pen.strokeStyle = 'rgb(255 255 255 / 0.22)';
  pen.lineWidth = 2;
  pen.beginPath();
  pen.moveTo(0, 0);
  pen.lineTo(width, height);
  pen.moveTo(width, 0);
  pen.lineTo(0, height);
  pen.stroke();
  pen.fillStyle = '#fff';
  pen.font = '700 124px Geist, sans-serif';
  pen.letterSpacing = '-6px';
  pen.fillText(name, 56, width > height ? 170 : 250);
  pen.letterSpacing = '0px';
  pen.font = '500 32px "Geist Mono", monospace';
  pen.fillText('Placeholder screen', 60, height - 90);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * One phone that turns right round between projects, and comes back with the next screen.
 * The second project had a website too, so a laptop comes in behind the phone.
 */
export async function createDevice(canvas: HTMLCanvasElement, screens: [Screen, Screen], web: Screen) {
  await Promise.all(['700 100px Geist', '500 32px "Geist Mono"'].map((font) => document.fonts.load(font)));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camera.position.z = 9;
  const generator = new THREE.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.55;
  generator.dispose();
  const key = new THREE.DirectionalLight('#ffffff', 2.4);
  key.position.set(-3, 4, 5);
  const rim = new THREE.DirectionalLight('#9fb0ff', 3);
  rim.position.set(4, 1, -4);
  scene.add(key, rim);

  const phone = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: '#8b8e96', metalness: 1, roughness: 0.28 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#08090b', roughness: 0.12, clearcoat: 1 });
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0, to: THREE.Object3D = phone) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    to.add(mesh);
    return mesh;
  };
  add(rounded(1.44, 3, 0.21, 0.16, 0.035), metal);
  add(rounded(1.39, 2.95, 0.2, 0.01, 0.003), glass, 0, 0, 0.081);
  add(rounded(1.39, 2.95, 0.2, 0.01, 0.003), new THREE.MeshPhysicalMaterial({ color: '#2b2d33', roughness: 0.42, clearcoat: 0.4 }), 0, 0, -0.081);
  const textures = await Promise.all(screens.map(face));
  const front = new THREE.ShapeGeometry(
    (() => {
      const [w, h, r] = [0.665, 1.445, 0.17];
      const shape = new THREE.Shape();
      shape.moveTo(-w + r, -h).absarc(w - r, -h + r, r, -Math.PI / 2, 0);
      shape.absarc(w - r, h - r, r, 0, Math.PI / 2).absarc(-w + r, h - r, r, Math.PI / 2, Math.PI);
      shape.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
      return shape;
    })(),
    20,
  );
  const position = front.getAttribute('position');
  const uv = front.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / 1.33 + 0.5, position.getY(i) / 2.89 + 0.5);
  const screen = new THREE.MeshBasicMaterial({ map: textures[0]!, toneMapped: false });
  add(front, screen, 0, 0, 0.0875);
  add(rounded(0.36, 0.1, 0.045, 0.004, 0.001), glass, 0, 1.33, 0.09);
  for (const [x, y] of [[0.42, 1.18], [0.42, 0.82], [0.1, 1]] as const) {
    add(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 48).rotateX(Math.PI / 2), metal, x, y, -0.11);
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.075, 48).rotateX(Math.PI / 2), glass, x, y, -0.112);
  }
  add(new THREE.CapsuleGeometry(0.02, 0.34, 4, 12), metal, 0.72, 0.42);
  add(new THREE.CapsuleGeometry(0.02, 0.2, 4, 12), metal, -0.72, 0.62);

  // The laptop is 3 wide. Its origin is the hinge.
  const laptop = new THREE.Group();
  const lid = new THREE.Group();
  lid.rotation.x = -0.2;
  add(rounded(3, 1.96, 0.1, 0.05, 0.015), metal, 0, 0.98, 0, lid);
  add(rounded(2.95, 1.91, 0.08, 0.006, 0.002), glass, 0, 0.98, 0.026, lid);
  const page = new THREE.MeshBasicMaterial({ map: placeholder(web, 1600, 1000), toneMapped: false });
  add(new THREE.PlaneGeometry(2.82, 1.7625), page, 0, 1, 0.031, lid);
  const base = new THREE.Group();
  base.rotation.x = -Math.PI / 2;
  add(rounded(3, 2, 0.1, 0.08, 0.02), metal, 0, -1, -0.04, base);
  add(rounded(2.6, 0.95, 0.04, 0.006, 0.002), glass, 0, -0.68, 0.001, base);
  add(rounded(1.05, 0.62, 0.05, 0.004, 0.001), new THREE.MeshStandardMaterial({ color: '#74777f', metalness: 0.9, roughness: 0.4 }), 0, -1.56, 0.001, base);
  laptop.add(lid, base);
  scene.add(phone, laptop);

  let narrow = false;
  return {
    resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      narrow = innerWidth < 900;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    /** change: 0 is the first project, 1 the second. drift: how far the page has moved past the current one. */
    draw(change: number, drift: number) {
      const eased = THREE.MathUtils.smootherstep(change, 0, 1);
      const view = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const wide = view * camera.aspect;
      const { lerp } = THREE.MathUtils;
      // Half the navigation bar, so that things sit in the middle of what shows below it.
      const down = narrow ? 0 : (32 / canvas.clientHeight) * view;
      const side = narrow ? 0 : wide * 0.235;
      screen.map = textures[eased < 0.5 ? 0 : 1]!;

      // The laptop fills the second project's half, and the phone stands in front of its right corner.
      const arrive = THREE.MathUtils.smootherstep(change, 0.35, 1);
      const size = Math.min((wide * (narrow ? 0.72 : 0.4)) / 3, (view * 0.62) / 2);
      laptop.visible = arrive > 0;
      laptop.position.set(lerp(-wide, narrow ? -size * 0.2 : -side - size * 0.1, arrive), -size * 0.75 - drift * 0.12 - down, -0.6);
      laptop.scale.setScalar(size);
      laptop.rotation.set(0.16 - drift * 0.08, lerp(0.9, 0.3, arrive) + drift * 0.1, 0);

      const big = ((narrow ? 0.88 : 0.8) * view) / 3;
      phone.position.set(lerp(side, (narrow ? 0 : -side) + size * (narrow ? 0.85 : 1.05), eased), lerp(0, -size * 0.42, eased) - drift * 0.12 - down, lerp(0, size * 2 - 0.35, eased));
      phone.scale.setScalar(lerp(big, size * 0.44, eased) * (1 - Math.sin(eased * Math.PI) * 0.12));
      phone.rotation.set(0.1 - drift * 0.12, lerp(-0.52, Math.PI * 2 + 0.3, eased) + drift * 0.22, lerp(0.09, -0.05, eased));
      renderer.render(scene, camera);
    },
  };
}
