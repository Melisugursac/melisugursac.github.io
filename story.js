/* Scrolling down moves the story across. Without this file, or on a very short screen, it is a plain sideways scroller. */
(() => {
  const story = document.querySelector('.story');
  const view = story.querySelector('.story__view');
  const track = story.querySelector('.track');
  const draw = story.querySelector('.draw');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (y) => scrollBy({ top: y, behavior: 'instant' });
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let far = 0; // how far the story moves
  let x = 0;
  let frame = 0;
  let last = 0;

  const paint = () => {
    track.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
    // the construction lines are drawn as their screen comes in, then the logo fills
    if (!still) {
      const p = (x + innerWidth - draw.offsetLeft) / innerWidth;
      draw.style.setProperty('--line', clamp((p - 0.35) / 0.55).toFixed(3));
      draw.style.setProperty('--fill', clamp((p - 0.85) / 0.25).toFixed(3));
    }
  };
  const tick = (t) => {
    const to = Math.min(scrollY, far);
    const d = to - x;
    x += still || Math.abs(d) < 0.3 ? d : d * (1 - Math.exp(-Math.min(t - last, 40) / 90));
    last = t;
    paint();
    frame = x === to ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

  document.body.classList.add('is-story');
  const measure = () => {
    const part = far ? scrollY / far : 0;
    far = track.scrollWidth - innerWidth;
    story.style.height = `${far + view.offsetHeight}px`;
    if (part) scrollTo({ top: part * far, behavior: 'instant' });
    wake();
  };
  measure();
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== width || !matchMedia('(pointer:coarse)').matches) { width = innerWidth; measure(); } });
  addEventListener('scroll', wake, { passive: true });

  // sideways gestures work too: trackpad, arrow keys, a finger, and Tab
  view.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); go(e.deltaX); } }, { passive: false });
  addEventListener('keydown', (e) => {
    const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!way || e.altKey || e.metaKey || e.ctrlKey || e.target.closest('pre')) return;
    e.preventDefault();
    go(way * innerWidth * 0.5);
  });
  let touch = null;
  let speed = 0;
  view.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { touch = { x: e.clientX, t: e.timeStamp }; speed = 0; } });
  addEventListener('pointermove', (e) => {
    if (!touch || e.pointerType !== 'touch') return;
    const d = touch.x - e.clientX;
    speed = d / Math.max(1, e.timeStamp - touch.t);
    touch = { x: e.clientX, t: e.timeStamp };
    go(d * 1.4);
  });
  const lift = () => { if (touch && Math.abs(speed) > 0.2) go(speed * 260); touch = null; };
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', () => { touch = null; });
  track.addEventListener('focusin', (e) => {
    view.scrollLeft = 0;
    const r = e.target.getBoundingClientRect();
    if (e.target.matches(':focus-visible') && (r.left < 0 || r.right > innerWidth)) go(r.left - innerWidth * 0.3);
  });
})();
