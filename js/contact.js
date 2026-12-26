// Bee Clean — demande de devis : validation honnête puis transfert WhatsApp
// Le formulaire ne prétend jamais avoir envoyé automatiquement une demande.
import { whatsappLink } from './config.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9][0-9\s().-]{5,19}$/;

export function init() {
  const form = document.querySelector('[data-contact-form]');
  const success = document.querySelector('[data-contact-success]');
  const waLink = document.querySelector('[data-contact-whatsapp]');
  const editBtn = document.querySelector('[data-quote-edit]');
  const globalError = document.querySelector('[data-contact-error]');
  if (!form || !success) return;

  const controls = {
    name: form.querySelector('#quote-name'),
    phone: form.querySelector('#quote-phone'),
    email: form.querySelector('#quote-email'),
    clientType: form.querySelector('#quote-client-type'),
    service: form.querySelector('#quote-service'),
    city: form.querySelector('#quote-city'),
    message: form.querySelector('#quote-message'),
    honeypot: form.querySelector('#quote-company')
  };

  function errorFor(control) {
    if (!control?.id) return null;
    return form.querySelector(`#${control.id}-error`);
  }

  function setInvalid(control, message = '') {
    const error = errorFor(control);
    const field = control?.closest('.field');
    if (!control || !error || !field) return;
    if (message) {
      field.classList.add('is-invalid');
      control.setAttribute('aria-invalid', 'true');
      control.setAttribute('aria-describedby', error.id);
      error.textContent = message;
      error.hidden = false;
    } else {
      field.classList.remove('is-invalid');
      control.removeAttribute('aria-invalid');
      control.removeAttribute('aria-describedby');
      error.textContent = '';
      error.hidden = true;
    }
  }

  function validate() {
    const failures = [];
    const check = (control, valid, message) => {
      setInvalid(control, valid ? '' : message);
      if (!valid) failures.push(control);
    };

    const name = controls.name?.value.trim() || '';
    const phone = controls.phone?.value.trim() || '';
    const email = controls.email?.value.trim() || '';
    const city = controls.city?.value.trim() || '';
    const message = controls.message?.value.trim() || '';

    check(controls.name, name.length >= 2, 'Indiquez votre nom complet.');
    check(controls.phone, PHONE_RE.test(phone), 'Indiquez un numéro de téléphone valide.');
    check(controls.email, !email || EMAIL_RE.test(email), 'Indiquez une adresse e-mail valide ou laissez le champ vide.');
    check(controls.clientType, Boolean(controls.clientType?.value), 'Choisissez votre type de client.');
    check(controls.service, Boolean(controls.service?.value), 'Choisissez un type de prestation.');
    check(controls.city, city.length >= 2, 'Indiquez votre ville.');
    check(controls.message, message.length >= 10, 'Décrivez brièvement votre besoin.');

    if (controls.honeypot?.value) failures.push(form);

    return failures;
  }

  function selectedContactMethod() {
    return form.querySelector('input[name="contactPref"]:checked')?.value || 'WhatsApp';
  }

  function buildMessage() {
    const lines = [
      'Bonjour Bee Clean,',
      'Je souhaite demander un devis.',
      '',
      `Nom complet : ${controls.name.value.trim()}`,
      `Téléphone : ${controls.phone.value.trim()}`,
      `E-mail : ${controls.email.value.trim() || 'Non renseigné'}`,
      `Type de client : ${controls.clientType.value}`,
      `Type de prestation : ${controls.service.value}`,
      `Ville : ${controls.city.value.trim()}`,
      `Contact préféré : ${selectedContactMethod()}`,
      '',
      'Description du besoin :',
      controls.message.value.trim()
    ];
    return lines.join('\n');
  }

  function showSuccess() {
    form.hidden = true;
    success.hidden = false;
    success.focus();
    if (!REDUCED) {
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function showForm() {
    success.hidden = true;
    form.hidden = false;
    controls.name?.focus();
  }

  Object.values(controls).forEach((control) => {
    if (!control || control === controls.honeypot) return;
    const clear = () => setInvalid(control, '');
    control.addEventListener('input', clear);
    control.addEventListener('change', clear);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const failures = validate();
    if (failures.length) {
      if (globalError) {
        globalError.hidden = false;
        globalError.textContent = 'Certains champs doivent être corrigés avant de préparer votre demande.';
      }
      const first = failures.find((node) => node instanceof HTMLElement && node !== form);
      first?.focus();
      return;
    }

    if (globalError) globalError.hidden = true;
    if (waLink) waLink.href = whatsappLink(buildMessage());
    showSuccess();
  });

  editBtn?.addEventListener('click', showForm);

  /* — CTA des services : préfille la prestation puis conduit au formulaire — */
  document.querySelectorAll('[data-service]').forEach((button) => {
    button.addEventListener('click', () => {
      const serviceName = button.dataset.service;
      if (controls.service) {
        controls.service.value = serviceName;
        setInvalid(controls.service, '');
      }
      const contact = document.getElementById('contact');
      if (contact) {
        contact.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
      }
      window.setTimeout(() => controls.name?.focus({ preventScroll: true }), REDUCED ? 0 : 500);
    });
  });
}
