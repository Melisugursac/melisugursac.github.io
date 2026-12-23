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
    hand.look.x += (aim.x - hand.look.x) * Math.min(1, pass * (hold ? 12 : 3));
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

  // The hand turns towards the pointer
  let aim = { x: hand.rest, y: 0 };
  let hold = null;
  if (pointer) {
    addEventListener('pointermove', (e) => { if (seen) aim = hand.towards(e.clientX, e.clientY); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { aim = { x: hand.rest, y: 0 }; });
  } else { // with a finger: drag it round sideways; up and down still scrolls the page
    const stage = $('.stage');
    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || !e.isPrimary) return;
      hold = { id: e.pointerId, x: e.clientX, from: hand.grab(clock) };
      aim = { x: hold.from, y: 0 };
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', (e) => {
      if (hold?.id !== e.pointerId) return;
      aim.x = hand.pull(hold.from, (e.clientX - hold.x) / stage.clientWidth);
      if (!frame) { hand.look.x = aim.x; show(); }
    });
    const drop = () => { hold = null; };
    stage.addEventListener('pointerup', drop);
    stage.addEventListener('pointercancel', drop);
  }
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

/* Scroll to explore: goes away with the scroll, letter by letter, over about a third of a screen, and comes back
   the same way. On a phone it starts below the screen, so there it only begins once it is well in view. */
(() => {
  const cue = document.querySelector('.cue');
  const text = cue.querySelector('.cue__text');
  const line = cue.querySelector('.cue__line');
  const letters = [...text.textContent].map((letter) => {
    const b = document.createElement('b');
    b.textContent = letter;
    return b;
  });
  text.replaceChildren(...letters);
  let shown = -1;
  const check = () => {
    const end = text.getBoundingClientRect().bottom + scrollY;
    const start = end > innerHeight ? end - innerHeight * 0.75 : 24;
    const gone = Math.min(1, Math.max(0, (scrollY - start) / (innerHeight * 0.35)));
    if (gone === shown) return;
    shown = gone;
    cue.classList.toggle('is-gone', gone === 1);
    if (still) { cue.style.opacity = 1 - gone; return; }
    // each letter takes four tenths of the way, the last one ends with the line
    letters.forEach((b, i) => {
      const k = Math.min(1, Math.max(0, (gone - (i / (letters.length - 1)) * 0.6) / 0.4));
      b.style.opacity = 1 - k;
      b.style.transform = k ? `translateY(${-0.9 * k}em)` : '';
      b.style.filter = k ? `blur(${6 * k}px)` : '';
    });
    line.style.transform = gone ? `scaleY(${1 - gone})` : '';
  };
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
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
