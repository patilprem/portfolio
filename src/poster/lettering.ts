import * as THREE from 'three';

function texture(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  const result = new THREE.CanvasTexture(canvas);
  result.anisotropy = 8;
  const redraw = (next = draw) => {
    context.fillStyle = '#000';
    context.fillRect(0, 0, width, height);
    context.fillStyle = '#fff';
    next(context);
    result.needsUpdate = true;
  };
  redraw();
  return { texture: result, redraw };
}

function setFont(context: CanvasRenderingContext2D, size: number, condensed: boolean) {
  context.font = `800 ${size}px Anek, sans-serif`;
  // Older browsers keep the normal width. The text is then fitted by size alone.
  if ('fontStretch' in context) context.fontStretch = condensed ? 'condensed' : 'normal';
}

/** Splits text into the given number of lines of similar length. */
function balance(text: string, count: number): string[] {
  const words = text.split(' ');
  let best: string[] = [text];
  let shortest = Infinity;
  const walk = (start: number, lines: string[]) => {
    if (lines.length === count - 1) {
      const all = [...lines, words.slice(start).join(' ')];
      const longest = Math.max(...all.map((line) => line.length));
      if (longest < shortest) [shortest, best] = [longest, all];
      return;
    }
    for (let end = start + 1; end < words.length; end++) walk(end, [...lines, words.slice(start, end).join(' ')]);
  };
  walk(0, []);
  return best;
}

/** The poster's headline, sized to fill the space above the portrait. */
export function headline(text: string) {
  const [width, height] = [1024, 1393];
  return texture(width, height, (context) => {
    const lines = balance(text, 3);
    setFont(context, 100, true);
    const widest = Math.max(...lines.map((line) => context.measureText(line).width));
    const size = Math.min(136, (100 * width * 0.84) / widest);
    setFont(context, size, true);
    lines.forEach((line, i) => context.fillText(line, width * 0.08, height * 0.045 + size * (0.8 + i * 0.86)));
  }).texture;
}

/** The words on the button, which change as the button learns to work. */
export function buttonLabel(text: string) {
  const [width, height] = [1024, 205];
  const write = (words: string) => (context: CanvasRenderingContext2D) => {
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    setFont(context, 104, false);
    context.fillText(words, width / 2, height * 0.54);
  };
  const { texture: result, redraw } = texture(width, height, write(text));
  return { texture: result, write: (words: string) => redraw(write(words)) };
}
