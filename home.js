/* Landing page: the hero loop, the grid behind it, and the dock. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Hero loop. idea: the logo in pencil. product: the logo. people: the logo becomes the app, and someone joins. */
(() => {
  const hero = document.querySelector('.hero');
  const $ = (s) => hero.querySelector(s);
  const $$ = (s) => [...hero.querySelectorAll(s)];
  const words = $$('[data-go]');
  const cap = $('.hero__cap p');
  const pause = $('.pause');
  const text = {
    idea: 'The Coffeehouse logo as a sketch',
    product: 'The Coffeehouse logo, finished',
    people: 'The Coffeehouse app in use',
  };

  // The marks live in a group moved by (68, 190) on a 600 x 660 stage
  const pill = (x, y, w, h, r) => `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`;
  const saucer = $('.saucer').getAttribute('d');
  const cup = $('.cup').getAttribute('d');
  const body = pill(82, -180, 300, 640, 46);
  const stage = $('.stage').getBoundingClientRect();
  const join = $('.app__join').getBoundingClientRect();
  const u = 600 / stage.width;
  const jx = (join.left - stage.left) * u;
  const jy = (join.top - stage.top) * u;
  const jw = join.width * u;
  const jh = join.height * u;
  const button = pill(jx - 68, jy - 190, jw, jh, jh / 2 - 0.1);

  // Morph between two outlines by pairing up points on them (in clockwise order), so nothing twists on the way
  const morph = (el, from, to, pairs) => {
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const sample = (d, marks) => {
      probe.setAttribute('d', d);
      const len = probe.getTotalLength();
      const at = marks.map(([x, y]) => {
        let best = 0;
        let near = Infinity;
        for (let l = 0; l < len; l += 1) {
          const p = probe.getPointAtLength(l);
          const q = (p.x - x) ** 2 + (p.y - y) ** 2;
          if (q < near) { near = q; best = l; }
        }
        return best;
      });
      return at.flatMap((a, i) => {
        const gap = (at[(i + 1) % at.length] - a + len) % len;
        return Array.from({ length: 48 }, (_, k) => { const p = probe.getPointAtLength((a + (gap * k) / 48) % len); return [p.x, p.y]; });
      });
    };
    const a = sample(from, pairs.map((p) => p[0]));
    const b = sample(to, pairs.map((p) => p[1]));
    return (t) => {
      const d = t <= 0 ? from : t >= 1 ? to : `M${a.map(([x, y], i) => `${(x + (b[i][0] - x) * t).toFixed(1)},${(y + (b[i][1] - y) * t).toFixed(1)}`).join('L')}Z`;
      el.setAttribute('d', d);
    };
  };
  const toPhone = morph($('.saucer'), saucer, body, [
    [[411, 66], [369, -167]], [[462, 189], [382, 140]], [[258, 314], [232, 460]], [[2, 287], [95, 447]], [[108, 66], [95, -167]],
  ]);
  const bx = jx - 68;
  const by = jy - 190;
  const toButton = morph($('.cup'), cup, button, [
    [[464, 8], [bx + jw, by + jh / 2]], [[258, 137], [bx + jw / 2, by + jh]], [[106, 68], [bx, by + jh / 2]], [[258, 0], [bx + jw / 2, by]],
  ]);
  const phone = { t: 0 };
  const press = { t: 0 };

  const P = 3.5; // product starts
  const U = 7.9; // people starts
  const E = U + 7.4; // the app folds back into the logo
  const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { immediateRender: false } });
  tl.addLabel('idea', 0).addLabel('product', P).addLabel('people', U);

  // idea
  gsap.set('.app__join svg path', { opacity: 0 });
  gsap.set('.app .ui,.app__yay,.app__msg', { opacity: 0 });
  gsap.set('.drops circle', { scale: 0, transformOrigin: '50% 50%' });
  gsap.set('.pencil path', { strokeDasharray: '1 1.1', strokeDashoffset: 1.04 });
  tl.set('.pencil', { opacity: 1 }, 0)
    .fromTo('.guide', { strokeDashoffset: 1.04 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power1.inOut', stagger: 0.14 }, 0.1)
    .fromTo('.line', { strokeDashoffset: 1.04 }, { strokeDashoffset: 0, duration: 0.95, ease: 'power2.inOut', stagger: 0.26 }, 0.45)
    .fromTo('.hatch', { strokeDashoffset: 1.04 }, { strokeDashoffset: 0, duration: 0.7, ease: 'none' }, 2.4);

  // product
  gsap.set('.saucer', { svgOrigin: '260 193' });
  gsap.set('.cup', { svgOrigin: '258 137' });
  gsap.set('.coffee', { svgOrigin: '258 64' });
  gsap.set('.pour', { svgOrigin: '258 -185' });
  gsap.set('.hop', { svgOrigin: '260 260' });
  tl.set('.saucer', { opacity: 1 }, P)
    .fromTo('.saucer', { scale: 0, rotation: -50 }, { scale: 1, rotation: 0, duration: 0.65, ease: 'back.out(1.5)' }, P)
    .to('.pencil', { opacity: 0, duration: 0.6 }, P + 0.2)
    .fromTo('.cup', { opacity: 0 }, { opacity: 1, duration: 0.12 }, P + 0.35)
    .fromTo('.cup', { y: -250, rotation: -16 }, { y: 0, rotation: 0, duration: 0.5, ease: 'power2.in' }, P + 0.35)
    .to('.cup', { scaleY: 0.78, scaleX: 1.12, duration: 0.09, ease: 'power2.out' }, P + 0.85)
    .to('.cup', { scaleY: 1, scaleX: 1, duration: 0.9, ease: 'elastic.out(1.1,.38)' }, P + 0.94)
    .to('.saucer', { y: 16, scaleY: 0.93, duration: 0.09, ease: 'power2.out' }, P + 0.85)
    .to('.saucer', { y: 0, scaleY: 1, duration: 0.9, ease: 'elastic.out(1,.4)' }, P + 0.94)
    .set('.pour', { opacity: 1 }, P + 1.3)
    .fromTo('.pour', { scaleY: 0 }, { scaleY: 1, duration: 0.24, ease: 'power2.in' }, P + 1.3)
    .to('.pour', { attr: { y: 60, height: 6 }, duration: 0.24, ease: 'power2.in' }, P + 2.05)
    .set('.pour', { opacity: 0 }, P + 2.29)
    .set('.coffee', { opacity: 1 }, P + 1.52)
    .fromTo('.coffee', { scale: 0.04 }, { scale: 1, duration: 0.95, ease: 'back.out(1.25)' }, P + 1.52)
    .set('.drops', { opacity: 1 }, P + 1.55);
  $$('.drops circle').forEach((c, i) => {
    const at = P + 1.55 + i * 0.09;
    const up = 90 + ((i * 53) % 70);
    const dx = [-95, -48, 105, 66, -20, 34][i];
    tl.fromTo(c, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.12 }, at)
      .fromTo(c, { x: 0 }, { x: dx, duration: 0.95, ease: 'none' }, at)
      .fromTo(c, { y: 0 }, { y: -up, duration: 0.42, ease: 'power2.out' }, at)
      .to(c, { y: 6, duration: 0.53, ease: 'power2.in' }, at + 0.42)
      .to(c, { scale: 0, duration: 0.12 }, at + 0.87);
  });
  // the finished logo gives one small hop before it moves on
  tl.to('.hop', { rotation: -5, y: -14, duration: 0.22, ease: 'power2.out' }, P + 3)
    .to('.hop', { rotation: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.4)' }, P + 3.22);

  // people
  const card = { x: 232 - 258, y: -20 - 64 };
  tl.to(phone, { t: 1, duration: 0.9, ease: 'power3.inOut' }, U)
    .to(press, { t: 1, duration: 0.9, ease: 'power3.inOut' }, U)
    .to('.cup', { fill: '#f4523f', duration: 0.9 }, U)
    .to('.coffee', { x: card.x, y: card.y, scale: 0.9, duration: 0.9, ease: 'power3.inOut' }, U)
    .to('.coffee', { opacity: 0, duration: 0.35 }, U + 0.7)
    .to('.glass', { opacity: 1, duration: 0.2 }, U + 0.64)
    .set('.app', { visibility: 'visible' }, U + 0.6)
    .fromTo('.app .ui', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: 0.07 }, U + 0.76)
    .set('.app__join span', { opacity: 1 }, 0)
    .to('.cup', { opacity: 0, duration: 0.2 }, U + 1.2)
    // a tap on Join
    .fromTo('.touch', { x: jx + jw * 0.86, y: jy + jh + 130, scale: 1, opacity: 0 }, { x: jx + jw * 0.62, y: jy + jh * 0.6, opacity: 1, duration: 0.7, ease: 'power2.inOut' }, U + 1.8)
    .to('.touch', { scale: 0.72, duration: 0.12, transformOrigin: '50% 50%' }, U + 2.6)
    .to('.app__join', { scale: 0.95, duration: 0.12 }, U + 2.6)
    .to('.app__join', { scale: 1, duration: 0.5, ease: 'back.out(3)' }, U + 2.74)
    .to('.touch', { scale: 1.5, opacity: 0, duration: 0.35 }, U + 2.74)
    .to('.app__join span', { opacity: 0, duration: 0.15 }, U + 2.74)
    .fromTo('.app__join svg path', { strokeDasharray: '1 1.1', strokeDashoffset: 1.05, opacity: 0 }, { opacity: 1, strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' }, U + 2.88)
    // and the Coffeehouse has one more member
    .fromTo('.app__new', { '--open': 0, scale: 0 }, { '--open': 1, scale: 1, duration: 0.5, ease: 'back.out(2.4)' }, U + 3.15)
    .set('.app__count', { textContent: '241' }, 0)
    .set('.app__count', { textContent: '242' }, U + 3.3)
    .fromTo('.app__yay', { opacity: 0, y: 26, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'back.out(1.7)' }, U + 3.6)
    .fromTo('.app__msg', { opacity: 0, y: 22, scale: 0.9, transformOrigin: '100% 100%' }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }, U + 4.7);

  // back to a blank page
  tl.to('.app', { opacity: 0, duration: 0.35 }, E)
    .to('.glass', { opacity: 0, duration: 0.35 }, E + 0.1)
    .to(phone, { t: 0, duration: 0.75, ease: 'power3.inOut' }, E + 0.2)
    .to('.saucer', { opacity: 0, duration: 0.3 }, E + 0.6)
    .to({}, { duration: 0.1 }, E + 1.1);

  let step = 'idea';
  const drawn = {};
  const show = () => {
    if (drawn.phone !== phone.t) { drawn.phone = phone.t; toPhone(phone.t); }
    if (drawn.press !== press.t) { drawn.press = press.t; toButton(press.t); }
    const t = tl.time();
    const now = t < P || t >= E + 0.6 ? 'idea' : t < U ? 'product' : 'people';
    if (now === step) return;
    step = now;
    hero.dataset.step = now;
    words.forEach((w) => w.setAttribute('aria-pressed', w.dataset.go === now));
    cap.textContent = text[now];
  };
  tl.eventCallback('onUpdate', show);

  // Running only while it can be seen; the visitor's own pause always wins
  let held = false;
  let seen = true;
  const run = () => tl.paused(held || !seen || document.hidden);
  const end = { idea: P - 0.05, product: U - 0.05, people: E - 0.05 };
  words.forEach((w) => w.addEventListener('click', () => {
    if (still || held) tl.time(end[w.dataset.go]);
    else tl.time(w.dataset.go === 'idea' ? 0 : tl.labels[w.dataset.go]);
    show();
  }));

  if (still) {
    pause.hidden = true;
    tl.time(end.people);
    show();
    return;
  }
  pause.addEventListener('click', () => {
    held = !held;
    pause.classList.toggle('is-paused', held);
    pause.setAttribute('aria-label', held ? 'Play the animation' : 'Pause the animation');
    run();
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe($('.stage'));
  document.addEventListener('visibilitychange', run);
  run();
})();

/* Grid: thin lines that lean away from the cursor, fading out at the edges (the fade is a CSS mask). */
(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('.grid');
  const ctx = canvas.getContext('2d');
  const CELL = 62;
  const REACH = 230;
  let w = 0;
  let h = 0;
  let frame = 0;
  const at = { x: 0, y: 0, pull: 0 };
  const to = { x: 0, y: 0, pull: 0 };
  const dice = (a, b) => Math.abs(Math.sin(a * 127.1 + b * 311.7) * 43758.5453) % 1;

  const bend = (x, y) => {
    const sx = x - ((at.x - w / 2) / w) * 22 * at.pull;
    const sy = y - ((at.y - h / 2) / h) * 22 * at.pull;
    const dx = sx - at.x;
    const dy = sy - at.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > REACH) return [sx, sy];
    const f = ((1 - d / REACH) ** 2) * (d / REACH) * 95 * at.pull;
    return [sx + (dx / d) * f, sy + (dy / d) * f];
  };
  const line = (x0, y0, x1, y1) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 16);
    for (let i = 0; i <= n; i += 1) {
      const p = bend(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
      if (i) ctx.lineTo(...p); else ctx.moveTo(...p);
    }
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const cols = Math.ceil(w / 2 / CELL) + 1;
    const rows = Math.ceil(h / CELL) + 1;
    ctx.beginPath();
    for (let c = -cols; c <= cols; c += 1) {
      const x = w / 2 + c * CELL;
      line(x, -30, x, h + 30);
      // some columns and rows are doubled for part of their length
      if (dice(c, 3) > 0.55) { const y = Math.floor(dice(c, 5) * rows * 0.6) * CELL; line(x + CELL / 2, y, x + CELL / 2, y + CELL * 5); }
    }
    for (let r = -1; r <= rows; r += 1) {
      const y = r * CELL;
      line(-30, y, w + 30, y);
      if (dice(r, 9) > 0.5) { const x = w / 2 + Math.floor((dice(r, 11) - 0.5) * cols * 1.4) * CELL; line(x, y + CELL / 2, x + CELL * 6, y + CELL / 2); }
    }
    ctx.strokeStyle = 'rgba(193, 30, 55, .2)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(193, 30, 55, .5)';
    for (let c = -cols; c <= cols; c += 1) {
      for (let r = 0; r <= rows; r += 1) {
        if (dice(c, r) < 0.93) continue;
        const [x, y] = bend(w / 2 + c * CELL, r * CELL);
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, 7);
        ctx.fill();
      }
    }
  };
  const tick = () => {
    frame = 0;
    let moving = false;
    for (const k of ['x', 'y', 'pull']) {
      const d = to[k] - at[k];
      at[k] += d * 0.09;
      if (Math.abs(d) > (k === 'pull' ? 0.004 : 0.3)) moving = true;
    }
    draw();
    if (moving) frame = requestAnimationFrame(tick);
  };
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };
  new ResizeObserver(size).observe(canvas);
  if (still || !matchMedia('(hover: hover)').matches) return;
  const move = (e) => {
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const inside = y > 0 && y < box.height && !e.target.closest?.('.dock');
    if (at.pull < 0.02 && inside) { at.x = x; at.y = y; }
    if (inside) { to.x = x; to.y = y; }
    to.pull = inside ? 1 : 0;
    if (!frame && (inside || at.pull > 0.01)) frame = requestAnimationFrame(tick);
  };
  addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { to.pull = 0; if (!frame) frame = requestAnimationFrame(tick); });
})();

