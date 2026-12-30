/* Coffeehouse on the landing page: the feed stops on one thing at a time, and the ticket comes up between the posts */
(() => {
  const feed = document.querySelector('.feed');
  if (!feed || !window.gsap) return;
  const track = feed.querySelector('.feed__track');
  // it opens on the last post and moves to the ticket at once; the doubles at both ends hide the seam of the loop
  const items = [...track.children];
  const TICKET = 2;
  const n = items.length - 3;
  const like = (i) => items.filter((_, j) => (j - i) % n === 0);
  const middle = (i) => feed.clientHeight / 2 - items[i].offsetTop - items[i].offsetHeight / 2;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // coming back from the case, the page lands on the ticket
  const back = document.documentElement.classList.contains('from-case');
  const START = still ? TICKET : 1;
  const off = { scale: 0.9, opacity: 0.45 };
  const on = { scale: 1, opacity: 1 };
  gsap.set(items, off);
  gsap.set(like(START), on);
  gsap.set(track, { y: middle(START) });

  const t = gsap.timeline({ repeat: -1, paused: true });
  t.set(track, { y: () => middle(1) }, 0);
  let at = 0.4;
  for (let i = 2; i <= n + 1; i++) {
    t.to(track, { y: () => middle(i), duration: 0.95, ease: 'power3.inOut' }, at)
      .fromTo(like(i - 1), on, { ...off, duration: 0.7, immediateRender: false }, at + 0.1)
      .fromTo(like(i), off, { ...on, duration: 0.7, immediateRender: false }, at + 0.25);
    if (i === TICKET) t.to(like(i), { keyframes: { rotation: [0, -4, 2.8, -1.4, 0.5, 0] }, duration: 1.5 }, at + 0.7);
    at += i === TICKET ? 3.4 : 2.1; // the ticket stays longest
  }
  t.to({}, { duration: 0.01 }, at - 0.4);

  let width = feed.clientWidth;
  addEventListener('resize', () => {
    if (feed.clientWidth === width) return;
    width = feed.clientWidth;
    if (still) { gsap.set(track, { y: middle(TICKET) }); return; }
    const now = t.time();
    t.time(0).invalidate().time(now);
  });
  if (still) return;
  if (back) t.time(1.36);

  // it plays only while it is on screen
  let seen = false;
  const run = () => t.paused(!seen || document.hidden);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.6 }).observe(feed);
  document.addEventListener('visibilitychange', run);
})();
