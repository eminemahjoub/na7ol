// Bee Clean — test de fumée : le DOM réel, les modules réels, aucune dépendance
// graphique. node scripts/smoke.mjs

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
window.Element.prototype.setPointerCapture = function setPointerCapture() {};

if (!('IntersectionObserver' in window)) {
  window.IntersectionObserver = class IntersectionObserver {
    constructor(callback) {
      this.callback = callback;
      this.targets = [];
    }
    observe(target) {
      this.targets.push(target);
      // déclenche immédiatement : la cible « entre dans le champ »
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
// FormData doit être celui de jsdom (compatible HTMLFormElement)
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

/* — Boot de l'application — */
await import(pathToFileURL(resolve(root, 'js/main.js')).href);
await sleep(50);

console.log('\nCarte & Devis vivant');
const items = $$('[data-item]');
check('8 prestations sur la carte', items.length === 8);

const canapeInc = $('[data-key="canape"] [data-qty-inc]');
for (let i = 0; i < 3; i += 1) canapeInc.dispatchEvent(new window.Event('click', { bubbles: true }));
await sleep(900); /* laisse la frappe se terminer */

const line = $('[data-devis-lines] [data-key="canape"]');
check('ligne écrite dans le devis', Boolean(line));
check(
  'texte exact « Salon / canapé 3 places × 15 DT = 45 DT »',
  line?.querySelector('.devis__line-text')?.textContent ===
    'Salon / canapé 3 places × 15 DT = 45 DT'
);
check('total à 45 DT', $('[data-devis-total]').textContent === '45 DT');
check(
  'lien WhatsApp contient le devis',
  decodeURIComponent($('[data-devis-whatsapp]').href).includes('Salon / canapé 3 places')
);
check('pilote mobile visible', $('[data-devis-pill]').hidden === false);

const matelasInc = $('[data-key="matelas2"] [data-qty-inc]');
matelasInc.dispatchEvent(new window.Event('click', { bubbles: true }));
await sleep(800);
check('cumul 45 + 60 = 105 DT', $('[data-devis-total]').textContent === '105 DT');

const canapeDec = $('[data-key="canape"] [data-qty-dec]');
for (let i = 0; i < 3; i += 1) canapeDec.dispatchEvent(new window.Event('click', { bubbles: true }));
await sleep(900);
check('ligne canapé retirée', !$('[data-devis-lines] [data-key="canape"]'));
check('reste 60 DT', $('[data-devis-total]').textContent === '60 DT');

console.log('\nOuverture du devis');
$('[data-open-devis]').dispatchEvent(new window.Event('click', { bubbles: true }));
check('état docked après CTA', $('[data-devis]').getAttribute('data-state') === 'docked');

console.log('\nFAQ');
const q2 = $('#faq-q2');
q2.dispatchEvent(new window.Event('click', { bubbles: true }));
check('q2 ouverte', q2.getAttribute('aria-expanded') === 'true');
check('q1 fermée (une seule à la fois)', $('#faq-q1').getAttribute('aria-expanded') === 'false');
check('panneau q2 déployé', $('#faq-a2').classList.contains('is-open'));

console.log('\nComparateur avant / après');
const handle = $('[data-compare-handle]');
handle.dispatchEvent(
  new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
);
check('flèche droite → 52 %', handle.getAttribute('aria-valuenow') === '52');
handle.dispatchEvent(
  new window.KeyboardEvent('keydown', { key: 'Home', bubbles: true })
);
check('Home → 0 %', handle.getAttribute('aria-valuenow') === '0');

console.log('\nChronique');
check('section épinglée (JS actif)', $('[data-chronique]').classList.contains('is-pinned'));
check('acte I actif au chargement', $('[data-act="0"]').classList.contains('is-active'));

console.log('\nContact');
const form = $('[data-contact-form]');
form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
check('erreur affichée si champs vides', $('[data-contact-error]').hidden === false);
form.querySelector('[name="nom"]').value = 'Sonia';
form.querySelector('[name="telephone"]').value = '+216 22 000 000';
form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
check('formulaire masqué après envoi', form.hidden === true);
check('confirmation visible', $('[data-contact-success]').hidden === false);
check(
  'WhatsApp pré-rempli avec le résumé',
  decodeURIComponent($('[data-contact-whatsapp]').href).includes('Sonia')
);

console.log('\nCompteurs');
await sleep(2100);
const counter = $('[data-count="1200"]').textContent;
check(
  '1 200+ animé en français',
  counter.replace(/\D/g, '') === '1200' && counter.includes('+')
);

console.log('\nRedesign — contrat du Journal');
check("en-tête type B sur la carte", $('.carte .section-head--menu') !== null);
check('folios §03 · §04 · §08 présents', $$('.section-folio').length === 3);
check('témoignages = 5 citations (post-it retirés)', $$('.cite').length === 5 && $$('.note').length === 0);
check(
  'succès contact honnête (« prête », pas « partie »)',
  $('[data-contact-success] h3').textContent.includes('prête') &&
    !$('[data-contact-success] h3').textContent.includes('partie')
);
check('mentions légales + confidentialité réelles', $$('.site-footer__legality').length === 2);
check('hero servi en srcset WebP', ($('img[data-hero-img]').getAttribute('srcset') || '').includes('.webp'));
check('menus desktop/mobile alignés (8 entrées)', $$('.nav__list a').length === 8 && $$('.mobile-nav__list a').length === 8);
check('mascotte de couverture dans le DOM', Boolean($('.hero__mascot')));
check(
  'grain = dernière feuille chargée',
  [...window.document.querySelectorAll('link[rel="stylesheet"]')].pop().href.includes('grain')
);
check('classes mortes absentes (btn--gold / section--green)', !$('.btn--gold') && !$('.section--green'));

console.log(`\n${passed} réussi(s), ${failed} échec(s).`);
process.exit(failed ? 1 : 0);
