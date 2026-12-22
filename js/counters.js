// Bee Clean — number theatre : compteurs animés à l'entrée dans le champ

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const formatter = new Intl.NumberFormat('fr-FR');

function easeOutExpo(t) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function animate(el) {
  const target = Number(el.dataset.count || 0);
  const suffix = el.dataset.suffix || '';

  if (REDUCED) {
    el.textContent = formatter.format(target) + suffix;
    return;
  }

  const duration = 1700;
  let t0 = null; // horloge ancrée sur la première image reçue

  function frame(now) {
    if (t0 === null) t0 = now;
    const progress = Math.min(Math.max((now - t0) / duration, 0), 1);
    const value = Math.round(target * easeOutExpo(progress));
    el.textContent = formatter.format(value) + suffix;
    if (progress < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

export function init() {
  const counters = [...document.querySelectorAll('[data-count]')];
  if (!counters.length) return;

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animate);
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => io.observe(el));
}
