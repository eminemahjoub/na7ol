// Bee Clean — révélations au défilement (IntersectionObserver)

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function revealAll(root) {
  root.querySelectorAll('[data-reveal], .honeycomb-rule').forEach((el) => {
    el.classList.add('is-revealed');
  });
}

const AUTO_REVEAL = [
  '.section-head',
  '.carte__item',
  '.compare',
  '.faq__item',
  '.atelier__custom'
];

export function init() {
  // Les éléments de mise en page récurrents héritent de la révélation
  // sans devoir coller data-reveal partout dans le HTML.
  AUTO_REVEAL.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el) => {
      if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
    });
  });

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
