// Bee Clean — FAQ : accordéon accessible (aria-expanded + hauteur fluide)

export function init() {
  const list = document.querySelector('[data-faq]');
  if (!list) return;

  const items = [...list.querySelectorAll('.faq__item')];

  // Le repli sans JS montre toutes les réponses via <noscript>.
  // Avec JS : on relâche les panneaux « hidden » pour piloter l'animation.
  items.forEach((item) => {
    const panel = item.querySelector('.faq__a');
    if (panel) panel.hidden = false;
  });

  const close = (item) => {
    const btn = item.querySelector('.faq__q');
    const panel = item.querySelector('.faq__a');
    btn?.setAttribute('aria-expanded', 'false');
    panel?.classList.remove('is-open');
  };

  const open = (item) => {
    const btn = item.querySelector('.faq__q');
    const panel = item.querySelector('.faq__a');
    btn?.setAttribute('aria-expanded', 'true');
    panel?.classList.add('is-open');
  };

  items.forEach((item) => {
    const btn = item.querySelector('.faq__q');
    const isOpen = btn?.getAttribute('aria-expanded') === 'true';
    if (isOpen) open(item);

    btn?.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      items.forEach((other) => {
        if (other !== item) close(other);
      });
      if (expanded) close(item);
      else open(item);
    });
  });
}
