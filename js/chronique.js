// Bee Clean — La chronique : séquence épinglée pilotée par le défilement
// Sans JS (ou mouvement réduit) : la liste statique reste telle quelle.

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ROMANS = ['I', 'II', 'III', 'IV'];

function setup(section) {
  const acts = [...section.querySelectorAll('[data-act]')];
  const fill = section.querySelector('[data-chronique-fill]');
  const roman = section.querySelector('[data-chronique-roman]');
  const current = section.querySelector('[data-chronique-current]');
  const dots = [...section.querySelectorAll('[data-chronique-dot]')];
  if (acts.length < 2) return;

  let activeIndex = -1;

  const apply = (index) => {
    if (index === activeIndex) return;
    activeIndex = index;
    acts.forEach((act, i) => act.classList.toggle('is-active', i === index));
    dots.forEach((dot, i) => dot.classList.toggle('is-on', i <= index));
    if (roman) roman.textContent = ROMANS[index] || '';
    if (current) current.textContent = String(index + 1).padStart(2, '0');
  };

  const onScroll = () => {
    const rect = section.getBoundingClientRect();
    const scrollable = section.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const progress = clamp(-rect.top / scrollable, 0, 1);
    if (fill) fill.style.setProperty('--progress', progress.toFixed(3));
    const index = clamp(Math.floor(progress * acts.length), 0, acts.length - 1);
    apply(index);
  };

  section.classList.add('is-pinned');
  apply(0);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function init() {
  const section = document.querySelector('[data-chronique]');
  if (!section || REDUCED) return;
  setup(section);
}
