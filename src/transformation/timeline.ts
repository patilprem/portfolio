import gsap from 'gsap';

const GRAPH =
  'M146 330C176 322 186 296 212 300C240 304 250 326 276 312C304 298 312 256 342 262C370 267 380 282 402 262C424 242 434 224 454 218';
const colors = { cobalt: '#304ffe', ink: '#171717', lavender: '#d6ceff', ivory: '#f8f7f4' };

/**
 * The whole change from poster to app, on a timeline that is 100 units long.
 * Phones get three plain stages: the poster, the parts, the app.
 */
export function transformation(artwork: HTMLElement, simple: boolean) {
  const find = gsap.utils.selector(artwork);
  const layers = find('.layer');
  const t = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: 15 } });
  const move = (target: string, vars: gsap.TweenVars, at: number, duration = 18) =>
    t.to(find(target), { ...vars, duration }, at);

  // 15 to 30: the print comes apart into layers
  const gap = simple ? 34 : 74;
  t.to(artwork, { rotationX: simple ? 38 : 52, rotationZ: simple ? -18 : -32, x: '-4%', y: '-4%', scale: 0.8, duration: 17 }, 14);
  t.to(layers, { z: (i) => (i - 2.5) * gap, duration: 17 }, 14);

  // 30 to 45: a grid, alignment guides and measurements
  t.to(find('.guides line'), { opacity: 1, stroke: '#ffffff', strokeWidth: 1.6, stagger: 0.5, duration: 5 }, 28);
  t.to(find('.measures'), { opacity: 1, duration: 5 }, 32);
  t.to(find('.measures'), { opacity: 0, duration: 4 }, 46);

  // 45 to 90: the layers settle back while each shape takes its new job
  t.to(artwork, { rotationX: 0, rotationZ: 0, x: 0, y: 0, scale: 1, duration: 34 }, 48);
  t.to(layers, { z: 0, duration: 34 }, 48);

  // The headline becomes the balance
  move('.small', { opacity: 0 }, 45, 6);
  move('.looks', { opacity: 0, scale: 0.3, transformOrigin: '20% 0%', y: -10 }, 45, 13);
  t.to(find('.good path'), { attr: { d: (_i: number, el: Element) => el.getAttribute('data-to')! }, duration: 17, stagger: 0.7 }, 46);
  t.to(
    find('.good path'),
    { attr: { transform: (_i: number, el: Element) => `translate(${el.getAttribute('data-place')}) scale(0.068)` }, duration: 17, stagger: 0.7 },
    46,
  );
  move('.balance', { opacity: 1 }, 62, 7);

  // The print's background becomes the screen, and the guides its columns
  move('.ground, .frame', { attr: { x: 120, width: 360, rx: 50 } }, 56, 24);
  move('.ground', { fill: colors.ivory }, 58, 18);
  t.to(find('.columns line'), { attr: { x1: (_i: number, el: Element) => el.getAttribute('data-to')!, x2: (_i: number, el: Element) => el.getAttribute('data-to')! }, stroke: colors.cobalt, duration: 20 }, 54);
  t.to(find('.rows line'), { attr: { y1: (_i: number, el: Element) => el.getAttribute('data-to')!, y2: (_i: number, el: Element) => el.getAttribute('data-to')!, x1: 120, x2: 480 }, stroke: colors.cobalt, duration: 20 }, 54);
  move('.guides', { opacity: 0 }, 68, 9);

  // The circle becomes a chart, the curve a graph and the block a button
  move('.disc', { attr: { transform: 'rotate(-90 204 440)' } }, 60);
  move('.slice', { attr: { cx: 204, cy: 440, r: 42 }, strokeWidth: 20 }, 60);
  t.to(find('.slice'), { stroke: (i: number) => [colors.cobalt, colors.ink, colors.lavender][i]!, duration: 8 }, 72);
  move('.curve', { attr: { d: GRAPH }, strokeWidth: 4.5, stroke: colors.cobalt }, 60);
  move('.block', { attr: { x: 146, y: 534, width: 308, height: 58, rx: 14 }, fill: colors.cobalt }, 62);

  // The small shapes become the menu
  t.to(find('path.mark'), { attr: { d: (_i: number, el: Element) => el.getAttribute('data-to')! }, duration: 18 }, 62);
  move('.round', { attr: { x: 248, y: 723, width: 23, height: 23, rx: 11.5 } }, 62);
  move('.lines .ui, .discs .ui, .action', { opacity: 1 }, 79, 7);

  // 75 to 100: a phone closes around it
  move('.frame, .island', { opacity: 1 }, 78, 8);
  t.to({}, { duration: 1 }, 99);
  return t;
}
