/* The Coffeehouse logo is drawn as it scrolls in: first the construction lines, then the logo fills. */
(() => {
  const draw = document.querySelector('.draw');
  if (!draw || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const paint = () => {
    const box = draw.getBoundingClientRect();
    const p = (innerHeight - box.top) / innerHeight;
    draw.style.setProperty('--line', clamp((p - 0.35) / 0.45).toFixed(3));
    draw.style.setProperty('--fill', clamp((p - 0.75) / 0.2).toFixed(3));
  };
  paint();
  addEventListener('scroll', paint, { passive: true });
  addEventListener('resize', paint);
})();

/* The join card: choose any number of Coins, see what it gives, join. */
(() => {
  const form = document.getElementById('try');
  if (!form) return;
  const $ = (q) => form.querySelector(q);
  const own = $('#tryN'), radios = [...form.querySelectorAll('[name=n]')], a = $('.try__a'), b = $('.try__b');
  const amount = () => (/^\d+$/.test(own.value.trim()) ? +own.value : 0);
  const show = () => {
    const n = amount(), rest = n / 1.1;
    $('#tryT').textContent = `${(rest / 4.2).toFixed(2)} Tokens`;
    $('#tryH').textContent = `${(n - rest).toFixed(2)} Coins`;
    radios.forEach((r) => { r.checked = +r.value === n; });
    if (n) { $('#tryE').textContent = ''; own.removeAttribute('aria-invalid'); }
  };
  radios.forEach((r) => r.addEventListener('change', () => { own.value = r.value; show(); }));
  own.addEventListener('input', show);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!amount()) { $('#tryE').textContent = 'Type a number of Coins, from 1.'; own.setAttribute('aria-invalid', 'true'); own.focus(); return; }
    const n = amount();
    $('#tryY').textContent = `You joined Slow Makers with ${n} ${n === 1 ? 'Coin' : 'Coins'}, and the host got ${(n - n / 1.1).toFixed(2)} of it.`;
    a.inert = true; b.hidden = false; b.querySelector('h4').focus({ preventScroll: true });
  });
  $('.try__again').addEventListener('click', () => { b.hidden = true; a.inert = false; own.focus({ preventScroll: true }); own.select(); });
})();
