import gsap from 'gsap';
import { keepFitted } from '../lib/fit';
import * as place from '../lib/place';

type State = 'printed' | 'works' | 'loading' | 'done';

export function setup(scene: HTMLElement) {
  const one = <T extends HTMLElement>(selector: string) => scene.querySelector<T>(selector)!;
  const lettering = one('.place');
  const book = one<HTMLButtonElement>('.book');
  const label = one('.label');
  const caption = one('.caption p');
  const make = one<HTMLButtonElement>('.make');

  let state: State = 'printed';
  const templates = { printed: scene.dataset.book!, works: scene.dataset.book!, loading: scene.dataset.booking!, done: scene.dataset.booked! };
  const pictureCaption = caption.textContent ?? '';
  const labelText = () => templates[state].replace('{place}', place.get());

  const refitLettering = keepFitted(lettering, place.get);
  const refitLabel = keepFitted(label, labelText);
  const render = () => {
    lettering.firstElementChild!.textContent = place.get();
    label.textContent = labelText();
    refitLettering();
    refitLabel();
  };
  const setState = (next: State) => {
    state = next;
    scene.dataset.state = next;
    render();
  };

  // Without JavaScript the caption is true from the start. With it, the visitor finds out.
  caption.textContent = '';
  place.subscribe(render);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dent = () => {
    if (reduced.matches) return;
    gsap.fromTo(
      '.dead-button .book',
      { scale: 0.965, y: 2 },
      { scale: 1, y: 0, duration: 0.45, ease: 'power2.out', overwrite: true },
    );
  };

  /** The poster comes apart plate by plate and settles as a working screen. */
  const redraw = gsap.context((self) => {
    self.add('play', () => {
      const timeline = gsap.timeline({ defaults: { ease: 'power3.inOut', duration: 0.8 } });
      timeline
        .set('.lines', { opacity: 1 })
        .to('.crops', { opacity: 0, duration: 0.3 }, 0)
        .fromTo('.yellow', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)' }, 0)
        .fromTo('.magenta', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 100%)' }, 0.18)
        .fromTo('.cyan', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 100% 0% 0%)' }, 0.36)
        .fromTo(
          '.art',
          { clipPath: 'inset(0% 0% 0% 0%)' },
          { clipPath: 'inset(45% 0% 9% 0%)', yPercent: -42, duration: 1 },
          0.7,
        )
        .to('.place', { y: () => one('.frame').clientWidth * 0.64, scale: 0.48, duration: 1 }, 0.7)
        .to('.edge', { opacity: 1, duration: 0.4 }, 1.2)
        .to('.rows i', { scaleX: 1, duration: 0.5, stagger: 0.09, ease: 'power3.out' }, 1.35)
        .to('.book', { rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, 1.45)
        .fromTo('.ink', { scaleY: 0.8 }, { scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.5)', clearProps: 'transform' }, 1.6);
      if (reduced.matches) timeline.progress(1);
      return timeline;
    });
  }, scene);

  book.addEventListener('click', () => {
    if (state === 'printed') {
      dent();
      caption.textContent = pictureCaption;
      make.hidden = false;
    } else if (state !== 'loading') {
      setState('loading');
      caption.textContent = '';
      setTimeout(() => {
        setState('done');
        caption.textContent = labelText();
      }, 1200);
    }
  });

  make.addEventListener('click', () => {
    // Keep keyboard focus in the scene when this button goes away.
    book.focus({ preventScroll: true });
    make.hidden = true;
    caption.textContent = '';
    setState('works');
    redraw.play();
  });

  // The lettering moves by a share of the frame, so keep that true when the frame resizes.
  new ResizeObserver(() => {
    if (state !== 'printed') gsap.set(lettering, { y: one('.frame').clientWidth * 0.64 });
  }).observe(one('.frame'));
}
