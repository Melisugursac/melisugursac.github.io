/* Hero: "idea", "product" and "people" are three states of one object, the Indaco live screen.
   It plays through once on load. After that the visitor is in charge: pick a word, or use the screen. */
(() => {
  const hero = document.querySelector('.hero');
  const cap = hero.querySelector('.hero__cap');
  const phone = hero.querySelector('.phone');
  const bag = hero.querySelector('.bag');
  const float = hero.querySelector('.ui__float');
  const words = [...hero.querySelectorAll('[data-go]')];
  const text = {
    idea: 'My sketch of the live screen for Indaco, a live shopping app.',
    product: 'The same screen, designed. The bag from the sketch opens the products.',
    people: 'Your turn. Like something, follow the shop, or close the bag and say ciao.',
  };
  let timers = [];
  const stop = () => { timers.forEach(clearTimeout); timers = []; };

  const shelf = (open) => { phone.classList.toggle('is-open', open); bag.setAttribute('aria-expanded', open); };
  const go = (step) => {
    if (hero.dataset.step === step) return;
    hero.dataset.step = step;
    words.forEach((w) => w.setAttribute('aria-pressed', w.dataset.go === step));
    cap.textContent = text[step];
    shelf(step === 'people');
  };
  const send = (emoji) => {
    const i = document.createElement('i');
    i.textContent = emoji;
    i.style.setProperty('--dx', `${Math.round(Math.random() * 60)}px`);
    i.addEventListener('animationend', () => i.remove());
    float.append(i);
  };

  words.forEach((w) => w.addEventListener('click', () => { stop(); go(w.dataset.go); }));
  phone.addEventListener('click', (e) => {
    stop();
    const b = e.target.closest('button');
    const wasOpen = phone.classList.contains('is-open');
    go('people');
    if (!b) return;
    if (b === bag) shelf(!wasOpen);
    else if (b.matches('.like')) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    else if (b.matches('.follow')) {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? 'SEGUITO' : 'SEGUI';
    } else { shelf(false); send([...b.textContent.replace('Ciao!', '')].slice(0, 1).join('')); }
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) go('people');
  else timers = [setTimeout(() => go('product'), 2200), setTimeout(() => go('people'), 5200)];
})();
