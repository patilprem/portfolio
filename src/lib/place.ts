/**
 * The visitor's word. Scenes subscribe to it and never keep their own copy.
 * It stays in this browser tab and is never sent anywhere.
 */
export const DEFAULT_PLACE = 'Goa';
export const MAX_LENGTH = 12;

const KEY = 'place';
const segmenter = new Intl.Segmenter();
const listeners = new Set<(place: string) => void>();

/** Keeps Latin and Devanagari text, up to 12 visible characters. */
export function clean(input: string): string {
  const allowed = input
    .normalize('NFC')
    .replace(/\u200c|\u200d|[\p{Script=Latin}\p{Script=Devanagari}\p{M} .'’-]|(.)/gsu, (match, other) => (other ? '' : match))
    .replace(/\s+/g, ' ')
    .trimStart();
  return [...segmenter.segment(allowed)]
    .slice(0, MAX_LENGTH)
    .map(({ segment }) => segment)
    .join('');
}

const validate = (input: string) => clean(input).trim() || DEFAULT_PLACE;

function read(): string {
  try {
    return validate(sessionStorage.getItem(KEY) ?? '');
  } catch {
    return DEFAULT_PLACE;
  }
}

let place = read();

export const get = () => place;

export function set(input: string) {
  const next = validate(input);
  if (next === place) return;
  place = next;
  try {
    sessionStorage.setItem(KEY, place);
  } catch {
    // Storage can be blocked. The word still works until the page closes.
  }
  for (const listener of listeners) listener(place);
}

/** Calls the listener now and on every change. Returns a function that stops it. */
export function subscribe(listener: (place: string) => void) {
  listeners.add(listener);
  listener(place);
  return () => listeners.delete(listener);
}
