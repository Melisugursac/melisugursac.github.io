/* Landing page: the hero loop, the project screens and names. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Hero loop. idea: the logo in pencil. product: the finished logo as the app icon. people: a phone appears and someone joins. */
(() => {
  const hero = document.querySelector('.hero');
  const $ = (s) => hero.querySelector(s);
  const $$ = (s) => [...hero.querySelectorAll(s)];
  const words = $$('[data-go]');
  const pause = $('.pause');

  const P = 1.4; // product starts
  const U = 3.3; // people starts
  const E = U + 4.6; // the phone goes back into thin air
  const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { immediateRender: false } });
  tl.addLabel('idea', 0).addLabel('product', P).addLabel('people', U);

  // idea: the pencil draws
  gsap.set('.pencil path', { strokeDasharray: '1 1.1', strokeDashoffset: 1.04 });
  gsap.set('.mark', { svgOrigin: '300 340' });
  tl.set('.pencil', { opacity: 1 }, 0)
    .fromTo('.guide', { strokeDashoffset: 1.04 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power1.inOut', stagger: 0.07 }, 0)
    .fromTo('.line', { strokeDashoffset: 1.04 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut', stagger: 0.11 }, 0.15)
    .fromTo('.hatch', { strokeDashoffset: 1.04 }, { strokeDashoffset: 0, duration: 0.45, ease: 'none' }, 0.95);

  // product: one stroke goes round the sketch and leaves the finished logo, then the icon closes around it
  const paint = { go: 0, tail: 0, flick: 0 };
  const strokes = $$('.stroke'); // bowl, lid, tail, flick
  const BOWL = 0.47; // the bowl's share of the stroke, the lid is the rest
  const stroke = () => {
    [paint.go / BOWL, (paint.go - BOWL) / (1 - BOWL), paint.tail, paint.flick].forEach((v, i) => {
      const x = Math.min(1, Math.max(0, v));
      strokes[i].style.opacity = x > 0 ? 1 : 0;
      strokes[i].style.strokeDasharray = `${x} 2`;
    });
  };
  tl.fromTo(paint, { go: 0 }, { go: 1, duration: 0.85, ease: 'power4.inOut' }, P)
    .fromTo(paint, { tail: 0 }, { tail: 1, duration: 0.3, ease: 'power4.out' }, P + 0.34)
    .fromTo(paint, { flick: 0 }, { flick: 1, duration: 0.3, ease: 'power4.out' }, P + 0.62)
    .set('.painted', { opacity: 1 }, P + 0.92)
    .to('.pencil', { opacity: 0, duration: 0.35, ease: 'none' }, P + 0.5)
    .fromTo('.mark', { scale: 1 }, { scale: 0.74, duration: 0.55, ease: 'power3.inOut' }, P + 0.85)
    .fromTo('.icon__tile', { opacity: 0, scale: 1.18 }, { opacity: 1, scale: 1, duration: 0.55, ease: 'power3.inOut' }, P + 0.85);

  // people: the icon steps aside and the phone comes into focus behind it
  tl.fromTo('.icon', { xPercent: 0, yPercent: 0, scale: 1 }, { xPercent: -33, yPercent: 25, scale: 0.27, duration: 0.7, ease: 'power3.inOut' }, U)
    .set('.air', { visibility: 'visible' }, U + 0.15)
    .fromTo('.air', { '--air': '0%' }, { '--air': '150%', duration: 0.95, ease: 'power2.out' }, U + 0.15)
    .fromTo('.device', { filter: 'blur(18px)', scale: 1.06 }, { filter: 'blur(0px)', scale: 1, duration: 0.8, ease: 'power2.out' }, U + 0.15)
    .set('.device', { filter: 'none' }, U + 0.96)
    // a tap on Join
    .fromTo('.app__touch', { x: 60, y: 90, scale: 1, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, U + 1.15)
    .to('.app__touch', { scale: 0.72, duration: 0.1 }, U + 1.68)
    .to('.app__join', { scale: 0.95, duration: 0.1 }, U + 1.68)
    .to('.app__join', { scale: 1, duration: 0.35, ease: 'back.out(3)' }, U + 1.8)
    .to('.app__touch', { scale: 1.5, opacity: 0, duration: 0.3 }, U + 1.8)
    // the page is now a member's: Trade, one more face, the composer unlocked, a first post
    .fromTo('.app__join>:first-child', { opacity: 1 }, { opacity: 0, duration: 0.15 }, U + 1.8)
    .fromTo('.app__join>:last-child', { opacity: 0 }, { opacity: 1, duration: 0.2 }, U + 1.92)
    .fromTo('.app__new', { '--open': 0, scale: 0 }, { '--open': 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, U + 1.95)
    .set('.app__count', { textContent: '241' }, 0)
    .set('.app__count', { textContent: '242' }, U + 2.05)
    .fromTo('.app__field>:first-child', { opacity: 1 }, { opacity: 0, duration: 0.15 }, U + 2)
    .fromTo('.app__field>:last-child', { opacity: 0 }, { opacity: 1, duration: 0.2 }, U + 2.12)
    .fromTo('.app__first', { height: 0, paddingTop: 0, paddingBottom: 0, marginBottom: 0, opacity: 0 }, { height: 'auto', paddingTop: () => gsap.getProperty('.app__post:last-child', 'paddingTop'), paddingBottom: () => gsap.getProperty('.app__post:last-child', 'paddingBottom'), marginBottom: () => gsap.getProperty('.app__post:last-child', 'marginBottom'), opacity: 1, duration: 0.5, ease: 'power3.out' }, U + 2.4);
  gsap.set('.app__join>:last-child,.app__field>:last-child,.app__first', { opacity: 0 });
  gsap.set('.app__first', { height: 0, paddingTop: 0, paddingBottom: 0, marginBottom: 0, overflow: 'hidden' });

  // back into thin air, and the pencil starts again on an empty page
  tl.to('.air', { '--air': '0%', duration: 0.5, ease: 'power2.in' }, E)
    .fromTo('.device', { filter: 'blur(0px)' }, { filter: 'blur(18px)', scale: 1.05, duration: 0.5, ease: 'power2.in' }, E)
    .to('.icon', { opacity: 0, scale: 0.22, duration: 0.35, ease: 'power2.in' }, E + 0.1)
    .set('.air', { visibility: 'hidden' }, E + 0.5)
    .to({}, { duration: 0.05 }, E + 0.5);

  let step = 'idea';
  const show = () => {
    stroke();
    const t = tl.time();
    const now = t < P || t >= E + 0.45 ? 'idea' : t < U ? 'product' : 'people';
    if (now === step) return;
    step = now;
    hero.dataset.step = now;
    words.forEach((w) => w.setAttribute('aria-pressed', w.dataset.go === now));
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
