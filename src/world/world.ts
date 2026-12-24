import gsap from 'gsap';
import * as THREE from 'three';
import * as place from '../lib/place';
import { colors, ink, noise, print } from './ink';
import { letterShapes } from './letters';
import { press } from './press';
import { boat, cloud, headland, island, palm, umbrella } from './props';
import { water, waterUniforms } from './water';

const ISLAND = { width: 5.6, height: 0.62, depth: 2.5 };
const WORD_WIDTH = 7.4;
const WORD_HEIGHT = 3.1;

const day = { sky: '#ffd400', haze: '#ff9d2e', tint: '#ffffff' };
const night = { sky: '#1b2a6b', haze: '#5b3aa0', tint: '#6f83d8' };

export interface World {
  setNight(on: boolean): void;
}

export async function createWorld(canvas: HTMLCanvasElement, section: HTMLElement, onNight: (on: boolean) => void): Promise<World> {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.autoClear = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 150);
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const plates = press();
  plates.uniforms.uScene.value = target.texture;

  // Sky
  const skyUniforms = {
    uTop: { value: new THREE.Color(day.sky) },
    uHaze: { value: new THREE.Color(day.haze) },
    uDot: print.uDot,
    uNight: { value: 0 },
    uTime: waterUniforms.uTime,
  };
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 90).translate(0, 30, -60),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform vec3 uTop, uHaze; uniform float uDot, uNight, uTime; varying vec3 vP;
        ${noise}
        void main() {
          // The glow at the horizon is printed as dots that shrink with height.
          vec2 cell = mat2(0.866, 0.5, -0.5, 0.866) * gl_FragCoord.xy / (uDot * 1.3);
          float radius = 0.78 * (1.0 - smoothstep(-1.0, 15.0, vP.y));
          float dots = 1.0 - smoothstep(radius - 0.08, radius + 0.08, length(fract(cell) - 0.5));
          vec3 color = mix(uTop, uHaze, dots);
          vec2 grid = vP.xy * 0.55;
          float seed = hash(floor(grid));
          float star = step(0.88, seed) * (1.0 - smoothstep(0.05, 0.09, length(fract(grid) - 0.5)));
          color = mix(color, vec3(1.0), star * uNight * (0.6 + 0.4 * sin(uTime * 2.0 + seed * 60.0)));
          gl_FragColor = vec4(color, 1.0);
        }`,
    }),
  );
  scene.add(sky);

  // Light
  const light = new THREE.DirectionalLight('#ffffff', Math.PI);
  light.position.set(-7, 11, 9);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.bias = -0.0006;
  light.shadow.normalBias = 0.03;
  Object.assign(light.shadow.camera, { left: -10, right: 10, top: 9, bottom: -6, near: 1, far: 40 });
  scene.add(light);

  // Sun and moon, on one wheel behind the horizon
  const sun = new THREE.Mesh(new THREE.CircleGeometry(4.6, 72), new THREE.MeshBasicMaterial({ color: colors.red }));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.6, 60), new THREE.MeshBasicMaterial({ color: '#fff6d8' }));
  sun.position.set(6, 3.4, -40);
  moon.position.set(10, -8, -39.5);
  scene.add(sun, moon);
  waterUniforms.uSunX.value = 4.4;

  // Land and sea
  const sand = island();
  sand.scale.set(ISLAND.width, ISLAND.height, ISLAND.depth);
  sand.position.y = -0.08;
  waterUniforms.uShore.value.set(0, 0, ISLAND.width, ISLAND.depth);
  scene.add(water(), sand);

  const hills = headland();
  hills.position.set(-10, 0, -22);
  scene.add(hills);

  const tall = palm(3.6, 0.7);
  tall.group.position.set(-4.1, 0.25, -0.9);
  const short = palm(2.5, -0.6);
  short.group.position.set(-4.4, 0.2, -0.3);
  const shade = umbrella();
  shade.position.set(4.1, 0.1, 0.5);
  shade.rotation.z = -0.22;
  const sailing = boat();
  sailing.position.set(5.5, 0, -8);
  scene.add(tall.group, short.group, shade, sailing);

  const clouds = [
    [8.6, 9.4, -22, 1.4],
    [15.5, 7.6, -26, 1.8],
    [21, 11, -28, 1.2],
  ].map(([x, y, z, size]) => {
    const object = cloud();
    object.position.set(x!, y!, z!);
    object.scale.setScalar(size!);
    scene.add(object);
    return { object, x: x! };
  });

  // The visitor's word
  const word = new THREE.Group();
  word.position.set(0, 0.38, 0.35);
  scene.add(word);
  const face = ink(colors.magenta, {}, true);
  const edge = ink(colors.ink);

  function writeWord(text: string, animate: boolean) {
    for (const child of word.children as THREE.Mesh[]) {
      gsap.killTweensOf([child.position, child.scale, child.rotation]);
      child.geometry.dispose();
    }
    word.clear();
    const pieces = letterShapes(text).sort((a, b) => a.x - b.x);
    const box = new THREE.Box3();
    for (const { geometry, x } of pieces) {
      box.union(geometry.boundingBox!.clone().translate(new THREE.Vector3(x, 0, 0)));
      const letter = new THREE.Mesh(geometry, [face, edge]);
      letter.position.x = x;
      letter.castShadow = letter.receiveShadow = true;
      word.add(letter);
    }
    const scale = Math.min(WORD_WIDTH / (box.max.x - box.min.x), WORD_HEIGHT / (box.max.y - box.min.y));
    // Lift words with parts below the line, such as g or a vowel sign, out of the sand.
    word.position.y = 0.38 - Math.min(0, box.min.y + 0.03) * scale;
    word.scale.set(scale, scale, Math.max(scale, 2.4));
    if (animate && !reduced.matches) {
      word.children.forEach((letter, i) => {
        gsap.from(letter.scale, { y: 0.01, duration: 0.7, delay: i * 0.05, ease: 'elastic.out(1, 0.55)' });
      });
      slip(0.006);
    }
  }

  /** Knocks the printing plates out of line for a moment. */
  function slip(amount: number) {
    gsap.fromTo(plates.uniforms.uSlip.value, { x: amount, y: -amount * 0.6 }, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)', overwrite: true });
  }

  function jump(letter: THREE.Object3D) {
    if (reduced.matches || gsap.isTweening(letter.position)) return;
    gsap
      .timeline()
      .to(letter.scale, { y: 0.8, duration: 0.1 })
      .to(letter.position, { y: 0.35, duration: 0.28, ease: 'power2.out' })
      .to(letter.scale, { y: 1.08, duration: 0.2 }, '<')
      .to(letter.rotation, { y: letter.rotation.y + Math.PI * 2, duration: 0.6, ease: 'power1.inOut' }, '<')
      .to(letter.position, { y: 0, duration: 0.3, ease: 'power2.in' }, '-=0.32')
      .to(letter.scale, { y: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
      .set(letter.rotation, { y: 0 });
  }

  let wide = true;

  // Day and night
  let isNight = false;
  const mood = { night: 0 };
  const from = { sky: new THREE.Color(day.sky), haze: new THREE.Color(day.haze), tint: new THREE.Color(day.tint) };
  const to = { sky: new THREE.Color(night.sky), haze: new THREE.Color(night.haze), tint: new THREE.Color(night.tint) };
  const applyMood = () => {
    const n = mood.night;
    skyUniforms.uTop.value.lerpColors(from.sky, to.sky, n);
    skyUniforms.uHaze.value.lerpColors(from.haze, to.haze, n);
    skyUniforms.uNight.value = n;
    print.uTint.value.lerpColors(from.tint, to.tint, n);
    waterUniforms.uNight.value = n;
    sun.position.y = 3.4 - n * 13;
    moon.position.y = -8 + Math.max(0, n * 1.3 - 0.3) * (wide ? 17 : 12.5);
  };
  function setNight(on: boolean) {
    isNight = on;
    onNight(on);
    gsap.to(mood, { night: on ? 1 : 0, duration: reduced.matches ? 0 : 1.8, ease: 'power2.inOut', overwrite: true, onUpdate: applyMood, onComplete: draw });
  }

  // Size and framing
  let quality = 1;
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, w < 768 ? 2 : 1.5) * quality;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    target.setSize(w * ratio, h * ratio);
    print.uDot.value = 5 * ratio;
    camera.aspect = w / h;
    wide = w >= 768;
    moon.scale.setScalar(wide ? 1 : 0.7);
    moon.position.x = wide ? 10.5 : 5;
    for (const { object } of clouds) object.visible = wide;
    applyMood();
    // Keep the island clear of the text: right of it on wide screens, below it on phones.
    if (wide) camera.setViewOffset(w, h, -w * 0.13, -h * 0.25, w, h);
    else camera.setViewOffset(w, h, 0, -h * 0.27, w, h);
    camera.updateProjectionMatrix();
    draw();
  }

  // Pointer and scroll
  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  let scrolled = 0;
  const readScroll = () => {
    const box = section.getBoundingClientRect();
    scrolled = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
  };

  const hit = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2),
      camera,
    );
    return ray.intersectObjects([...word.children, sun, moon, sailing], true)[0]?.object;
  };
  let hovered: THREE.Object3D | undefined;
  section.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    pointer.set((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
    if (event.target !== canvas) return;
    const object = hit(event);
    canvas.style.cursor = object ? 'pointer' : '';
    if (object !== hovered && object?.parent === word) jump(object);
    hovered = object;
  });
  let sail = 0;
  canvas.addEventListener('click', (event) => {
    const object = hit(event as PointerEvent);
    if (!object) return;
    if (object === sun || object === moon) setNight(!isNight);
    else if (object.parent === word) word.children.forEach((letter, i) => setTimeout(() => jump(letter), i * 60));
    else if (!reduced.matches) gsap.to({ value: sail }, { value: sail + 1, duration: 3, ease: 'power2.inOut', onUpdate() { sail = this.targets()[0].value; } });
  });

  const look = new THREE.Vector3();
  function frame(time: number) {
    const t = reduced.matches ? 2 : time;
    waterUniforms.uTime.value = t;
    eased.lerp(pointer, 0.06);
    const dive = reduced.matches ? 0 : scrolled * scrolled * (3 - 2 * scrolled);

    // Far enough back to fit the island, then low over the water towards the sun.
    const back = wide ? 21 : Math.min(36, 15.5 / camera.aspect);
    camera.position.set(eased.x * 2.2 + dive * 3, 3.6 - eased.y * 0.8 - dive * 1.2, THREE.MathUtils.lerp(back, -9, dive));
    look.set(dive * 4, 1.7 + dive * 0.8, THREE.MathUtils.lerp(0, -40, dive));
    camera.lookAt(look);

    tall.crown.rotation.set(Math.sin(t * 1.1) * 0.07, Math.sin(t * 0.5) * 0.1, Math.sin(t * 0.9) * 0.08);
    short.crown.rotation.set(Math.sin(t * 1.3 + 1) * 0.08, 0, Math.sin(t * 1.05 + 2) * 0.1);
    const course = t * 0.05 + sail;
    sailing.position.set(4.5 + Math.sin(course * Math.PI) * 4, Math.sin(t * 1.4) * 0.07, -8);
    sailing.rotation.set(Math.sin(t * 1.1) * 0.05, Math.cos(course * Math.PI) > 0 ? 0.2 : Math.PI - 0.2, Math.sin(t * 1.4 + 0.6) * 0.07);
    clouds.forEach(({ object, x }, i) => (object.position.x = x + Math.sin(t * 0.06 + i * 2) * 1.2));

    plates.uniforms.uFade.value = THREE.MathUtils.smoothstep(scrolled, 0.72, 0.98);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(plates.scene, plates.camera);
  }

  // With reduced motion there is no loop, only single frames when something changes.
  function draw() {
    if (reduced.matches || !running) frame(renderer.info.render.frame ? waterUniforms.uTime.value : 2);
  }
  let running = false;
  const clock = new THREE.Timer();
  let slow = 0;
  const tick = (now: number) => {
    clock.update(now);
    // Draw fewer pixels if this device can't keep up.
    slow = Math.max(0, slow + (clock.getDelta() > 0.026 ? 1 : -1));
    if (slow > 40 && quality > 0.5) {
      slow = 0;
      quality *= 0.8;
      resize();
    }
    frame(2 + clock.getElapsed());
  };
  const start = () => {
    const shouldRun = visible && !document.hidden && !reduced.matches;
    if (shouldRun === running) return;
    running = shouldRun;
    renderer.setAnimationLoop(running ? tick : null);
    if (!running && visible) draw();
  };
  let visible = false;
  new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    start();
  }).observe(canvas);
  document.addEventListener('visibilitychange', start);
  reduced.addEventListener('change', start);
  addEventListener('scroll', () => {
    readScroll();
    if (reduced.matches) draw();
  }, { passive: true });
  new ResizeObserver(resize).observe(canvas);

  await document.fonts.load('800 100px Anek', place.get());
  let first = true;
  let latest = 0;
  place.subscribe(async (text) => {
    const animate = !first;
    first = false;
    const request = ++latest;
    if (animate) await document.fonts.load('800 100px Anek', text);
    if (request !== latest) return;
    writeWord(text, animate);
    draw();
  });

  readScroll();
  resize();

  if (!reduced.matches) {
    // Print the picture: yellow, then magenta, then cyan, and pull the plates into line.
    const { uPrinted, uSlip } = plates.uniforms;
    gsap
      .timeline()
      .fromTo(uPrinted.value, { x: 0 }, { x: 1, duration: 0.5, ease: 'power2.inOut' }, 0)
      .fromTo(uPrinted.value, { y: 0 }, { y: 1, duration: 0.5, ease: 'power2.inOut' }, 0.2)
      .fromTo(uPrinted.value, { z: 0 }, { z: 1, duration: 0.5, ease: 'power2.inOut' }, 0.4)
      .fromTo(uSlip.value, { x: 0.022, y: -0.014 }, { x: 0, y: 0, duration: 0.5, ease: 'back.out(2)' }, 0.7);
  }
  return { setNight };
}
