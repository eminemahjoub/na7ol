// Bee Clean — barre fixe mobile : apparaît après le hero, disparaît sur footer

export function init() {
  const bar = document.querySelector('[data-sticky-bar]');
  const hero = document.querySelector('.hero');
  const footer = document.querySelector('footer');
  if (!bar || !hero) return;

  const update = () => {
    const past = window.scrollY > hero.offsetHeight * 0.6;
    const footerVisible = footer ? footer.getBoundingClientRect().top < window.innerHeight - 48 : false;
    bar.classList.toggle('is-visible', past && !footerVisible);
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}
