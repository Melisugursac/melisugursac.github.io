/* Scroll motion for the portfolio: GSAP + ScrollTrigger + SplitText, smooth scroll by Lenis.
   Visitors who ask for reduced motion get the still page: nothing here runs. */
(() => {
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { gsap, ScrollTrigger, SplitText } = window;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  document.documentElement.classList.add('motion');

  /* Smooth scroll, driven by GSAP's clock so ScrollTrigger stays in step */
  const lenis = new Lenis({ autoRaf: false, anchors: { offset: -16 }, lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ease = 'expo.out';

  /* Lines rise out of a mask when they come into view */
  const rise = (el, opts = {}) => {
    if (!el) return;
    el.classList.add('m-split');
    const split = SplitText.create(el, { type: opts.type || 'lines', mask: opts.type || 'lines', linesClass: 'm-line', autoSplit: true,
      onSplit: (self) => gsap.from(self[opts.type || 'lines'], {
        yPercent: 110, duration: 1.1, ease, stagger: opts.stagger ?? 0.08, delay: opts.delay || 0,
        scrollTrigger: opts.now ? undefined : { trigger: el, start: 'top 88%', once: true },
      }) });
    return split;
  };

  const ready = document.fonts ? document.fonts.ready : Promise.resolve();
  ready.then(() => {
    /* ---------- Landing ---------- */
    const stage = $('.steps');
    if (stage) {
      const ws = $$('.w', stage);
      // On load: each line rises from a line below it, one after another
      gsap.fromTo(ws, { yPercent: 70, clipPath: 'inset(0% 0% 100% 0%)' },
        { yPercent: 0, clipPath: 'inset(-20% -5% -20% -5%)', duration: 1.2, ease, stagger: 0.14, delay: 0.05 });
      gsap.from(['.hi', '.hero__lead', '.hero .actions'], { y: 24, opacity: 0, duration: 1, ease, stagger: 0.1, delay: 0.45 });

      // Scrolling away: the lines slide apart, the stickers drift up at their own speeds
      const out = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
      out.to('.step.s1', { x: () => -innerWidth * 0.14, ease: 'none' }, 0)
        .to('.step.s2', { x: () => innerWidth * 0.12, ease: 'none' }, 0)
        .to('.step.s3', { x: () => -innerWidth * 0.08, ease: 'none' }, 0)
        .to('#k1', { '--py': '-180px', rotate: -14, ease: 'none' }, 0)
        .to('#k2', { '--py': '-300px', rotate: 18, ease: 'none' }, 0)
        .to('#k3', { '--py': '-110px', rotate: -6, ease: 'none' }, 0)
        .to(['.hi', '.hero__lead', '.hero .actions'], { y: -60, opacity: 0, ease: 'none' }, 0);
    }

    /* Projects: claims appear in turn and their threads draw across to the projects */
    const map = $('.map');
    if (map) {
      rise($('.map__title'), { type: 'chars', stagger: 0.03 });
      const order = ['people', 'problems', 'works'];
      const shown = new Set();
      const mm = gsap.matchMedia();
      mm.add({ wide: '(min-width: 60.01rem)', narrow: '(max-width: 60rem)' }, (ctx) => {
        const { wide } = ctx.conditions;
        gsap.set(map, { '--p-people': 0, '--p-problems': 0, '--p-works': 0 });
        shown.clear();
        // Pin while the threads draw. If the map is a little taller than the screen, pin it a bit later so only its top padding is off screen.
        const over = map.offsetHeight - innerHeight, pad = parseFloat(getComputedStyle(map).paddingTop);
        const tl = gsap.timeline({ scrollTrigger: wide && over < pad
          ? { trigger: map, start: `top+=${Math.max(0, over)} top`, end: '+=160%', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true }
          : { trigger: map, start: 'top 75%', end: wide ? 'bottom 85%' : 'top 15%', scrub: 0.6 } });
        tl.fromTo('.group__h', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(-30% -5% -30% -5%)', duration: 0.4, stagger: 0.2 }, 0);
        order.forEach((k, i) => {
          const claim = $(`.claim[data-claim="${k}"]`, map);
          const at = i * 1.2;
          // clip, not opacity: opacity already has a CSS transition for the hover dimming
          tl.fromTo(claim, { x: -40, clipPath: 'inset(0% 100% 0% 0%)' }, { x: 0, clipPath: 'inset(-20% -5% -20% -5%)', duration: 0.4, ease: 'power2.out' }, at);
          if (wide) tl.to(map, { [`--p-${k}`]: 1, duration: 0.8, ease: 'power1.inOut' }, at + 0.25);
          $$('.entry', map).filter((e) => e.dataset.proves.split(' ').includes(k) && !shown.has(e)).forEach((e, j) => {
            shown.add(e);
            tl.fromTo(e, { x: 60, clipPath: 'inset(0% 0% 0% 100%)' }, { x: 0, clipPath: 'inset(-20% -5% -20% -5%)', duration: 0.4, ease: 'power2.out' }, at + 0.55 + j * 0.08);
          });
        });
        if (!wide) gsap.set(map, { '--p-people': 1, '--p-problems': 1, '--p-works': 1 });
        tl.to({}, { duration: 0.3 });
      });
    }

    /* About: "hello," writes on, portrait uncovered, polaroids slide out from behind it */
    const hello = $('.hello');
    if (hello) {
      gsap.fromTo('.hello__script', { clipPath: 'inset(-20% 100% -20% -5%)' },
        { clipPath: 'inset(-20% -5% -20% -5%)', duration: 1.3, ease: 'power2.inOut', scrollTrigger: { trigger: hello, start: 'top 75%', once: true } });
      rise($('.hello__rest'), { type: 'words', stagger: 0.06, delay: 0.35 });

      const st = $('.hello__stage');
      gsap.set(st, { '--tl': 0 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: st, start: 'top 80%', end: 'center 45%', scrub: 0.7 } });
      tl.fromTo('#me', { clipPath: 'inset(100% -15% -15% -15%)' }, { clipPath: 'inset(-15% -15% -15% -15%)', ease: 'power2.out', duration: 1 }, 0)
        .from('#pol-l', { xPercent: 85, yPercent: 10, rotate: 0, ease: 'power2.out', duration: 1 }, 0.35)
        .from('#pol-r', { xPercent: -85, yPercent: 10, rotate: 0, ease: 'power2.out', duration: 1 }, 0.35)
        .from('.hello__stage .label', { scale: 0, opacity: 0, ease: 'back.out(2)', duration: 0.35, stagger: 0.12 }, 1.1)
        .to(st, { '--tl': 1, ease: 'none', duration: 0.6 }, 1.25);

      // Facts: each row wipes in from the left, text and rule together
      const rows = $$('.me__facts dt');
      rows.forEach((dt, i) => {
        gsap.fromTo([dt, dt.nextElementSibling], { clipPath: 'inset(0% 100% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.inOut', stagger: 0.08,
            scrollTrigger: { trigger: dt, start: 'top 90%', once: true } });
      });
      gsap.from('.me__acts > li', { y: 20, opacity: 0, duration: 0.8, ease, stagger: 0.08, scrollTrigger: { trigger: '.me__acts', start: 'top 92%', once: true } });
    }

    /* Footer: "Say hello." comes in from both sides, the letter drops onto it */
    const foot = $('.foot[data-threads]');
    if (foot) {
      const words = SplitText.create('#w-hello', { type: 'words' }).words;
      gsap.set(foot, { '--tl': 0 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: foot, start: 'top bottom', end: 'top 35%', scrub: 0.6 } });
      tl.from(words[0], { x: () => -innerWidth * 0.35, ease: 'power2.out' }, 0)
        .from(words.slice(1), { x: () => innerWidth * 0.35, ease: 'power2.out' }, 0);
      gsap.timeline({ scrollTrigger: { trigger: foot, start: 'top 75%', once: true } })
        .from('#st-letter', { y: -160, rotate: -35, opacity: 0, duration: 0.9, ease: 'bounce.out' })
        .to(foot, { '--tl': 1, duration: 0.8, ease: 'power2.inOut' }, '-=0.2');
    }

    /* ---------- Case pages ---------- */
    const caseHero = $('.case__hero');
    if (caseHero) {
      gsap.from('.case__lens', { y: 16, opacity: 0, duration: 0.8, ease });
      rise($('.case__hero h1'), { now: true, delay: 0.1 });
      gsap.from(['.case__lead', '.case__proves'], { y: 20, opacity: 0, duration: 1, ease, stagger: 0.1, delay: 0.4 });
      // The cover grows to full width as you scroll
      const cover = $('.case__cover .slot, .case__cover img');
      if (cover) gsap.fromTo(cover, { scale: 0.72 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.case__cover', start: 'top 95%', end: 'top 25%', scrub: 0.5 } });
      $$('.case__body .part > h2').forEach((h) => rise(h));
      // Other images: uncovered from the bottom while they settle from a slight zoom
      $$('.case__body .part--fig').forEach((f) => {
        const inner = f.querySelector('.slot > *, img');
        gsap.fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: f, start: 'top 85%', once: true } });
        if (inner) gsap.fromTo(inner, { scale: 1.08 }, { scale: 1, duration: 1.6, ease, scrollTrigger: { trigger: f, start: 'top 85%', once: true } });
      });
      gsap.from('.case__next .next', { y: 30, opacity: 0, duration: 1, ease, stagger: 0.1, scrollTrigger: { trigger: '.case__next', start: 'top 90%', once: true } });
    }

    addEventListener('load', () => ScrollTrigger.refresh());
  });
})();
