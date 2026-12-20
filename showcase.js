/* Projects showcase: the frame starts as a window (data-from = top right bottom left, in %) and opens to the full screen as you scroll */
(() => {
  const items = [...document.querySelectorAll('.pj')];
  if (!items.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sides = ['--t', '--r', '--b', '--l'];
  const from = items.map((el) => (el.dataset.from || '0 0 0 0').split(/\s+/).map(Number));
  const ease = (x) => 1 - (1 - x) ** 3;
  let queued = false;
  const update = () => {
    queued = false;
    const vh = innerHeight;
    items.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      // 0 when the project's top reaches the top of the screen, 1 after 70% of its scroll length
      const run = Math.max(1, (r.height - vh) * 0.7);
      const p = Math.min(1, Math.max(0, -r.top / run));
      const e = ease(p);
      sides.forEach((k, j) => el.style.setProperty(k, `${(from[i][j] * (1 - e)).toFixed(2)}%`));
      el.style.setProperty('--open', e.toFixed(3));
      el.classList.toggle('is-open', p > 0.85);
    });
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  update();
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
})();
