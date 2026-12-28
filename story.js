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

/* Colours from the picture: tapping a Coffeehouse changes both phones and the colour samples. */
(() => {
  const box = document.querySelector('.tone');
  if (!box) return;
  const picks = [...box.querySelectorAll('button')];
  const shots = [...box.querySelectorAll('img[data-s]')];
  const [name, say] = box.querySelector('.tone__why').children;
  const src = (k, s) => `img/coffeehouse/tone-${k}-${s}.webp`;
  let latest;
  const load = () => picks.forEach((b) => shots.forEach((i) => { new Image().src = src(b.dataset.k, i.dataset.s); }));
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '400px' }).observe(box);
  picks.forEach((b) => b.addEventListener('click', async () => {
    latest = b;
    picks.forEach((x) => x.setAttribute('aria-pressed', x === b));
    const next = shots.map((i) => { const n = new Image(); n.src = src(b.dataset.k, i.dataset.s); return n; });
    await Promise.all(next.map((n) => n.decode().catch(() => {})));
    if (latest !== b) return;
    const [btn, bg, ink] = b.dataset.c.split(',');
    box.style.setProperty('--btn', btn);
    box.style.setProperty('--bg', bg);
    box.style.setProperty('--ink', ink);
    name.textContent = b.getAttribute('aria-label');
    say.textContent = b.dataset.say;
    shots.forEach((i, n) => {
      i.parentNode.style.backgroundImage = `url("${i.src}")`;
      i.src = next[n].src;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    });
  }));
})();
