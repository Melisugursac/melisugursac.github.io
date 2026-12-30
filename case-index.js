/* The index of a case marks the section on screen. The bar for small screens is made from the list beside the page,
   so the links are written once, in the HTML. */
(() => {
  const index = document.querySelector('.index'), page = index.parentElement;
  const bar = document.createElement('nav');
  bar.className = 'ideas__bar'; bar.setAttribute('aria-label', 'On this page');
  bar.innerHTML = `<div class="ideas__box"><button class="ideas__now" type="button" aria-expanded="false" aria-controls="ideas-list"><i></i><span></span><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.75"/><circle cx="12" cy="12" r="10.75" pathLength="1"/></svg></button><div class="ideas__list" id="ideas-list"><button type="button" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>${index.innerHTML}</div></div>`;
  page.append(bar);
  const box = bar.firstElementChild, open = bar.querySelector('.ideas__now'), name = open.querySelector('span'), list = bar.querySelector('.ideas__list');
  const links = [...bar.querySelectorAll('a')], side = [...index.querySelectorAll('a')], parts = links.map((a) => document.querySelector(a.hash));
  const words = [...index.querySelectorAll('a, b')], bands = [...page.querySelectorAll('.stats, .social')]; // the dark sections
  let now = -1, waiting = false;
  const show = (yes, focus) => {
    bar.classList.toggle('open', yes); open.setAttribute('aria-expanded', yes); open.inert = yes; list.inert = !yes;
    box.style.height = yes ? list.offsetHeight + 'px' : '';
    if (focus) (yes ? links[Math.max(now, 0)] : open).focus({ preventScroll: true });
  };
  const read = () => {
    waiting = false;
    const mid = innerHeight / 2, all = page.getBoundingClientRect(), on = all.top < innerHeight * .7 && all.bottom > innerHeight * .6;
    bar.style.setProperty('--p', Math.min(1, Math.max(0, (mid - all.top) / all.height)).toFixed(3));
    bar.classList.toggle('on', on); if (!on && bar.classList.contains('open')) show(false);
    const at = Math.max(0, parts.findLastIndex((p) => p.getBoundingClientRect().top <= mid));
    if (at !== now) { now = at; name.textContent = links[at].textContent; [links, side].forEach((set) => set.forEach((a, n) => n === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }
    /* each word turns light while a dark section is behind it */
    const dark = bands.map((b) => b.getBoundingClientRect());
    words.map((w) => { const r = w.getBoundingClientRect(), y = r.top + r.height / 2; return dark.some((d) => d.top <= y && d.bottom > y); }).forEach((is, n) => words[n].classList.toggle('dark', is));
  };
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(read); } };
  open.addEventListener('click', () => show(true, true));
  list.querySelector('button').addEventListener('click', () => show(false, true));
  links.forEach((a) => a.addEventListener('click', () => show(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) show(false, true); });
  addEventListener('pointerdown', (e) => { if (bar.classList.contains('open') && !box.contains(e.target)) show(false); });
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); show(false); read();
})();
