/* Coffeehouse on the landing page: the feed stops on one thing at a time, and the ticket comes up between the posts */
(() => {
  const feed = document.querySelector('.feed');
  if (!feed || !window.gsap) return;
  const track = feed.querySelector('.feed__track');
  // the last post, the ticket, the posts, then the ticket and the first post again, so the loop has no seam
  const items = [...track.children];
  const n = items.length - 3;
  const like = (i) => items.filter((_, j) => (j - i) % n === 0);
  const middle = (i) => feed.clientHeight / 2 - items[i].offsetTop - items[i].offsetHeight / 2;
  const off = { scale: 0.9, opacity: 0.45 };
  const on = { scale: 1, opacity: 1 };
  gsap.set(items, off);
  gsap.set(like(1), on);
  gsap.set(track, { y: middle(1) });

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = gsap.timeline({ repeat: -1, paused: true });
  t.set(track, { y: () => middle(1) }, 0);
  let at = 2.4;
  for (let i = 2; i <= n + 1; i++) {
    t.to(track, { y: () => middle(i), duration: 0.95, ease: 'power3.inOut' }, at)
      .fromTo(like(i - 1), on, { ...off, duration: 0.7, immediateRender: false }, at + 0.1)
      .fromTo(like(i), off, { ...on, duration: 0.7, immediateRender: false }, at + 0.25);
    at += 2.1;
  }
  t.to(like(1), { keyframes: { rotation: [0, -2.4, 1.6, -0.6, 0] }, duration: 1 }, at - 1.3);

  let width = feed.clientWidth;
  addEventListener('resize', () => {
    if (feed.clientWidth === width) return;
    width = feed.clientWidth;
    if (still) { gsap.set(track, { y: middle(1) }); return; }
    const now = t.time();
    t.time(0).invalidate().time(now);
  });
  if (still) return;

  // it plays only while it is on screen
  let seen = false;
  const run = () => t.paused(!seen || document.hidden);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.35 }).observe(feed);
  document.addEventListener('visibilitychange', run);
})();
