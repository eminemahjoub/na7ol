// Bee Clean — barre fixe mobile : apparaît après le hero, disparaît sur footer

export function init() {
  const bar = document.querySelector('[data-sticky-bar]');
  const hero = document.querySelector('.hero');
  if (!bar || !hero) return;

  bar.style.transform = 'translateY(120%)';
  bar.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';

  const update = () => {
    const past = window.scrollY > hero.offsetHeight * 0.6;
    bar.style.transform = past ? 'translateY(0)' : 'translateY(120%)';
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}
