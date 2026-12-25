/* Dock: marks the section on screen. Its picture is the big one while you scroll, and the cursor takes over on hover. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dock = document.querySelector('.dock');
  const list = dock.querySelector('ul');
  const bar = dock.querySelector('.dock__bar');
  const links = [...dock.querySelectorAll('a')];
  const pics = links.map((a) => a.querySelector('i'));
  const names = links.map((a) => a.querySelector('span'));
  // on the landing page the links are its sections, except the CV, which is a file, and Boh, which is its own page; on a case page they lead
  // back there and Work stays marked
  const parts = links.map((a) => (a.getAttribute('href')[0] === '#' ? document.querySelector(a.hash) : null));
  const fixed = parts.every((p) => !p) ? links.findIndex((a) => a.hasAttribute('aria-current')) : -1;
  const small = matchMedia('(max-width: 820px)');
  const N = links.length;
  let cells = []; // each link's width, its picture's width and where it starts
  let sizes = [];
  let starts = [];
  let full = 0;
  let left = 0;
  const now = { at: 0, size: 0, hand: 0 }; // where the growth sits (in pictures), how much, and whether the cursor holds it
  const to = { at: 0, size: 0, hand: 0 };
  let place = 0;
  let frame = 0;
  let last = 0;
  let rest = 0;
  let over = false;

  const paint = () => {
    const wide = !small.matches;
    const scale = links.map((_, i) => {
      const far = (now.at - i) / 1.1;
      return 1 + now.size * Math.exp(-far * far);
    });
    // grown pictures push their neighbours aside; the point under the cursor stays under the cursor
    const w = scale.map((k, i) => (wide ? cells[i] + sizes[i] * (k - 1) : cells[i]));
    const total = w.reduce((a, b) => a + b, 0);
    const spot = Math.min(Math.max(now.at + 0.5, 0), N - 0.001);
    const n = Math.floor(spot);
    const before = w.slice(0, n).reduce((a, b) => a + b, 0) + w[n] * (spot - n);
    const middle = (full - total) / 2;
    let x = middle + (starts[n] + cells[n] * (spot - n) - before - middle) * now.hand;
    const start = x;
    scale.forEach((k, i) => {
      const shift = wide ? x + w[i] / 2 - starts[i] - cells[i] / 2 : 0;
      x += w[i];
      pics[i].style.transform = `translate3d(${shift.toFixed(2)}px,0,0) scale(${k.toFixed(4)})`;
      names[i].style.transform = wide ? `translate3d(${shift.toFixed(2)}px,${(50 * (k - 1) - 4).toFixed(2)}px,0)` : '';
      links[i].style.setProperty('--x', `${shift.toFixed(2)}px`);
    });
    if (wide) {
      bar.style.left = `${(start - 11).toFixed(2)}px`;
      bar.style.right = `${(full - start - total - 11).toFixed(2)}px`;
    } else {
      bar.style.left = '';
      bar.style.right = '';
    }
  };
  const tick = (t) => {
    const dt = Math.min(t - last, 40);
    last = t;
    let busy = false;
    const speed = { at: over ? 45 : 110, size: 85, hand: 85 };
    for (const k of ['at', 'size', 'hand']) {
      const d = to[k] - now[k];
      if (Math.abs(d) > 0.001) { now[k] += still ? d : d * (1 - Math.exp(-dt / speed[k])); busy = true; } else now[k] = to[k];
    }
    paint();
    frame = busy ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

  const read = () => {
    if (fixed > -1) { place = fixed; return; }
    const line = innerHeight * 0.45;
    const tops = parts.map((p) => (p ? p.getBoundingClientRect().top - line : Infinity));
    let on = 0;
    tops.forEach((y, i) => { if (y < 0) on = i; });
    // the growth slides over to the next picture just before its section arrives
    const next = tops.slice(on + 1).find((y) => y < Infinity);
    const f = next === undefined ? 0 : Math.max(0, 1 - next / (innerHeight * 0.3));
    place = on + f * f * (3 - 2 * f) * 0.5;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) { on = N - 1; place = on; }
    links.forEach((a, i) => (i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  const follow = (moving) => {
    if (over) return;
    to.at = place;
    to.hand = 0;
    to.size = (small.matches ? 0.36 : 0.85) * (moving ? 1 : 0.5);
    if (scrollY < 40 && !moving) to.size = 0;
    wake();
  };
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      read();
      follow(true);
      clearTimeout(rest);
      rest = setTimeout(() => follow(false), 500);
    });
  }, { passive: true });

  const measure = () => {
    cells = links.map((a) => a.offsetWidth);
    sizes = pics.map((p) => p.offsetWidth);
    full = cells.reduce((a, b) => a + b, 0);
    starts = cells.map((_, i) => cells.slice(0, i).reduce((a, b) => a + b, 0));
    left = (document.documentElement.clientWidth - full) / 2;
    read();
    paint();
  };
  const hold = (e) => {
    if (e.pointerType === 'touch' || small.matches) return;
    over = true;
    const x = Math.min(Math.max(e.clientX - left, 0), full);
    const i = starts.findLastIndex((s) => s <= x);
    to.at = i + (x - starts[i]) / cells[i] - 0.5;
    to.size = 1.1;
    to.hand = 1;
    wake();
  };
  list.addEventListener('pointerenter', hold);
  list.addEventListener('pointermove', hold, { passive: true });
  list.addEventListener('pointerleave', () => { over = false; follow(false); });
  addEventListener('resize', measure);
  measure();
  follow(false);
})();
