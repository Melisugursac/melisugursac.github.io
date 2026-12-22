/* Case study pages: scroll reveals, the drifting hero phones and the phone that follows the steps */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* reveal + counters */
  const countUp = (el) => { const end = +el.dataset.count; if (reduce) { el.textContent = end; return; } const t0 = performance.now(), d = 1400;
    const tick = (t) => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * e); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; e.target.classList.add('in'); $$('[data-count]', e.target).forEach(countUp); io.unobserve(e.target); }), { threshold: .18 });
  $$('.rv, .journey').forEach((el) => io.observe(el));

  /* hero parallax */
  const par = $$('[data-par]');
  if (!reduce) addEventListener('scroll', () => { const y = scrollY; if (y > innerHeight * 1.2) return; par.forEach((p) => p.style.translate = `0 ${y * p.dataset.par * -3}px`); }, { passive: true });

  /* scrollytelling */
  const imgs = $$('#flowScreen img'), dots = $$('#flowDots i'), steps = $$('.scrolly .step'), texts = $$('#flowText>*');
  const setStep = (i) => { imgs.forEach((im, k) => im.classList.toggle('on', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); [steps, texts].forEach((l) => l.forEach((s, k) => s.classList.toggle('on', k === i))); };
  const here = new Set();
  const sio = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? here.add(+e.target.dataset.i) : here.delete(+e.target.dataset.i))); if (here.size) setStep(Math.max(...here)); }, { rootMargin: matchMedia('(max-width:980px)').matches ? '-60% 0px -39% 0px' : '-50% 0px -49% 0px' });
  steps.forEach((s) => sio.observe(s)); setStep(0);
})();
