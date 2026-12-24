/** Runs a scene's setup once it is within one screen of view. */
export function whenNear(element: Element, setup: () => void) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      setup();
    },
    { rootMargin: '100% 0px' },
  );
  observer.observe(element);
}
