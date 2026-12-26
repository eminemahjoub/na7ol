// Bee Clean — bootstrap du site corporate
import { init as initNav } from './nav.js';
import { init as initReveal } from './reveal.js';
import { init as initDevis } from './devis.js';
import { init as initFaq } from './faq.js';
import { init as initContact } from './contact.js';
import { initProofSections } from './content.js';

function initHeroVideo() {
  const video = document.querySelector('[data-hero-video]');
  if (!video) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const constrained = Boolean(connection?.saveData) || ['slow-2g', '2g'].includes(connection?.effectiveType || '');
  if (reduced || constrained) {
    video.removeAttribute('autoplay');
    return;
  }

  const loadVideo = () => {
    if (video.dataset.loaded === 'true') return;
    video.dataset.loaded = 'true';

    const sources = [
      [video.dataset.srcWebm, 'video/webm'],
      [video.dataset.srcMp4, 'video/mp4']
    ];
    sources.forEach(([src, type]) => {
      if (!src) return;
      const source = document.createElement('source');
      source.src = src;
      source.type = type;
      video.appendChild(source);
    });

    const markReady = () => video.classList.add('is-ready');
    video.addEventListener('canplay', markReady, { once: true });
    video.load();
    const playPromise = video.play();
    if (playPromise?.catch) {
      playPromise.catch(() => {
        // L'image poster reste visible si la lecture automatique est impossible.
        video.classList.remove('is-ready');
      });
    }
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(loadVideo, { timeout: 1100 });
  } else {
    window.setTimeout(loadVideo, 250);
  }
}

function initFooterYear() {
  document.querySelectorAll('[data-current-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
}

function boot() {
  initFooterYear();
  initNav();
  initHeroVideo();
  initReveal();
  initDevis();
  initFaq();
  initContact();
  initProofSections();
}

boot();
