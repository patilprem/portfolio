/**
 * The printed dots behind Prem on the opening screen. They are small around the head, which reads as light,
 * and grow towards the edges. A wave runs through them once at the start and wherever someone presses,
 * and they swell under the cursor. Nothing is drawn while nothing changes.
 */
export function halftone(canvas: HTMLCanvasElement, portrait: HTMLElement) {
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
        const far = Math.min(1, Math.hypot(x - light.x, y - light.y) / (reach * 0.92));
        let size = 0.06 + 0.24 * far ** 1.25;
        for (const wave of waves) {
          const off = Math.hypot(x - wave.x, y - wave.y) - (now - wave.start) * speed;
          size += 0.07 * Math.exp(-((off / 70) ** 2));
        }
        if (cursor && swell) size += 0.08 * swell * Math.exp(-((Math.hypot(x - cursor.x, y - cursor.y) / 110) ** 2));
        const radius = Math.min(size, 0.56) * gap * 0.72;
        context.moveTo(x + radius, y);
        context.arc(x, y, radius, 0, Math.PI * 2);
      }
    context.fill();
    if (waves.length || swell !== goal) ask();
  };
  const ask = () => {
    frame ||= requestAnimationFrame(draw);
  };

  const place = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const wave = (at: { x: number; y: number }) => {
    if (calm) return;
    waves = [...waves.slice(-2), { ...at, start: performance.now() }];
    ask();
  };

  let first = true;
  new ResizeObserver(() => {
    const sharp = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * sharp;
    canvas.height = height * sharp;
    context.scale(sharp, sharp);
    context.fillStyle = getComputedStyle(canvas).color;
    // The face is a quarter of the way down the picture. offsetLeft leaves out the centring.
    light = { x: portrait.offsetLeft, y: portrait.offsetTop + portrait.offsetHeight * 0.25 };
    if (first) wave(light);
    first = false;
    cancelAnimationFrame(frame);
    draw(performance.now());
  }).observe(canvas);

  if (calm) return;
  area.addEventListener('pointerdown', (event) => wave(place(event)));
  area.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    cursor = place(event);
    ask();
  });
  area.addEventListener('pointerleave', () => {
    cursor = undefined;
    ask();
  });
}
