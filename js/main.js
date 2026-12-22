// Bee Clean — bootstrap de la page unique
import { init as initReveal } from './reveal.js';
import { init as initCounters } from './counters.js';
import { init as initNav } from './nav.js';
import { init as initParallax } from './parallax.js';
import { init as initDevis } from './devis.js';
import { init as initCompare } from './compare.js';
import { init as initChronique } from './chronique.js';
import { init as initFaq } from './faq.js';
import { init as initContact } from './contact.js';
import { init as initStickyBar } from './stickybar.js';

function boot() {
  initReveal();
  initCounters();
  initNav();
  initParallax();
  initDevis();
  initCompare();
  initChronique();
  initFaq();
  initContact();
  initStickyBar();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