/* Project names: the one you have scrolled to is selected, like the words in the hero */
(() => {
  const names = [...document.querySelectorAll('.pick')];
  let queued = false;
  const pick = () => {
    queued = false;
    let best = null;
    let near = innerHeight * 0.34;
    names.forEach((n) => {
      const r = n.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - innerHeight * 0.48);
      if (d < near) { near = d; best = n; }
    });
    names.forEach((n) => n.classList.toggle('is-on', n === best));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(pick); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  pick();
})();

/* Dock: marks the section on screen. Its picture is the big one while you scroll, and the cursor takes over on hover. */
(() => {
  const dock = document.querySelector('.dock');
  const list = dock.querySelector('ul');
  const bar = dock.querySelector('.dock__bar');
  const links = [...dock.querySelectorAll('a')];
  const pics = links.map((a) => a.querySelector('i'));
  const names = links.map((a) => a.querySelector('span'));
  const parts = links.map((a) => document.querySelector(a.hash));
  const small = matchMedia('(max-width: 820px)');
  const N = links.length;
  let cell = 0;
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
    const w = scale.map((k) => (wide ? cell + 50 * (k - 1) : cell));
    const total = w.reduce((a, b) => a + b, 0);
    const spot = Math.min(Math.max(now.at + 0.5, 0), N - 0.001);
    const n = Math.floor(spot);
    const before = w.slice(0, n).reduce((a, b) => a + b, 0) + w[n] * (spot - n);
    const middle = (cell * N - total) / 2;
    let x = middle + (spot * cell - before - middle) * now.hand;
    const start = x;
    scale.forEach((k, i) => {
      const shift = wide ? x + w[i] / 2 - (i + 0.5) * cell : 0;
      x += w[i];
      pics[i].style.transform = `translate3d(${shift.toFixed(2)}px,0,0) scale(${k.toFixed(4)})`;
      names[i].style.transform = wide ? `translate3d(${shift.toFixed(2)}px,${(-50 * (k - 1) + 4).toFixed(2)}px,0)` : '';
      links[i].style.setProperty('--x', `${shift.toFixed(2)}px`);
    });
    if (wide) {
      bar.style.left = `${(start - 11).toFixed(2)}px`;
      bar.style.right = `${(cell * N - start - total - 11).toFixed(2)}px`;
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
    const line = innerHeight * 0.45;
    const tops = parts.map((p) => p.getBoundingClientRect().top - line);
    let on = 0;
    tops.forEach((y, i) => { if (y < 0) on = i; });
    // the growth slides over to the next picture just before its section arrives
    const next = tops[on + 1];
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
    cell = links[0].offsetWidth;
    left = (document.documentElement.clientWidth - cell * N) / 2;
    read();
    paint();
  };
  const hold = (e) => {
    if (e.pointerType === 'touch' || small.matches) return;
    over = true;
    to.at = Math.min(Math.max((e.clientX - left) / cell, 0), N) - 0.5;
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
