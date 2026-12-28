/* Useless: the small demos of the app's interactions */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* swap */
  const swapBtn = $('#swapBtn'), stepper = $('#stepper'), sReplay = $('#swapReplay'), parts = $$('div', stepper), tx = $('.t', swapBtn);
  let timers = [];
  const reset = () => { timers.forEach(clearTimeout); timers = []; swapBtn.disabled = false; swapBtn.classList.remove('busy'); tx.textContent = 'Offer a swap'; swapBtn.className = 'btn swap-btn'; stepper.classList.remove('show'); parts.forEach((p) => p.className = ''); sReplay.hidden = true; };
  const at = (ms, fn) => timers.push(setTimeout(fn, reduce ? 0 : ms));
  swapBtn.addEventListener('click', () => { if (swapBtn.disabled) return; swapBtn.disabled = true; swapBtn.classList.add('busy'); tx.textContent = 'Sending…';
    at(900, () => { swapBtn.classList.remove('busy'); tx.textContent = 'Continue swap'; swapBtn.className = 'btn sec swap-btn'; stepper.classList.add('show'); parts[0].className = 'done'; parts[1].className = 'now'; });
    at(2300, () => { parts[1].className = 'done'; parts[2].className = 'now'; tx.textContent = 'Mark as swapped'; swapBtn.className = 'btn swap-btn'; });
    at(3600, () => { parts[2].className = 'done'; tx.textContent = 'Swapped ✓'; swapBtn.className = 'btn sec swap-btn'; sReplay.hidden = false; }); });
  sReplay.addEventListener('click', reset);

  /* heart */
  const heart = $('#heart'), likes = $('#likes');
  for (let i = 0; i < 8; i++) { const p = document.createElement('i'); p.className = 'p'; const a = i / 8 * Math.PI * 2; p.style.setProperty('--x', Math.cos(a) * 30 + 'px'); p.style.setProperty('--y', Math.sin(a) * 30 + 'px'); heart.appendChild(p); }
  heart.addEventListener('click', () => { const on = heart.getAttribute('aria-pressed') !== 'true'; heart.setAttribute('aria-pressed', on); heart.setAttribute('aria-label', on ? 'Remove from saved' : 'Save item');
    likes.textContent = on ? 55 : 54; heart.classList.remove('burst'); if (on) { void heart.offsetWidth; heart.classList.add('burst'); } });

  /* nav */
  const nav = $('#navdemo'), ind = $('#navInd'), tabs = $$('button[data-k]', nav);
  const moveInd = (b) => { const r = b.querySelector('.ic').getBoundingClientRect(), n = nav.getBoundingClientRect(); ind.style.transform = `translateX(${r.left - n.left}px)`; };
  tabs.forEach((b) => b.addEventListener('click', () => { tabs.forEach((x) => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'page'); moveInd(b); }));
  requestAnimationFrame(() => moveInd(tabs[0])); addEventListener('resize', () => moveInd($('[aria-current="page"]', nav)));
})();
