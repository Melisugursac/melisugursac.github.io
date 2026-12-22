/* Indaco: the two things you can open over a live stream, its products and the other videos */
(() => {
  document.querySelectorAll('[data-live]').forEach((demo) => {
    const buttons = [...demo.querySelectorAll('[data-toggle]')];
    const text = demo.querySelector('.btn');
    const set = (open) => {
      demo.classList.toggle('open', open);
      buttons.forEach((b) => b.setAttribute('aria-expanded', open));
      text.textContent = open ? text.dataset.close : text.dataset.open;
    };
    buttons.forEach((b) => b.addEventListener('click', () => { seen.disconnect(); set(!demo.classList.contains('open')); }));
    // opens once by itself, so it is clear that something can
    const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen.disconnect(); setTimeout(() => set(true), 700); } }), { threshold: 0.6 });
    seen.observe(demo.querySelector('.phone'));
  });
})();
