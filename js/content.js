// Bee Clean — contenu optionnel configurable
// Ces collections sont volontairement vides : aucun client, témoignage ou
// réalisation n'est affiché sans contenu réel et autorisé.
//
// Exemples de structures à renseigner après validation par Bee Clean :
// clients: [{ name: 'Nom vérifié', logo: 'assets/img/clients/logo.webp', alt: 'Logo …', url: '' }]
// gallery: [{ title: 'Bureau — Tunis', image: 'assets/img/gallery/projet.webp', alt: '…', category: 'Professionnel' }]
// testimonials: [{ quote: '…', name: 'Initiales ou nom autorisé', label: 'Particulier — Tunis' }]

export const OPTIONAL_CONTENT = {
  clients: [],
  gallery: [],
  testimonials: []
};

function el(tag, className, text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function renderClients(section) {
  const target = section.querySelector('[data-clients-list]');
  const items = OPTIONAL_CONTENT.clients;
  if (!target || !items.length) return false;
  target.replaceChildren();
  items.forEach((client) => {
    const wrapper = el(client.url ? 'a' : 'div', 'trust__logo');
    if (client.url) {
      wrapper.href = client.url;
      wrapper.target = '_blank';
      wrapper.rel = 'noopener';
      wrapper.setAttribute('aria-label', client.name);
    }
    const img = document.createElement('img');
    img.src = client.logo;
    img.alt = client.alt || `Logo de ${client.name}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    wrapper.appendChild(img);
    target.appendChild(wrapper);
  });
  return true;
}

function renderGallery(section) {
  const target = section.querySelector('[data-gallery-list]');
  const items = OPTIONAL_CONTENT.gallery;
  if (!target || !items.length) return false;
  target.replaceChildren();
  items.forEach((item) => {
    const figure = el('figure', 'gallery-card');
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.alt || item.title;
    img.loading = 'lazy';
    img.decoding = 'async';
    figure.appendChild(img);
    const caption = el('figcaption', '', item.category ? `${item.title} — ${item.category}` : item.title);
    figure.appendChild(caption);
    target.appendChild(figure);
  });
  return true;
}

function renderTestimonials(section) {
  const target = section.querySelector('[data-testimonials-list]');
  const items = OPTIONAL_CONTENT.testimonials;
  if (!target || !items.length) return false;
  target.replaceChildren();
  items.forEach((item) => {
    const figure = el('figure', 'testimonial-card');
    const quote = el('blockquote', '', `« ${item.quote} »`);
    const caption = el('figcaption', '', item.label ? `${item.name} — ${item.label}` : item.name);
    figure.append(quote, caption);
    target.appendChild(figure);
  });
  return true;
}

export function initProofSections() {
  const renderers = {
    clients: renderClients,
    gallery: renderGallery,
    testimonials: renderTestimonials
  };

  document.querySelectorAll('[data-proof-section]').forEach((section) => {
    const kind = section.dataset.proofSection;
    const rendered = renderers[kind]?.(section) || false;
    section.hidden = !rendered;
  });
}
