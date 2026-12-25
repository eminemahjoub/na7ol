// Bee Clean — Contact : validation, pré-remplissage, état de succès

import { whatsappLink } from './config.js';

function validTelephone(value) {
  const digits = value.replace(/\D/g, '');
  return /^\+?[0-9][0-9\s().-]{6,}$/.test(value) && digits.length >= 8 && digits.length <= 15;
}

function validEmail(value) {
  return !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function formSummary(form) {
  const data = new FormData(form);
  const lines = [
    'Bonjour Bee Clean 👋',
    `Nom : ${String(data.get('nom') || '').trim()}`,
    `Téléphone : ${String(data.get('telephone') || '').trim()}`
  ];
  const email = String(data.get('email') || '').trim();
  const quartier = String(data.get('quartier') || '').trim();
  const service = String(data.get('service') || '').trim();
  const message = String(data.get('message') || '').trim();
  if (email) lines.push(`Email : ${email}`);
  if (quartier) lines.push(`Quartier : ${quartier}`);
  if (service) lines.push(`Demande : ${service}`);
  if (message) lines.push('', message);
  return lines.join('\n');
}

export function init() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const error = document.querySelector('[data-contact-error]');
  const success = document.querySelector('[data-contact-success]');
  const serviceSelect = form.querySelector('[data-contact-service]');
  const successWhatsapp = document.querySelector('[data-contact-whatsapp]');

  /* Pré-remplissage : boutons « Demander un devis » des panneaux atelier */
  document.querySelectorAll('[data-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wanted = btn.dataset.service;
      if (serviceSelect) {
        const match = [...serviceSelect.options].find((opt) => opt.value === wanted);
        if (match) serviceSelect.value = wanted;
      }
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.querySelector('#contact')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      window.setTimeout(() => {
        const active = document.activeElement;
        if (active === document.body || active === btn) form.querySelector('[name="nom"]')?.focus();
      }, reducedMotion ? 0 : 700);
    });
  });

  /* Soumission : validation locale + confirmation */
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const nom = String(data.get('nom') || '').trim();
    const tel = String(data.get('telephone') || '').trim();
    const email = String(data.get('email') || '').trim();
    const nomOk = nom.length >= 2;
    const telOk = validTelephone(tel);
    const emailOk = validEmail(email);

    const nomInput = form.querySelector('[name="nom"]');
    const telInput = form.querySelector('[name="telephone"]');
    const emailInput = form.querySelector('[name="email"]');
    [
      [nomInput, nomOk],
      [telInput, telOk],
      [emailInput, emailOk]
    ].forEach(([input, valid]) => {
      input?.closest('.field')?.classList.toggle('is-invalid', !valid);
      input?.setAttribute('aria-invalid', String(!valid));
      if (valid) input?.removeAttribute('aria-describedby');
      else input?.setAttribute('aria-describedby', 'contact-error');
    });

    if (!nomOk || !telOk || !emailOk) {
      if (error) error.hidden = false;
      const firstInvalid = !nomOk
        ? form.querySelector('[name="nom"]')
        : !telOk
          ? form.querySelector('[name="telephone"]')
          : form.querySelector('[name="email"]');
      firstInvalid?.focus();
      return;
    }

    if (error) error.hidden = true;
    if (successWhatsapp) successWhatsapp.href = whatsappLink(formSummary(form));
    form.hidden = true;
    if (success) {
      success.hidden = false;
      success.querySelector('h3')?.focus?.();
    }
  });
}
