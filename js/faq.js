// Bee Clean — FAQ : accordéon accessible (aria-expanded + hauteur fluide)

export function init() {
  const list = document.querySelector('[data-faq]');
  if (!list) return;

  const items = [...list.querySelectorAll('.faq__item')];
  const hideDelay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 560;

  const close = (item) => {
    const btn = item.querySelector('.faq__q');
    const panel = item.querySelector('.faq__a');
    if (!btn || !panel) return;
    window.clearTimeout(panel.hideTimer);
    btn.setAttribute('aria-expanded', 'false');
    panel.classList.remove('is-open');
    panel.hideTimer = window.setTimeout(() => {
      if (btn.getAttribute('aria-expanded') === 'false') panel.hidden = true;
    }, hideDelay);
  };

  const open = (item) => {
    const btn = item.querySelector('.faq__q');
    const panel = item.querySelector('.faq__a');
    if (!btn || !panel) return;
    window.clearTimeout(panel.hideTimer);
    panel.hidden = false;
    void panel.offsetHeight;
    btn.setAttribute('aria-expanded', 'true');
    panel.classList.add('is-open');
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
