// Bee Clean — révélations au défilement (IntersectionObserver)

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function revealAll(root) {
  root.querySelectorAll('[data-reveal], .honeycomb-rule').forEach((el) => {
    el.classList.add('is-revealed');
  });
}

export function init() {
  const targets = [...document.querySelectorAll('[data-reveal], .honeycomb-rule')];
  if (!targets.length) return;

  if (REDUCED || !('IntersectionObserver' in window)) {
    revealAll(document);
    return;
  }

  // Cascade : les frères d'un même parent entrent en file indienne.
  const seen = new Map();
  targets.forEach((el) => {
    const parent = el.parentElement;
    const index = seen.get(parent) ?? 0;
    seen.set(parent, index + 1);
    el.style.setProperty('--reveal-delay', `${Math.min(index, 6) * 90}ms`);
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );

  targets.forEach((el) => io.observe(el));
}
