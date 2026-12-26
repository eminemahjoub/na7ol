// Bee Clean — test de fumée du site corporate : DOM réel, modules réels,
// aucune dépendance graphique. node scripts/smoke.mjs

import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = await readFile(resolve(root, 'index.html'), 'utf8');

const dom = new JSDOM(html, {
  url: 'https://beeclean.tn/',
  pretendToBeVisual: true
});

const { window } = dom;

/* — Ponts vers les APIs que jsdom n'implémente pas — */
window.Element.prototype.scrollIntoView = function scrollIntoView() {};
window.HTMLMediaElement.prototype.load = function load() {};
window.HTMLMediaElement.prototype.play = function play() {
  return Promise.resolve();
};

if (!('IntersectionObserver' in window)) {
  window.IntersectionObserver = class IntersectionObserver {
    constructor(callback) {
      this.callback = callback;
    }
    observe(target) {
      queueMicrotask(() =>
        this.callback([{ isIntersecting: true, target }], this)
      );
    }
    unobserve() {}
    disconnect() {}
  };
}

/* — Expose les globaux avant d'importer les modules — */
for (const key of [
  'window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node',
  'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame',
  'IntersectionObserver', 'performance'
]) {
  if (key in window && !(key in globalThis)) {
    globalThis[key] = window[key];
  }
}
globalThis.FormData = window.FormData;
globalThis.window = window;
globalThis.document = window.document;

let passed = 0;
let failed = 0;
const check = (label, condition) => {
  if (condition) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    console.error(`  ✖ ${label}`);
  }
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (sel) => window.document.querySelector(sel);
const $$ = (sel) => [...window.document.querySelectorAll(sel)];
const click = (node) => node.dispatchEvent(new window.Event('click', { bubbles: true, cancelable: true }));
const mainLineText = (line) => line?.querySelector('.estimate__line-text')?.firstChild?.nodeValue?.trim() || '';

/* — Boot de l'application — */
await import(pathToFileURL(resolve(root, 'js/main.js')).href);
await sleep(80);

console.log('\nStructure corporate');
['accueil', 'services', 'tarifs', 'pourquoi', 'a-propos', 'processus', 'faq', 'contact'].forEach((id) => {
  check(`section #${id} présente`, Boolean(window.document.getElementById(id)));
});
check('un seul H1', $$('h1').length === 1);
check('H1 exact demandé', $('h1')?.textContent.trim() === 'La propreté, notre engagement.');
check('navigation desktop = 4 entrées', $$('.nav__list a').length === 4);
check('navigation mobile = 4 entrées', $$('.mobile-nav__list a').length === 4);
check('CTA devis visible dans l’en-tête', $('.site-header__cta')?.textContent.includes('Demander un devis'));
check('processus en 4 étapes', $$('.process-step').length === 4);
check('FAQ en 6 questions', $$('.faq__item').length === 6);

console.log('\nHero vidéo et direction visuelle');
const video = $('[data-hero-video]');
check('vidéo hero présente', Boolean(video));
check('vidéo autoplay/muette/loop/inline', video?.hasAttribute('autoplay') && video?.hasAttribute('muted') && video?.hasAttribute('loop') && video?.hasAttribute('playsinline'));
check('vidéo sans contrôles visibles', !video?.hasAttribute('controls'));
check('poster local WebP', video?.getAttribute('poster')?.includes('assets/img/corporate/hero-poster'));
check('sources différées WebM + MP4', video?.dataset.srcWebm?.endsWith('.webm') && video?.dataset.srcMp4?.endsWith('.mp4'));
check('image de repli hero présente', Boolean($('.hero__poster')));
check('mascotte cartoon absente', !$('.hero__mascot') && !$('[class*="mascot"]'));
check('ancien système éditorial absent', !$('[data-chronique]') && !$('.cite') && !$('.section-folio'));
check('grain/témoignages éditoriaux non chargés', ![...window.document.querySelectorAll('link[rel="stylesheet"]')].some((link) => /grain|temoignages/.test(link.href)));

console.log('\nPreuves configurables et honnêteté du contenu');
check('logos clients masqués tant que la liste est vide', $('[data-proof-section="clients"]').hidden === true);
check('galerie réelle masquée tant que la liste est vide', $('[data-proof-section="gallery"]').hidden === true);
check('témoignages masqués tant que la liste est vide', $('[data-proof-section="testimonials"]').hidden === true);
check('aucune statistique inventée visible', !/1\s?200\+|98\s?%|5 ans d.expérience/i.test(window.document.body.textContent));
check('succès annoncé comme préparé, pas envoyé', $('[data-contact-success] h3')?.textContent.includes('prête') && !$('[data-contact-success] h3')?.textContent.includes('partie'));

console.log('\nEstimation rapide à la carte');
const items = $$('[data-item]');
check('8 prestations à la carte', items.length === 8);
const canapeInc = $('[data-key="canape"] [data-qty-inc]');
for (let i = 0; i < 3; i += 1) click(canapeInc);
await sleep(20);
const canapeLine = $('[data-devis-lines] [data-key="canape"]');
check('ligne canapé écrite', Boolean(canapeLine));
check(
  'texte exact « Salon / canapé 3 places × 15 DT = 45 DT »',
  mainLineText(canapeLine) === 'Salon / canapé 3 places × 15 DT = 45 DT'
);
check('compteur canapé synchronisé', $('[data-key="canape"] [data-qty-value]').textContent === '3');
check('ligne canapé active', $('[data-key="canape"]').classList.contains('is-active'));
check('total à 45 DT', $('[data-devis-total]').textContent === '45 DT');
check('message WhatsApp contient la prestation', decodeURIComponent($('[data-devis-whatsapp]').href).includes('Salon / canapé 3 places'));

