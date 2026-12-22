/* Useless: the small demos of the app's interactions */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* interests */
  const ints = [['Outdoors','t_outdoors',1],['Collecting','t_collect',0],['Fun & games','t_games',0],['Art & culture','t_art',0],['DIY & building','t_build',1],['Fashion','t_fashion',0]];
  const grid = $('#intGrid'), note = $('#intNote');
  ints.forEach(([n, f, on]) => { const b = document.createElement('button'); b.className = 'int'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.innerHTML = `<img src="img/useless/${f}.webp" alt=""><span>${n}</span><i class="tick" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12l5 5L19 7"/></svg></i>`;
    b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      const c = $$('.int[aria-pressed="true"]', grid).length; note.textContent = c ? `${c} selected. Your feed is tuned to these.` : 'Pick at least one interest.'; });
    grid.appendChild(b); });

  /* sheet */
  const sd = $('#sheetDemo'), sb = $('#sheetBtn');
  sb.addEventListener('click', () => { const open = !sd.classList.contains('open'); sd.classList.toggle('open', open); sb.textContent = open ? 'Got it' : 'Show the sheet'; sb.setAttribute('aria-expanded', open); });
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { setTimeout(() => { sd.classList.add('open'); sb.textContent = 'Got it'; sb.setAttribute('aria-expanded', 'true'); }, 700); o.disconnect(); } }), { threshold: .6 }).observe(sd);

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

  /* points */
  const val = $('#ptsVal'), bar = $('#ptsBar'), msg = $('#ptsMsg'), tier = $('#tier'), pBtn = $('#ptsBtn'), pReset = $('#ptsReset'), stage = $('#pointsStage');
  let pts = 4500; const GOLD = 4600, SILVER = 1000;
  const draw = () => { val.textContent = pts.toLocaleString('en-US'); bar.style.width = Math.min(100, (pts - SILVER) / (GOLD - SILVER) * 100) + '%'; };
  const tween = (to) => { const from = pts, t0 = performance.now(), d = reduce ? 1 : 900; const f = (t) => { const k = Math.min(1, (t - t0) / d); pts = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); draw(); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const confetti = () => { if (reduce) return; const cols = ['#00CC99','#FCC33E','#E2695A','#2C3239']; for (let i = 0; i < 26; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.background = cols[i % 4]; c.style.setProperty('--x', (Math.random() * 360 - 180) + 'px'); c.style.setProperty('--y', (Math.random() * -200 - 20) + 'px'); c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); stage.appendChild(c); requestAnimationFrame(() => c.classList.add('go')); setTimeout(() => c.remove(), 1300); } };
  pBtn.addEventListener('click', () => { if (pts >= GOLD) return; tween(GOLD); pBtn.disabled = true;
    setTimeout(() => { tier.textContent = 'Gold Swapper'; tier.classList.add('gold'); $('#lvSilver').classList.remove('cur'); $('#lvGold').classList.add('cur'); msg.textContent = 'Gold unlocked: you can now take Gold items.'; confetti(); pReset.hidden = false; }, reduce ? 0 : 900); });
  pReset.addEventListener('click', () => { pts = 4500; draw(); tier.textContent = 'Silver Swapper'; tier.classList.remove('gold'); $('#lvSilver').classList.add('cur'); $('#lvGold').classList.remove('cur'); msg.textContent = '100 pts to unlock Gold Swapper items'; pBtn.disabled = false; pReset.hidden = true; });
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { draw(); o.disconnect(); } }), { threshold: .5 }).observe(stage);

  /* map: positions are % of the map image, matching real coordinates in Coimbra */
  const SETS = {
    events: { color: '#E2695A', btn: 'Join', pins: [[72.5, 45.8, 'Move-out swap market', 'Praça da República · Mon 24 Sept, 12:00–15:00'], [33.9, 46.8, 'Sunset photo walk', 'Largo da Sé Velha · Wed 26 Sept, 19:30'], [28.0, 78.6, 'Mondego clean-up', 'Parque Verde · Fri 28 Sept, 10:00']] },
    spots: { color: '#2C3239', btn: 'Directions', pins: [[69.5, 41.5, 'Step Up Café', 'Praça da República · open 09:00–23:00'], [45.1, 58.5, 'Campus Hub', 'General Library, Polo I · open 08:00–20:00'], [30.5, 25.6, 'Loja Verde', 'Baixa · open 10:00–19:00']] },
    items: { color: '#00A67E', btn: 'View', pins: [[63.2, 21.4, 'Plant needs a home', 'Tania Blain · 0.8 km'], [69.5, 65.9, 'Two-person tent', 'Jane Andrews · 0.3 km'], [43.6, 32.0, 'Mini shovel for plants', 'Rui Costa · 0.8 km'], [53.4, 73.3, 'Film camera', 'Wade Watts · 1.1 km']] }
  };
  const pinsEl = $('#pins'), card = $('#mapcard'), mapEl = $('#map');
  // map image is cropped with background-position center 42%; convert image % to box % (image 780x1688, box 16:10)
  const place = (x, y) => { const bw = mapEl.clientWidth, bh = mapEl.clientHeight, iw = 2320, ih = 1400, s = Math.max(bw / iw, bh / ih), w = iw * s, h = ih * s, ox = (bw - w) * .5, oy = (bh - h) * .5; return [ox + w * x / 100, oy + h * y / 100]; };
  let cur = 'events', shown = false;
  const render = () => { pinsEl.innerHTML = ''; card.classList.remove('show'); const set = SETS[cur];
    set.pins.forEach(([x, y, t, s], i) => { const [px, py] = place(x, y); if (px < 20 || px > mapEl.clientWidth - 20 || py < 60 || py > mapEl.clientHeight) return; const b = document.createElement('button'); b.className = 'pin'; b.style.left = px + 'px'; b.style.top = py + 'px'; b.setAttribute('aria-label', t);
      b.innerHTML = `<svg viewBox="0 0 34 44"><path d="M17 43s15-13.2 15-25A15 15 0 0 0 2 18c0 11.8 15 25 15 25z" fill="${set.color}"/><circle cx="17" cy="17" r="6" fill="#fff"/></svg>`;
      b.addEventListener('click', () => { $('#mcT').textContent = t; $('#mcS').textContent = s; $('#mcB').textContent = set.btn; card.classList.add('show'); });
      pinsEl.appendChild(b); setTimeout(() => b.classList.add('drop'), reduce ? 0 : 120 * i); });
    setTimeout(() => { const f = pinsEl.querySelector('.pin'); if (f) f.click(); }, reduce ? 0 : 900); };
  $$('#map .tabs button').forEach((b) => b.addEventListener('click', () => { $$('#map .tabs button').forEach((x) => x.setAttribute('aria-pressed', x === b)); cur = b.dataset.set; render(); }));
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting && !shown) { shown = true; render(); o.disconnect(); } }), { threshold: .45 }).observe(mapEl);
  addEventListener('resize', () => { if (shown) render(); });

  /* nav */
  const nav = $('#navdemo'), ind = $('#navInd'), tabs = $$('button[data-k]', nav);
  const moveInd = (b) => { const r = b.querySelector('.ic').getBoundingClientRect(), n = nav.getBoundingClientRect(); ind.style.transform = `translateX(${r.left - n.left}px)`; };
  tabs.forEach((b) => b.addEventListener('click', () => { tabs.forEach((x) => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'page'); moveInd(b); }));
  requestAnimationFrame(() => moveInd(tabs[0])); addEventListener('resize', () => moveInd($('[aria-current="page"]', nav)));
})();
