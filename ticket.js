/* Coffeehouse on the landing page: the ticket drops in, then its members look out from behind it */
(() => {
  const scene = document.querySelector('.scene');
  if (!scene || !window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ticket = scene.querySelector('.ticket');
  const guests = ['camila', 'leila', 'maeve'].map((n) => scene.querySelector(`.guest--${n}`));
  const t = gsap.timeline({ repeat: -1, paused: true });
  t.set(guests, { yPercent: 115, autoAlpha: 0 }, 0)
    .fromTo(ticket, { y: () => -scene.clientHeight * 1.25, rotation: -9, autoAlpha: 1 }, { y: 0, duration: 0.75, ease: 'power3.out' }, 0)
    .to(ticket, { keyframes: { rotation: [-9, 6, -3.6, 2, -0.8, 0] }, duration: 2.2, ease: 'none' }, 0.3)
    .set(guests, { autoAlpha: 1 }, 2)
    .to(guests, { yPercent: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.28 }, 2)
    .to(guests, { keyframes: { rotation: [0, -4, 3, 0] }, duration: 1, stagger: 0.35 }, 3.7)
    .to(guests, { yPercent: 115, duration: 0.4, ease: 'power2.in', stagger: 0.08 }, 7)
    .set(guests, { autoAlpha: 0 }, 7.6)
    .to(ticket, { y: () => -scene.clientHeight * 1.25, rotation: 6, duration: 0.65, ease: 'power3.in' }, 7.6);
  t.time(5.5);
  let width = scene.clientWidth;
  addEventListener('resize', () => { if (scene.clientWidth === width) return; width = scene.clientWidth; const now = t.time(); t.time(0).invalidate().time(now); });

  // it plays only on screen, from the top the first time it is seen
  let begun = false;
  let seen = false;
  const run = () => {
    if (seen && !begun && !document.documentElement.classList.contains('from-case')) t.time(0);
    if (seen) begun = true;
    t.paused(!seen || document.hidden);
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.35 }).observe(scene);
  document.addEventListener('visibilitychange', run);
})();
