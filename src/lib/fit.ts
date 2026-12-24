/**
 * Fits lettering to its box: through the font's width axis first, then its size.
 * The element's CSS sets --box (available width) and --max-size, both in cqw.
 */
const NARROW = 75;
const WIDE = 125;

let ruler: HTMLSpanElement | undefined;

function measure(text: string, stretch: number): number {
  if (!ruler) {
    ruler = document.createElement('span');
    ruler.setAttribute('aria-hidden', 'true');
    ruler.style.cssText =
      'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;white-space:pre;font:800 100px/1 Anek;contain:content';
    document.body.append(ruler);
  }
  ruler.style.fontStretch = `${stretch}%`;
  ruler.textContent = text;
  return ruler.getBoundingClientRect().width / 100;
}

export function fit(element: HTMLElement, text: string) {
  const style = getComputedStyle(element);
  const box = Number(style.getPropertyValue('--box')) * 0.98;
  const maxSize = Number(style.getPropertyValue('--max-size'));
  const narrow = measure(text, NARROW) * maxSize;
  const wide = measure(text, WIDE) * maxSize;

  let stretch = WIDE;
  if (narrow >= box) stretch = NARROW;
  else if (wide > box) stretch = NARROW + ((box - narrow) / (wide - narrow)) * (WIDE - NARROW);

  const width = measure(text, stretch) * maxSize;
  element.style.setProperty('--fit-stretch', `${stretch.toFixed(1)}%`);
  element.style.setProperty('--fit-size', (maxSize * Math.min(1, box / width)).toFixed(2));
}

/** Fits now, again once the font for this script has loaded, and when the layout changes. */
export function keepFitted(element: HTMLElement, text: () => string) {
  const run = () => fit(element, text());
  const refit = () => {
    run();
    void document.fonts.load('800 100px Anek', text()).then(run);
  };
  matchMedia('(min-width: 768px)').addEventListener('change', run);
  return refit;
}
