/* Landing */
(() => {
  const hero = document.querySelector('.hero');
  requestAnimationFrame(() => hero?.classList.add('is-ready'));

  /* Reveal blocks as they scroll in */
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    items.forEach((el) => io.observe(el));
  } else items.forEach((el) => el.classList.add('is-in'));

  /* Hero: idea is already there; the pencil makes it a product, then brings it to people.
     Pass the pencil over "product", then over "people", in that order. */
  const steps = document.querySelector('.steps');
  if (!steps || !hero) return;
  const words = [1, 2, 3].map((n) => steps.querySelector(`.sw[data-n="${n}"]`));
  const segs = [steps.querySelector('.seg--1'), steps.querySelector('.seg--2')];
  const svg = steps.querySelector('.steps__line');
  const pencil = document.querySelector('.pencil');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let step = 1;

  // Curves from the end of one word to the start of the next, drawn under the text
  const layout = () => {
    const b = steps.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    const at = (el, side) => { const r = el.getBoundingClientRect(); return [side === 'end' ? r.right - b.left : r.left - b.left, r.bottom - b.top - r.height * 0.18]; };
    [[0, 1], [1, 2]].forEach(([a, c], i) => {
      const [x1, y1] = at(words[a], 'end'), [x2, y2] = at(words[c], 'start');
      const dip = Math.max(y1, y2) + 18;
      segs[i].setAttribute('d', `M${x1} ${y1} C ${x1 + 40} ${dip + 30}, ${x2 - 60} ${dip}, ${x2 - 4} ${y2}`);
      segs[i].setAttribute('pathLength', '1');
    });
  };
  const go = (n) => {
    if (n !== step + 1) return;
    step = n; steps.dataset.step = String(n);
    if (n === 3) hero.classList.add('is-done');
  };
  const finish = (delay) => { setTimeout(() => go(2), delay); setTimeout(() => go(3), delay + 700); };

  layout();
  addEventListener('resize', layout);
  document.fonts?.ready.then(layout);

  if (reduce) { steps.dataset.step = '3'; step = 3; hero.classList.add('is-done'); return; }
  if (!fine) { finish(900); return; } // phones and tablets: it plays by itself

  // The pencil follows the cursor over the hero text; its tip is the hit point
  const tip = [0.9, 0.07]; // where the pencil tip sits in the sticker
  const text = hero.querySelector('.hero__text');
  let idle = setTimeout(() => finish(0), 7000); // nobody drew? finish it for them
  text.addEventListener('pointerenter', () => hero.classList.add('has-pencil'));
  text.addEventListener('pointerleave', () => hero.classList.remove('has-pencil'));
  text.addEventListener('pointermove', (e) => {
    const w = pencil.offsetWidth, h = pencil.offsetHeight;
    pencil.style.transform = `translate(${e.clientX - w * tip[0]}px, ${e.clientY - h * tip[1]}px)`;
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('.sw');
    if (hit) { go(Number(hit.dataset.n)); if (step === 3) clearTimeout(idle); }
  });
})();