click($('[data-key="matelas2"] [data-qty-inc]'));
await sleep(20);
check('cumul 45 + 60 = 105 DT', $('[data-devis-total]').textContent === '105 DT');
click($('[data-key="tetelit"] [data-qty-inc]'));
await sleep(20);
check('fourchette affichée comme « Total à partir de »', $('[data-devis-total-label]').textContent === 'Total à partir de');
check('statut accessible annoncé', $('[data-devis-status]').textContent.includes('3 prestations'));

const canapeDec = $('[data-key="canape"] [data-qty-dec]');
for (let i = 0; i < 3; i += 1) click(canapeDec);
await sleep(20);
check('ligne canapé retirée', !$('[data-devis-lines] [data-key="canape"]'));
check('reste matelas + tête de lit = 90 DT', $('[data-devis-total]').textContent === '90 DT');

console.log('\nFAQ');
click($('#faq-q2'));
await sleep(20);
check('question 2 ouverte', $('#faq-q2').getAttribute('aria-expanded') === 'true');
check('question 1 fermée (une seule à la fois)', $('#faq-q1').getAttribute('aria-expanded') === 'false');
check('panneau question 2 déployé', $('#faq-a2').classList.contains('is-open'));

console.log('\nNavigation mobile');
const navToggle = $('[data-nav-toggle]');
const mobileNav = $('[data-mobile-nav]');
click(navToggle);
await sleep(60);
check('menu mobile ouvert', navToggle.getAttribute('aria-expanded') === 'true' && mobileNav.classList.contains('is-open'));
mobileNav.querySelector('a[href="#services"]').dispatchEvent(new window.Event('click', { bubbles: true, cancelable: true }));
await sleep(20);
check('menu mobile refermé après navigation', navToggle.getAttribute('aria-expanded') === 'false');

console.log('\nPréférences de service');
click($('[data-service="Nettoyage professionnel"]'));
check('service professionnel pré-rempli', $('#quote-service').value === 'Nettoyage professionnel');

console.log('\nFormulaire de devis');
const form = $('[data-contact-form]');
form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
check('erreur affichée si champs requis vides', $('[data-contact-error]').hidden === false);
check('champ nom marqué invalide', $('#quote-name').getAttribute('aria-invalid') === 'true');

form.querySelector('[name="nom"]').value = 'Sonia Ben Salah';
form.querySelector('[name="telephone"]').value = '+216 22 000 000';
form.querySelector('[name="email"]').value = 'sonia@example.tn';
form.querySelector('[name="typeClient"]').value = 'Professionnel';
form.querySelector('[name="service"]').value = 'Nettoyage professionnel';
form.querySelector('[name="ville"]').value = 'Ariana';
form.querySelector('[name="message"]').value = 'Nettoyage de bureaux sur deux étages, à planifier hors horaires de travail.';
form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
check('formulaire masqué après préparation', form.hidden === true);
check('confirmation honnête visible', $('[data-contact-success]').hidden === false);
check('lien WhatsApp contient le nom', decodeURIComponent($('[data-contact-whatsapp]').href).includes('Sonia Ben Salah'));
check('lien WhatsApp contient la prestation', decodeURIComponent($('[data-contact-whatsapp]').href).includes('Nettoyage professionnel'));
check('lien WhatsApp contient la ville', decodeURIComponent($('[data-contact-whatsapp]').href).includes('Ariana'));

click($('[data-quote-edit]'));
check('retour au formulaire possible', form.hidden === false);
form.querySelector('#quote-company').value = 'robot-spam';
form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
check('honeypot bloque la préparation', form.hidden === false && $('[data-contact-success]').hidden === true);

console.log('\nContenu configurable');
const contentModule = await import(pathToFileURL(resolve(root, 'js/content.js')).href);
contentModule.OPTIONAL_CONTENT.clients.push({
  name: 'Client vérifié de démonstration',
  logo: 'assets/img/clients/demo.webp',
  alt: 'Logo du client vérifié de démonstration'
});
contentModule.initProofSections();
check('section logos affichée après ajout vérifié', $('[data-proof-section="clients"]').hidden === false);
check('logo rendu avec texte alternatif', $('[data-clients-list] img')?.getAttribute('alt') === 'Logo du client vérifié de démonstration');

console.log('\nSEO et accessibilité');
check('canonical confirmé', $('link[rel="canonical"]')?.href === 'https://beeclean.tn/');
check('meta description présente', $('meta[name="description"]')?.content.length > 80);
check('Open Graph image locale configurée', $('meta[property="og:image"]')?.content.includes('/assets/img/corporate/og-beeclean.webp'));
check('images de services lazy-loadées', $$('.service-card__media img, .service-banner__media img, .about__media img').every((img) => img.getAttribute('loading') === 'lazy'));
check('labels associés aux champs requis', ['quote-name', 'quote-phone', 'quote-client-type', 'quote-service', 'quote-city', 'quote-message'].every((id) => Boolean($(`label[for="${id}"]`))));

const jsonLd = JSON.parse($('script[type="application/ld+json"]').textContent);
const business = jsonLd['@graph'].find((entry) => entry.name === 'Bee Clean');
check('données structurées CleaningService présentes', Boolean(business) && String(business['@type']).includes('CleaningService'));
check('zone Grand Tunis déclarée', business?.areaServed?.name === 'Grand Tunis, Tunisie');
check('aucun horaire/paiement/avis inventé en JSON-LD', !('openingHoursSpecification' in business) && !('paymentAccepted' in business) && !('aggregateRating' in business) && !('review' in business));
check('pied de page avec confidentialité réelle', $('.site-footer__bottom')?.textContent.includes('ne dépose pas de cookie'));

console.log(`\n${passed} réussi(s), ${failed} échec(s).`);
process.exit(failed ? 1 : 0);
