/* Landing page: the hero, the project screens and names. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Hero. idea: a hand in ink lines. product: cement, moss and flowers grow over it. people: it moves. (hand.js) */
(async () => {
  const hero = document.querySelector('.hero');
  const $ = (s) => hero.querySelector(s);
  const words = [...hero.querySelectorAll('[data-go]')];
  const pause = $('.pause');
  const canvas = $('.stage__canvas');

  let t = 0;
  let clock = 0; // keeps going when a word sets t back, for the slow sway
  let step = 'idea';
  let held = still;
  let seen = true;
  let frame = 0;
  let last = 0;
  let slow = 0;

  // no WebGL on this device, or a file did not arrive: the finished sculpture, as a picture
  function picture() {
    canvas.remove();
    $('.stage__still').hidden = false;
    pause.hidden = true;
    held = true;
    run();
  }

  const pointer = matchMedia('(hover:hover)').matches;
  let hand;
  let TIMES;
  try {
    const file = await import('./hand.js?v=7');
    TIMES = file.TIMES;
    hand = file.createHand(canvas, { led: pointer });
    hand.loading.then(() => show(), picture);
  } catch {
    picture();
    return;
  }

  const show = () => {
    hand.draw(t, clock);
    const now = t < TIMES.product ? 'idea' : t < TIMES.people ? 'product' : 'people';
    if (now === step) return;
    step = now;
    hero.dataset.step = now;
    words.forEach((w) => w.setAttribute('aria-pressed', w.dataset.go === now));
  };

  // Running only while it can be seen; the visitor's own pause always wins
  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    const dt = last ? (now - last) / 1000 : 0;
    last = now;
    slow = dt > 0.037 ? slow + 1 : Math.max(0, slow - 2);
    // only below about 27 frames a second: phones saving battery run at a steady 30, and there it stays sharp
    if (slow > 24) { hand.ease(); slow = 0; }
    const pass = Math.min(dt, 0.05);
    t += pass; // it grows once, then stays and keeps moving
    if (!hand.state.ready) t = Math.min(t, hand.state.drawn ? TIMES.product - 0.05 : 0); // the drawing waits for the pictures
    clock += pass;
    hand.look.x += (aim.x - hand.look.x) * Math.min(1, pass * (hold ? 14 : 3));
    hand.look.y += (aim.y - hand.look.y) * Math.min(1, pass * 3);
    show();
  };
  function run() {
    const on = !(held || !seen || document.hidden);
    if (on && !frame) { last = 0; frame = requestAnimationFrame(tick); }
    if (!on && frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  words.forEach((w) => w.addEventListener('click', () => {
    t = held ? TIMES.still[w.dataset.go] : TIMES[w.dataset.go];
    show();
  }));

  // The hand turns towards the cursor, and it can be dragged round sideways with the mouse or a finger
  // (up and down still scrolls the page). After a drag it stays where it was left, and that difference to
  // the cursor melts away as the cursor travels on, so it never jumps back.
  let aim = { x: hand.rest, y: 0 };
  let hold = null;
  let kept = { x: 0, y: 0 };
  let was = null;
  const stage = $('.stage');
  const follow = (e) => {
    const go = hand.towards(e.clientX, e.clientY);
    const less = was ? Math.exp(-Math.hypot(e.clientX - was.x, e.clientY - was.y) / 500) : 1;
    was = { x: e.clientX, y: e.clientY };
    kept = { x: kept.x * less, y: kept.y * less };
    aim = { x: go.x + kept.x, y: go.y + kept.y };
  };
  if (pointer) {
    addEventListener('pointermove', (e) => { if (seen && !hold && e.pointerType !== 'touch') follow(e); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => {
      if (hold) return;
      kept = { x: 0, y: 0 };
      was = null;
      aim = { x: hand.rest, y: 0 };
    });
  }
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || !e.isPrimary || e.button) return;
    hold = { id: e.pointerId, x: e.clientX, from: hand.grab(clock) };
    aim = { x: hold.from, y: hand.look.y };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('is-turning');
  });
  stage.addEventListener('pointermove', (e) => {
    if (hold?.id !== e.pointerId) return;
    aim.x = hand.pull(hold.from, (e.clientX - hold.x) / stage.clientWidth);
    // at either end the grip moves along, so turning back answers at once
    if (aim.x !== hand.pull(aim.x, 0.001) && aim.x !== hand.pull(aim.x, -0.001)) return paused();
    hold.from = aim.x;
    hold.x = e.clientX;
    paused();
  });
  function paused() { if (!frame) { hand.look.x = aim.x; show(); } }
  const drop = (e) => {
    if (hold?.id !== e.pointerId) return;
    hold = null;
    stage.classList.remove('is-turning');
    if (!pointer || e.pointerType === 'touch') return;
    const go = hand.towards(e.clientX, e.clientY);
    kept = { x: aim.x - go.x, y: aim.y - go.y };
    was = { x: e.clientX, y: e.clientY };
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => stage.addEventListener(n, drop));
  new ResizeObserver(() => { hand.resize(); show(); }).observe(canvas);

  if (still) {
    pause.hidden = true;
    t = TIMES.still.product;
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

/* Scroll to explore: gone with the first scroll, back at the top of the page. On a phone it starts below the
   screen, so there it goes once it has been in view. */
(() => {
  const cue = document.querySelector('.cue');
  const text = cue.querySelector('.cue__text');
  text.replaceChildren(...[...text.textContent].map((letter, i) => {
    const b = document.createElement('b');
    b.textContent = letter;
    b.style.setProperty('--i', i);
    return b;
  }));
  const check = () => {
    const end = text.getBoundingClientRect().bottom + scrollY;
    const limit = end > innerHeight ? end - innerHeight * 0.6 : 24;
    // two limits, so it can't flicker around one of them
    if (scrollY > limit) cue.classList.add('is-gone');
    else if (scrollY < limit - 16) cue.classList.remove('is-gone');
  };
  addEventListener('scroll', check, { passive: true });
  check();
})();

/* Coming from the end of a case: the home page opens on that project, and the icon flies into its picture */
(() => {
  const page = document.documentElement.classList;
  if (!page.contains('from-case')) return;
  const name = [...page].find((c) => c.startsWith('from-') && c !== 'from-case').slice(5);
  const work = document.querySelector(`[data-project="${name}"]`);
  if (!work) { page.remove('is-landing', 'is-held'); page.add('is-home'); return; }
  const place = () => {
    const r = work.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top - Math.max(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 24, (innerHeight - r.height) / 2), behavior: 'instant' });
  };
  place();
  // The scroll that ended the case can still be running, above all on a trackpad. The page stays on the
  // project, also while fonts and pictures arrive, until that scroll has stopped.
  const start = performance.now();
  let wheel = 0;
  const onWheel = () => { wheel = performance.now(); };
  const keep = new ResizeObserver(place);
  const free = () => {
    const now = performance.now();
    if (now - start < 3000 && (now - start < 1350 || now - wheel < 180)) { setTimeout(free, 60); return; }
    keep.disconnect();
    removeEventListener('wheel', onWheel);
    page.remove('is-held');
    place();
  };
  addEventListener('wheel', onWheel, { passive: true });
  keep.observe(document.body);
  free();
  setTimeout(() => {
    place();
    const to = (work.querySelector('.logo') || work.querySelector('.phones')).getBoundingClientRect();
    const from = parseFloat(getComputedStyle(document.body, '::after').width);
    const x = to.left + to.width / 2 - innerWidth / 2;
    const y = Math.min(innerHeight * 0.9, to.top + to.height / 2) - innerHeight / 2;
    const scale = Math.min(1, Math.min(to.width, to.height) / from);
    const fly = document.body.animate([
      { transform: 'none', opacity: 1 },
      { opacity: 1, offset: 0.7 },
      { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: 0 },
    ], { pseudoElement: '::after', duration: 1000, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
    fly.onfinish = () => page.add('is-home');
    setTimeout(() => page.remove('is-landing'), 250);
  }, 350);
})();

/* Project pictures: the pieces in front rise into place the first time you reach them */
(() => {
  if (still) return;
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.remove('is-shut'); seen.unobserve(e.target); }
  }), { threshold: 0.35 });
  document.querySelectorAll('.set, .phones').forEach((p) => { p.classList.add('is-shut'); seen.observe(p); });
})();

/* Project names, and "hello" at the end: the one you have scrolled to is selected, like the words in the hero */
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
    // the end of the page belongs to the last one, also when it can't reach the middle of the screen
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4) best = names[names.length - 1];
    names.forEach((n) => n.classList.toggle('is-on', n === best));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(pick); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  pick();
})();
