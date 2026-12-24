import { keepFitted } from '../lib/fit';
import * as place from '../lib/place';

const input = document.querySelector<HTMLInputElement>('#place');

if (input) {
  // Read what the browser may have restored or the visitor typed before this ran.
  if (input.value !== place.DEFAULT_PLACE) place.set(input.value);

  const lettering = () => input.value || place.get();
  const refit = keepFitted(input, lettering);

  const showPlace = () => {
    input.value = place.get();
    refit();
  };

  input.addEventListener('input', (event) => {
    // Leave the text alone while an input method, such as a Marathi keyboard, is composing.
    if (!(event as InputEvent).isComposing) {
      const cleaned = place.clean(input.value);
      if (cleaned !== input.value) input.value = cleaned;
    }
    place.set(input.value);
    refit();
  });
  input.addEventListener('compositionend', () => {
    input.value = place.clean(input.value);
    place.set(input.value);
    refit();
  });
  input.addEventListener('focus', () => input.select());
  input.addEventListener('blur', showPlace);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing) input.blur();
  });

  showPlace();
}
