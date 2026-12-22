/* The Coffeehouse logo is drawn as it scrolls in: first the construction lines, then the logo fills. */
(() => {
  const draw = document.querySelector('.draw');
  if (!draw || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const paint = () => {
    const box = draw.getBoundingClientRect();
    const p = (innerHeight - box.top) / innerHeight;
    draw.style.setProperty('--line', clamp((p - 0.35) / 0.45).toFixed(3));
    draw.style.setProperty('--fill', clamp((p - 0.75) / 0.2).toFixed(3));
  };
  paint();
  addEventListener('scroll', paint, { passive: true });
  addEventListener('resize', paint);
})();
