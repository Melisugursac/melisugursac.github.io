/* Projects as full-screen pictures.
   Landing: each picture starts as a frame in the grid and opens to the full screen as you scroll,
   its title splitting apart around it; at full size a line and an Open button appear.
   Case pages: the same picture is the full-screen cover, and its details card rises on load.
   Reduced motion: everything is shown still and open. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Landing stages ---------- */
  const stages = [...document.querySelectorAll('.pj')];
  if (stages.length && !reduce) {
    const from = stages.map((s) => (s.dataset.from || '24 30 24 30').split(' ').map(Number));
    const draw = () => {
      const vh = innerHeight;
      stages.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = clamp(-r.top / (r.height - vh), 0, 1);
        const e = 1 - Math.pow(1 - clamp(p / 0.62, 0, 1), 3);
        const stick = s.firstElementChild, frame = stick.querySelector('.pj__frame');
        ['--t', '--r', '--b', '--l'].forEach((k, j) => frame.style.setProperty(k, (from[i][j] * (1 - e)).toFixed(2) + '%'));
        frame.style.setProperty('--py', (-6 * p).toFixed(2) + '%');
        frame.style.setProperty('--sc', (1.12 - 0.06 * e).toFixed(3));
        const [ft, fr2, fb, fl] = from[i].map((v) => v * (1 - e));
        stick.style.setProperty('--cx', ((fl + 100 - fr2) / 2).toFixed(2) + '%');
        stick.style.setProperty('--cy', ((ft + 100 - fb) / 2).toFixed(2) + '%');
        stick.style.setProperty('--ts', (1 + e * 0.9).toFixed(3));
        stick.style.setProperty('--co', clamp((p - 0.62) / 0.16, 0, 1).toFixed(3));
      });
    };
    let queued = false;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } }, { passive: true });
    addEventListener('resize', draw);
    draw();
  }

  /* ---------- Red "Open" cursor over pictures ---------- */
  const frames = [...document.querySelectorAll('.pj__frame')];
  if (frames.length && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const dot = document.createElement('div');
    dot.className = 'opendot'; dot.setAttribute('aria-hidden', 'true'); dot.textContent = 'Open';
    document.body.append(dot);
    let mx = 0, my = 0, dx = 0, dy = 0;
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    frames.forEach((f) => {
      f.addEventListener('pointerenter', () => { dx = mx; dy = my; dot.classList.add('is-on'); });
      f.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
    });
    const loop = () => {
      dx += (mx - dx) * (reduce ? 1 : 0.25); dy += (my - dy) * (reduce ? 1 : 0.25);
      dot.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- Case cover: picture settles, card rises ---------- */
  const cover = document.querySelector('.cover');
  if (cover && !reduce && cover.animate) {
    const pic = cover.querySelector('.cover__img > *');
    const card = document.querySelector('.cover__info');
    const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';
    if (pic) pic.animate([{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 1600, easing: ease });
    if (card) card.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 250, easing: ease, fill: 'backwards' });
  }
})();
