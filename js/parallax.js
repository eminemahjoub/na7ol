// Bee Clean — parallaxe légère du hero (désactivée si mouvement réduit)

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FACTOR = 0.16;

export function init() {
  const img = document.querySelector('[data-hero-img]');
  if (!img || REDUCED) return;

  let ticking = false;

  const render = () => {
    ticking = false;
    const y = window.scrollY;
    if (y > window.innerHeight * 1.2) return;
    img.style.transform = `translate3d(0, ${Math.round(y * FACTOR)}px, 0) scale(1.06)`;
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(render);
  };

  render();
  window.addEventListener('scroll', onScroll, { passive: true });
}
