/**
 * Printed dots, behind Prem on the opening screen and behind the words in the footer. They are small around the light
 * and grow towards the edges. A wave runs through them once when they first show and wherever someone presses,
 * and they swell under the cursor. Nothing is drawn while nothing changes.
 * There are no dots on or close to the elements in `words`, so the text stays easy to read.
 */
export function halftone(canvas: HTMLCanvasElement, place: () => { x: number; y: number }, words: Element[] = []) {
  const context = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const area = canvas.parentElement!;
  const speed = 0.75; // Pixels a millisecond
  let width = 0;
  let height = 0;
  let light = { x: 0, y: 0 };
  let cursor: { x: number; y: number } | undefined;
  let swell = 0;
  let waves: { x: number; y: number; start: number }[] = [];
  let frame = 0;
  let boxes: { left: number; right: number; top: number; bottom: number }[] = [];
  /** 0 on the words and up to 16 pixels from them, 1 from 120 pixels away. */
  const room = (x: number, y: number) => {
    let nearest = 120;
    for (const { left, right, top, bottom } of boxes)
      nearest = Math.min(nearest, Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom)));
    return Math.max(0, nearest - 16) / 104;
  };

  const draw = (now: number) => {
    frame = 0;
    const gap = width < 900 ? 10 : 12;
    const reach = Math.hypot(Math.max(light.x, width - light.x), Math.max(light.y, height - light.y));
    waves = waves.filter(({ start }) => (now - start) * speed < reach * 1.6);
    const goal = cursor ? 1 : 0;
    swell += (goal - swell) * 0.14;
    if (Math.abs(goal - swell) < 0.01) swell = goal;

    context.clearRect(0, 0, width, height);
    context.beginPath();
    for (let row = 0, y = 0; y < height + gap; row += 1, y = (row * gap) / 2)
      for (let x = row % 2 ? gap / 2 : 0; x < width + gap; x += gap) {
        const free = boxes.length ? room(x, y) : 1;
        if (!free) continue;
        const far = Math.min(1, Math.hypot(x - light.x, y - light.y) / (reach * 0.92));
        let size = 0.06 + 0.24 * far ** 1.25;
        for (const wave of waves) {
          const off = Math.hypot(x - wave.x, y - wave.y) - (now - wave.start) * speed;
          size += 0.07 * Math.exp(-((off / 70) ** 2));
        }
        if (cursor && swell) size += 0.08 * swell * Math.exp(-((Math.hypot(x - cursor.x, y - cursor.y) / 110) ** 2));
        const radius = Math.min(size, 0.56) * gap * 0.72 * free ** 0.7;
        context.moveTo(x + radius, y);
        context.arc(x, y, radius, 0, Math.PI * 2);
      }
    context.fill();
    if (waves.length || swell !== goal) ask();
  };
  const ask = () => {
    frame ||= requestAnimationFrame(draw);
  };

  const point = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const wave = (at: { x: number; y: number }) => {
    if (calm) return;
    waves = [...waves.slice(-2), { ...at, start: performance.now() }];
    ask();
  };

  new ResizeObserver(() => {
    const sharp = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * sharp;
    canvas.height = height * sharp;
    context.scale(sharp, sharp);
    context.fillStyle = getComputedStyle(canvas).color;
    light = place();
    const { left, top } = canvas.getBoundingClientRect();
    boxes = words.map((word) => {
      const box = word.getBoundingClientRect();
      return { left: box.left - left, right: box.right - left, top: box.top - top, bottom: box.bottom - top };
    });
    cancelAnimationFrame(frame);
    draw(performance.now());
  }).observe(canvas);
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry!.isIntersecting) return;
      observer.disconnect();
      wave(light);
    },
    { rootMargin: '-20%' },
  ).observe(canvas);

  if (calm) return;
  area.addEventListener('pointerdown', (event) => wave(point(event)));
  area.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    cursor = point(event);
    ask();
  });
  area.addEventListener('pointerleave', () => {
    cursor = undefined;
    ask();
  });
}
