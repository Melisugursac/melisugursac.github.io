/* The end of every case: after the last screen there is a short rest, then scrolling shrinks the page
   into the project's icon and the home page opens on that project. Reduced motion: the page just ends. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const main = document.querySelector('[data-ending]');
  const name = main.dataset.ending;
  const box = document.createElement('div');
  const page = document.createElement('div');
  const tile = document.createElement('div');
  box.className = 'leave';
  page.className = 'leave__page';
  tile.className = `ending ending--${name}`;
  main.before(box);
  // the cover, the name, the story and the footer leave together; the dock stays where it is
  page.append(...[...document.body.children].filter((el) => el.matches('.case__cover, .is-case > .top, .hero, main, footer')));
  box.append(page, tile);

  const REST = 0.8; // in screens: the last screen stays put for this long
  const SHRINK = 1.6;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const mix = (a, b, p) => a + (b - a) * p;
  let vh = 0;
  let tall = 0; // the page's height
  let far = 0; // the scroll position of the last screen
  let at = 0; // the smoothed scroll position
  let frame = 0;
  let last = 0;
  let idle = 0;
  let touch = false;
  let gone = false;
  let asked = false; // the visitor has scrolled, not the browser putting them back where they were
  let armed = false; // only their own scroll, started inside the story, may leave it, so Back never bounces home again

  const paint = (p) => {
    tile.style.visibility = p > 0 ? 'visible' : 'hidden';
    page.style.pointerEvents = p > 0 ? 'none' : '';
    if (!p) { page.style.transform = page.style.clipPath = page.style.opacity = ''; return; }
    const W = innerWidth;
    const T = Math.min(0.44 * Math.min(W, vh), 320);
    const e = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
    const w = mix(W, T, e);
    const h = mix(vh, T, e);
    const r = T * 0.225 * Math.min(1, e * 4);
    const s = h / vh;
    tile.style.setProperty('--w', `${w}px`);
    tile.style.setProperty('--hh', `${h}px`);
    tile.style.setProperty('--r', `${r}px`);
    tile.style.setProperty('--logo', clamp((p - 0.5) / 0.35).toFixed(3));
    // only the last screen is on show: the rest of the page above it is cut away
    page.style.transformOrigin = `50% ${tall - vh / 2}px`;
    page.style.transform = `scale(${s})`;
    page.style.clipPath = `inset(${tall - vh}px ${(W - w / s) / 2}px 0 round ${r / s}px)`;
    page.style.opacity = 1 - clamp((p - 0.35) / 0.25);
    if (p === 1 && !gone) { gone = true; location.href = `index.html#arrive-${name}`; }
  };
  const tick = (t) => {
    if (gone) { frame = 0; return; }
    if (scrollY <= far + 1) armed = asked;
    else if (!armed) scrollTo({ top: far, behavior: 'instant' });
    const d = scrollY - at;
    at += Math.abs(d) < 0.3 ? d : d * (1 - Math.exp(-Math.min(t - last, 40) / 90));
    last = t;
    paint(clamp((at - far - REST * vh) / (SHRINK * vh - 2)));
    frame = at === scrollY ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => {
    if (frame) return;
    if (scrollY <= far && at <= far) { at = scrollY; armed = asked; return; } // nothing to draw inside the story
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const measure = () => {
    vh = innerHeight;
    tall = page.offsetHeight;
    far = Math.max(0, tall - vh);
    page.style.setProperty('--stop', `${Math.min(0, vh - tall)}px`);
    box.style.height = `${tall + (REST + SHRINK) * vh}px`;
    wake();
  };
  measure();
  new ResizeObserver(measure).observe(page);
  addEventListener('resize', measure);

  // a scroll that stops halfway through the ending finishes it or goes back to the last screen
  const settle = () => {
    const p = (scrollY - far) / vh;
    if (gone || touch || p <= REST || !armed) return;
    scrollTo({ top: p > REST + SHRINK * 0.6 ? box.offsetHeight : far, behavior: 'smooth' });
  };
  const later = () => { clearTimeout(idle); idle = setTimeout(settle, 500); };
  addEventListener('scroll', () => { wake(); later(); }, { passive: true });
  ['wheel', 'pointerdown', 'keydown'].forEach((e) => addEventListener(e, () => { asked = true; if (scrollY <= far + 1) armed = true; }, { passive: true, capture: true }));
  addEventListener('touchstart', () => { touch = asked = true; if (scrollY <= far + 1) armed = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach((e) => addEventListener(e, () => { touch = false; later(); }, { passive: true }));
  addEventListener('keydown', (e) => { if (e.key === 'End') { e.preventDefault(); scrollTo({ top: far, behavior: 'instant' }); } });
  addEventListener('pageshow', (e) => { if (e.persisted) { gone = asked = armed = false; at = far; paint(0); scrollTo({ top: far, behavior: 'instant' }); } });
})();
