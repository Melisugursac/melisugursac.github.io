/* Beautyline: stamps to collect, a feed to read by campaign and the website that scrolls in its window */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Glow Pass: a stamp fills the card up to there; the first three are given the first time the card is seen
  const pass = document.getElementById('pass');
  const stamps = [...pass.querySelectorAll('.stamp')];
  const text = pass.querySelector('.pass__m');
  let have = 0;
  const fill = (n) => {
    have = n;
    stamps.forEach((s, i) => s.setAttribute('aria-pressed', i < n));
    text.textContent = n === 0 ? 'Collect the stamps.' : n === 10 ? 'The tenth one is on us!' : n === 9 ? 'The next one is a gift.' : `${n} of 9`;
  };
  const gift = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    gift.disconnect();
    [1, 2, 3].forEach((n) => setTimeout(() => { if (have === n - 1) fill(n); }, still ? 0 : 300 + n * 260));
  }, { threshold: 0.6 });
  gift.observe(pass);
  stamps.forEach((s, i) => s.addEventListener('click', () => { gift.disconnect(); fill(have === i + 1 ? i : i + 1); }));

  // The feed: choose a campaign and its row stays lit
  const feed = document.getElementById('feed');
  const rows = [...feed.querySelectorAll('.row')];
  rows.forEach((row) => row.querySelector('button').addEventListener('click', () => {
    const on = !row.classList.contains('on');
    feed.classList.toggle('picked', on);
    rows.forEach((r) => {
      r.classList.toggle('on', on && r === row);
      r.querySelector('button').setAttribute('aria-pressed', on && r === row);
    });
  }));

  // The website moves through its window as the page scrolls
  const view = document.querySelector('.browser__view');
  if (still) return;
  const go = () => {
    const r = view.getBoundingClientRect();
    const p = (innerHeight * 0.55 - r.top) / (innerHeight * 0.75);
    view.style.setProperty('--go', Math.min(1, Math.max(0, p)).toFixed(4));
  };
  go();
  addEventListener('scroll', go, { passive: true });
  addEventListener('resize', go);
})();
