import gsap from 'gsap';
import * as THREE from 'three';
import { createPoster, raw, RATIO } from './poster';

/** Where the poster is in each chapter. x is a share of the stage width, height a share of its height. */
interface Pose {
  x: number;
  height: number;
  rx: number;
  ry: number;
  rz: number;
  apart: number;
  button: number;
  wall: string;
}
const poses: Pose[] = [
  { x: 0.36, height: 0.8, rx: -0.03, ry: 0.2, rz: 0.03, apart: 0, button: 0, wall: '#ffd9e8' },
  { x: 0.85, height: 0.54, rx: 0.1, ry: -0.62, rz: 0, apart: 1, button: 0, wall: '#edf0f2' },
  { x: 0.36, height: 0.76, rx: -0.02, ry: 0.24, rz: -0.02, apart: 0, button: 1, wall: '#ffffff' },
];
const DISTANCE = 10;
const lerp = THREE.MathUtils.lerp;

export interface StageOptions {
  canvas: HTMLCanvasElement;
  journey: HTMLElement;
  chapters: HTMLElement[];
  /** The real button that sits over the drawn one. */
  hotspot: HTMLButtonElement;
  lettering: string;
  button: string;
}

export async function createStage({ canvas, journey, chapters, hotspot, lettering, button }: StageOptions) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
  camera.position.z = DISTANCE;
  const poster = await createPoster(lettering, button);
  const holder = new THREE.Group();
  holder.add(poster.group);
  scene.add(poster.shadow, holder);

  const walls = poses.map(({ wall }) => raw(wall));
  const wall = new THREE.Color();
  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane();
  const point = new THREE.Vector3();
  let over = 0;
  /** 1 while the plates float apart, 0 once the visitor has lined them up. */
  const loose = { amount: 1 };
  let size = { width: 1, height: 1, narrow: false };
  let quality = 1;

  /** How far the story has moved: 0 is the first pose, 1 the second and so on. */
  function progress() {
    const [from, to] = size.narrow ? [1, 0.62] : [0.95, 0.3];
    let total = 0;
    for (const chapter of chapters.slice(1)) {
      const top = chapter.getBoundingClientRect().top / innerHeight;
      total += THREE.MathUtils.smoothstep((from - top) / (from - to), 0, 1);
    }
    return total;
  }

  function frame(time: number) {
    const still = reduced.matches;
    const at = still ? Math.round(progress()) : progress();
    const i = Math.min(Math.floor(at), poses.length - 2);
    const k = at - i;
    const [a, b] = [poses[i]!, poses[i + 1]!];
    const mix = (key: Exclude<keyof Pose, 'wall'>) => lerp(a[key], b[key], k);

    wall.lerpColors(walls[i]!, walls[i + 1]!, k);
    renderer.setClearColor(wall);
    journey.style.setProperty('--wall', `rgb(${[wall.r, wall.g, wall.b].map((c) => Math.round(c * 255)).join(' ')})`);

    eased.lerp(still ? pointer.set(0, 0) : pointer, 0.07);
    const view = 2 * DISTANCE * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const { shared, state } = poster;
    const apart = mix('apart') * loose.amount;
    if (mix('apart') < 0.02) loose.amount = 1;
    const tall = size.narrow ? 0.84 - apart * 0.2 : Math.min(mix('height'), 0.4 * camera.aspect * RATIO);
    const scale = (view * tall) / RATIO;
    const x = size.narrow ? apart * 0.2 * view * camera.aspect : (mix('x') - 0.5) * view * camera.aspect;
    // Swing out a little on the way from one side to the other.
    const swing = Math.sin(k * Math.PI);
    holder.position.set(x, 0, swing * 0.8 + state.lift * 1.2);
    holder.scale.setScalar(scale);
    const side = size.narrow ? 0.6 : 1;
    holder.rotation.set(mix('rx') + eased.y * 0.16, mix('ry') * side + eased.x * 0.24, mix('rz') + swing * 0.05);
    poster.group.rotation.y = state.turn;

    // The plates slide out of the poster, one behind the other.
    poster.plates.forEach((plate, n) => {
      const order = n - 1.5;
      const spread = size.narrow ? 0.7 : 1;
      plate.position.set(order * -0.07 * apart * spread, order * -0.035 * apart, (n + 1) * 0.29 * apart * spread);
    });
    shared.uLoose.value = Math.min(1, apart * 3);
    shared.uButton.value = THREE.MathUtils.smoothstep(mix('button'), 0.6, 1);
    shared.uTime.value = still ? 0 : time;
    shared.uLift.value = lerp(shared.uLift.value, still ? 0 : over, 0.08);

    const raised = 0.1 + (holder.position.z + 0.2) * 0.05;
    poster.shadow.position.set(x + scale * raised, -scale * raised * 1.1, -0.9);
    poster.shadow.rotation.z = holder.rotation.z;
    const turned = Math.abs(Math.cos(holder.rotation.y + state.turn));
    const open = 1 - shared.uRoll.value;
    poster.shadow.scale.set(scale * lerp(0.35, 1, turned) * 1.06, scale * 1.06 * lerp(0.1, 1, open), 1);
    if (open < 1) poster.shadow.position.y += scale * 0.62 * (1 - open);

    renderer.render(scene, camera);
    placeHotspot(at);
  }

  const corner = new THREE.Vector3();
  function placeHotspot(at: number) {
    const near = at > poses.length - 1.25;
    hotspot.hidden = !near;
    if (!near) return;
    holder.updateWorldMatrix(true, true);
    let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const [cx, cy] of [[-0.4, -0.08], [0.4, -0.08], [-0.4, 0.08], [0.4, 0.08]] as const) {
      corner.set(cx, 0.165 - RATIO / 2 + cy, poster.key.visible ? 0.075 : 0);
      holder.localToWorld(corner).project(camera);
      const [px, py] = [((corner.x + 1) / 2) * size.width, ((1 - corner.y) / 2) * size.height];
      [left, right, top, bottom] = [Math.min(left, px), Math.max(right, px), Math.min(top, py), Math.max(bottom, py)];
    }
    // Small screens draw a thin button, so keep the area to press at a full size.
    const extra = Math.max(0, 48 - (bottom - top)) / 2;
    [top, bottom] = [top - extra, bottom + extra];
    hotspot.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
    hotspot.style.width = `${(right - left).toFixed(1)}px`;
    hotspot.style.height = `${(bottom - top).toFixed(1)}px`;
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    size = { width, height, narrow: innerWidth < 768 };
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * quality);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  }

  // Follow the pointer, and lift the paper under it.
  addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
    ray.setFromCamera(new THREE.Vector2(pointer.x, -pointer.y), camera);
    plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1).applyQuaternion(holder.quaternion), holder.position);
    if (!ray.ray.intersectPlane(plane, point)) return;
    holder.worldToLocal(point);
    over = Math.abs(point.x) < 0.6 && Math.abs(point.y) < 0.8 ? 1 : 0;
    poster.shared.uPointer.value.set(point.x, point.y);
    // The loose corner comes up to meet the pointer.
    const reach = 1 - Math.min(1, Math.hypot(point.x - 0.45, point.y + 0.62) / 0.6);
    gsap.to(poster.shared.uPeel, { value: 0.35 + reach * 0.9, duration: 0.6, overwrite: true });
  }, { passive: true });
  addEventListener('pointerleave', () => (over = 0));

  // Drag sideways to line the plates up, or press once to do the same.
  let drag: { x: number; from: number; moved: boolean } | null = null;
  canvas.addEventListener('pointerdown', (event) => {
    gsap.killTweensOf(loose);
    drag = { x: event.clientX, from: loose.amount, moved: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const distance = Math.abs(event.clientX - drag.x);
    drag.moved ||= distance > 6;
    if (!drag.moved) return;
    const change = distance / (size.width * (size.narrow ? 0.5 : 0.2));
    loose.amount = THREE.MathUtils.clamp(drag.from > 0.5 ? drag.from - change : drag.from + change, 0, 1);
    draw();
  });
  const release = (event: PointerEvent) => {
    if (!drag) return;
    const pressed = event.type === 'pointerup' && !drag.moved;
    const target = pressed ? (drag.from > 0.5 ? 0 : 1) : loose.amount < 0.6 ? 0 : 1;
    drag = null;
    if (reduced.matches) {
      loose.amount = target;
      draw();
    } else gsap.to(loose, { amount: target, duration: 0.7, ease: 'back.out(1.6)' });
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  // Draw only while the stage can be seen. With reduced motion, draw only on change.
  let visible = false;
  let running = false;
  let slow = 0;
  const timer = new THREE.Timer();
  const tick = (now: number) => {
    timer.update(now);
    slow = Math.max(0, slow + (timer.getDelta() > 0.026 ? 1 : -1));
    if (slow > 40 && quality > 0.5) {
      slow = 0;
      quality *= 0.8;
      resize();
    }
    frame(timer.getElapsed());
  };
  function draw() {
    if (!running) frame(timer.getElapsed());
  }
  const update = () => {
    const next = visible && !document.hidden && !reduced.matches;
    if (next !== running) {
      running = next;
      renderer.setAnimationLoop(running ? tick : null);
    }
    if (visible) draw();
  };
  new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    update();
  }).observe(canvas);
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);
  addEventListener('scroll', draw, { passive: true });
  new ResizeObserver(resize).observe(canvas);
  resize();

  // The poster drops open once.
  if (!reduced.matches) gsap.fromTo(poster.shared.uRoll, { value: 1 }, { value: 0, duration: 1.5, ease: 'power3.inOut' });

  return {
    /** The printed button dents and nothing else happens. */
    dent() {
      if (reduced.matches) return;
      gsap.fromTo(poster.state, { lift: -0.35 }, { lift: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)', overwrite: true });
    },
    work() {
      return new Promise<void>((resolve) => {
        const timeline = poster.work(resolve);
        if (reduced.matches) {
          timeline.progress(1);
          draw();
        }
      });
    },
    press(down: boolean) {
      if (!poster.key.visible) return;
      gsap.to(poster.key.scale, { z: down ? 0.35 : 1, duration: down ? 0.1 : 0.5, ease: down ? 'power2.out' : 'elastic.out(1, 0.4)', overwrite: true, onUpdate: draw });
    },
    say(words: string) {
      poster.label.write(words);
      draw();
    },
  };
}
