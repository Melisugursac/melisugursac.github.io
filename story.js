/* Scrolling down moves the story across. Without this file, or on a very short screen, it is a plain sideways scroller. */
(() => {
  const story = document.querySelector('.story');
  const view = story.querySelector('.story__view');
  const track = story.querySelector('.track');
  const draw = story.querySelector('.draw');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (y) => scrollBy({ top: y, behavior: 'instant' });
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let touch = null;
  let far = 0; // how far the story moves
  let x = 0;
  let at = 0; // the smoothed scroll position
  let frame = 0;
  let last = 0;

  const paint = () => {
    track.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
    // the construction lines are drawn as their screen comes in, then the logo fills
    if (draw && !still) {
      const p = (x + innerWidth - draw.offsetLeft) / innerWidth;
      draw.style.setProperty('--line', clamp((p - 0.35) / 0.55).toFixed(3));
      draw.style.setProperty('--fill', clamp((p - 0.85) / 0.25).toFixed(3));
    }
  };

  // after the last screen: a short rest, then the page shrinks into the app icon and the home page takes it from there
  const exit = document.createElement('div');
  exit.className = 'exit';
  if (!still) story.append(exit);
  const REST = 0.3; // in screens
  const SHRINK = 0.9;
  const mix = (a, b, p) => a + (b - a) * p;
  let gone = false;
  let armed = false; // only a scroll that starts inside the story may leave it, so Back never bounces home again
  const leave = (p) => {
    exit.style.visibility = p > 0 ? 'visible' : 'hidden';
    view.style.pointerEvents = p > 0 ? 'none' : '';
    if (!p) { view.style.transform = view.style.clipPath = view.style.opacity = ''; return; }
    const W = innerWidth;
    const H = view.offsetHeight;
    const T = Math.min(0.44 * Math.min(W, innerHeight), 320);
    const e = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
    const w = mix(W, T, e);
    const h = mix(H, T, e);
    const r = T * 0.225 * Math.min(1, e * 4);
    const s = h / H;
    exit.style.setProperty('--w', `${w}px`);
    exit.style.setProperty('--hh', `${h}px`);
    exit.style.setProperty('--r', `${r}px`);
    exit.style.setProperty('--logo', clamp((p - 0.5) / 0.35).toFixed(3));
    view.style.transform = `scale(${s})`;
    view.style.clipPath = `inset(0 ${(W - w / s) / 2}px round ${r / s}px)`;
    view.style.opacity = 1 - clamp((p - 0.35) / 0.25);
    if (p === 1 && !gone) { gone = true; location.href = `index.html${story.dataset.home || '#arrive'}`; }
  };
  const tick = (t) => {
    if (gone) { frame = 0; return; }
    if (scrollY <= far + 1) armed = true;
    else if (!armed) scrollTo({ top: far, behavior: 'instant' });
    const to = still ? Math.min(scrollY, far) : scrollY;
    const d = to - at;
    at += still || Math.abs(d) < 0.3 ? d : d * (1 - Math.exp(-Math.min(t - last, 40) / 90));
    last = t;
    x = Math.min(at, far);
    paint();
    if (!still) leave(clamp((at - far - REST * innerHeight) / (SHRINK * innerHeight - 2)));
    frame = at === to ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

  document.body.classList.add('is-story');
  const measure = () => {
    const part = far ? Math.min(1, scrollY / far) : 0;
    far = track.scrollWidth - innerWidth;
    story.style.height = `${far + view.offsetHeight + (still ? 0 : (REST + SHRINK) * innerHeight)}px`;
    if (part) scrollTo({ top: part * far, behavior: 'instant' });
    wake();
  };
  measure();
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== width || !matchMedia('(pointer:coarse)').matches) { width = innerWidth; measure(); } });
  // a scroll that stops halfway through the ending finishes it or goes back to the last screen
  let idle = 0;
  const settle = () => {
    const p = (scrollY - far) / innerHeight;
    if (still || gone || touch || p <= REST || !armed) return;
    scrollTo({ top: p > REST + SHRINK * 0.4 ? story.offsetHeight : far, behavior: 'smooth' });
  };
  addEventListener('scroll', () => { wake(); clearTimeout(idle); idle = setTimeout(settle, 220); }, { passive: true });
  addEventListener('pageshow', (e) => { if (e.persisted) { gone = armed = false; at = far; scrollTo({ top: far, behavior: 'instant' }); wake(); } });

  // sideways gestures work too: trackpad, arrow keys, a finger, and Tab
  view.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); go(e.deltaX); } }, { passive: false });
  addEventListener('keydown', (e) => {
    if (e.key === 'End') { e.preventDefault(); scrollTo({ top: far, behavior: 'instant' }); return; }
    const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!way || e.altKey || e.metaKey || e.ctrlKey || e.target.closest('pre')) return;
    e.preventDefault();
    go(way * innerWidth * 0.5);
  });
  let speed = 0;
  view.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { touch = { x: e.clientX, t: e.timeStamp }; speed = 0; } });
  addEventListener('pointermove', (e) => {
    if (!touch || e.pointerType !== 'touch') return;
    const d = touch.x - e.clientX;
    speed = d / Math.max(1, e.timeStamp - touch.t);
    touch = { x: e.clientX, t: e.timeStamp };
    go(d * 1.4);
  });
  const lift = () => { if (touch && Math.abs(speed) > 0.2) go(speed * 260); touch = null; idle = setTimeout(settle, 220); };
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', () => { touch = null; });
  track.addEventListener('focusin', (e) => {
    view.scrollLeft = 0;
    const r = e.target.getBoundingClientRect();
    if (e.target.matches(':focus-visible') && (r.left < 0 || r.right > innerWidth)) go(Math.min(r.left - innerWidth * 0.3, far - scrollY));
  });
})();
