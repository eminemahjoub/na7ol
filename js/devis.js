// Bee Clean — Le Devis vivant (état, lignes, total)
// Les lignes s'écrivent en direct à mesure que le visiteur compose son devis.

import { SITE, whatsappLink } from './config.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = new Intl.NumberFormat('fr-FR');

const items = new Map(); // clé → méta (lue dans le DOM, #carte)
const qty = new Map(); // clé → quantité
const lines = new Map(); // clé → <li> monté

let root;
let linesEl;
let emptyEl;
let totalEl;
let totalLabelEl;
let pillEl;
let pillCountEl;
let pillTotalEl;
let whatsappEl;
let callbackWhatsappEl;
let subtitleEl;
let state = 'docked-out';
let openerEl = null;

/* ---------- Lecture de la carte ---------- */

function readCarte() {
  document.querySelectorAll('[data-item]').forEach((li) => {
    const key = li.dataset.key;
    items.set(key, {
      key,
      label: li.dataset.label,
      price: Number(li.dataset.price),
      qtyfmt: li.dataset.qtyfmt || 'flat',
      unit: li.dataset.unit || 'pièce',
      plural: li.dataset.plural || li.dataset.unit || 'pièces',
      from: Boolean(li.dataset.from),
      row: li
    });
    qty.set(key, 0);
  });
}

/* ---------- Texte d'une ligne ---------- */

function pluralForm(meta, n) {
  return n > 1 ? meta.plural : meta.unit;
}

function lineText(meta, n) {
  const total = meta.price * n;
  if (meta.qtyfmt === 'count') {
    return `${meta.label} ${n} ${pluralForm(meta, n)} × ${meta.price} DT = ${fmt.format(total)} DT`;
  }
  if (meta.qtyfmt === 'noun') {
    return `${meta.label} : ${n} ${pluralForm(meta, n)} × ${meta.price} DT = ${fmt.format(total)} DT`;
  }
  const base = `${meta.label} — ${meta.from ? 'à partir de ' : ''}${fmt.format(total)} DT`;
  return n > 1 ? `${base} × ${n}` : base;
}

/* ---------- Construction d'une ligne ---------- */

function typeInto(span, text) {
  if (REDUCED) {
    span.textContent = text;
    return;
  }
  span.textContent = '';
  span.classList.add('is-typing');
  let i = 0;
  const step = Math.max(10, Math.min(24, 700 / Math.max(text.length, 1)));
  const tick = () => {
    i += 1;
    span.textContent = text.slice(0, i);
    if (i < text.length) {
      span.dataset.timer = String(window.setTimeout(tick, step));
    } else {
      span.classList.remove('is-typing');
    }
  };
  tick();
}

function buildLine(meta, n) {
  const li = document.createElement('li');
  li.className = 'devis__line';
  li.dataset.key = meta.key;

  const text = document.createElement('span');
  text.className = 'devis__line-text';
  li.appendChild(text);

  if (meta.from) {
    const note = document.createElement('span');
    note.className = 'devis__line-from';
    note.textContent = 'tarif confirmé à la visite';
    li.appendChild(note);
  }

  const stepper = document.createElement('span');
  stepper.className = 'devis__line-qty';
  stepper.innerHTML =
    '<button type="button" data-line-dec>−</button>' +
    `<span data-line-count>${n}</span>` +
    '<button type="button" data-line-inc>+</button>';
  stepper.querySelector('[data-line-dec]')?.setAttribute('aria-label', `Diminuer la quantité — ${meta.label}`);
  stepper.querySelector('[data-line-inc]')?.setAttribute('aria-label', `Augmenter la quantité — ${meta.label}`);
  li.appendChild(stepper);

  linesEl.appendChild(li);
  lines.set(meta.key, li);
  typeInto(text, lineText(meta, n));
  return li;
}

function updateLine(meta, n) {
  const li = lines.get(meta.key);
  if (!li) return;
  const span = li.querySelector('.devis__line-text');
  const next = lineText(meta, n);
  // une frappe en cours est remplacée proprement par le texte final
  if (span.classList.contains('is-typing')) {
    window.clearTimeout(Number(span.dataset.timer));
    span.classList.remove('is-typing');
  }
  if (span.textContent !== next) {
    span.textContent = next;
    if (!REDUCED) {
      span.animate?.(
        [{ opacity: 0.25, transform: 'translateY(-2px)' }, { opacity: 1, transform: 'none' }],
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
  }
  const count = li.querySelector('[data-line-count]');
  if (count && count.textContent !== String(n)) {
    count.textContent = String(n);
    if (!REDUCED) {
      count.animate?.(
        [{ transform: 'scale(1.35)', color: '#b8862c' }, { transform: 'scale(1)' }],
        { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
  }
}

function removeLine(key) {
  const li = lines.get(key);
  if (!li) return;
  lines.delete(key);
  const anim = li.animate?.(
    [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-0.5rem)' }],
    { duration: 240, easing: 'ease-in' }
  );
  if (anim && !REDUCED) {
    anim.finished.catch(() => {}).then(() => li.remove());
  } else {
    anim?.cancel?.();
    li.remove();
  }
}

/* ---------- Synchro carte ↔ devis ---------- */

function syncRow(meta, n) {
  if (!meta.row) return;
  meta.row.classList.toggle('is-active', n > 0);
  const out = meta.row.querySelector('[data-qty-value]');
  if (out) {
    out.textContent = String(n);
    out.classList.toggle('is-zero', n === 0);
  }
}

function activeItems() {
  return [...items.values()].filter((meta) => (qty.get(meta.key) || 0) > 0);
}

function grandTotal() {
  return activeItems().reduce((sum, meta) => sum + meta.price * qty.get(meta.key), 0);
}

/* ---------- Total animé ---------- */

function animateTotal(from, to) {
  if (REDUCED || from === to) {
    totalEl.textContent = `${fmt.format(to)} DT`;
    return;
  }
  let t0 = null; // horloge ancrée sur la première image reçue
  const duration = 550;
  const tick = (now) => {
    if (t0 === null) t0 = now;
    const p = Math.min(Math.max((now - t0) / duration, 0), 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const value = Math.round(from + (to - from) * eased);
    totalEl.textContent = `${fmt.format(value)} DT`;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function updateTotal() {
  const from = Number((totalEl.textContent || '0').replace(/[^\d]/g, '')) || 0;
  const to = grandTotal();
  animateTotal(from, to);

  const anyFrom = activeItems().some((meta) => meta.from);
  if (totalLabelEl) {
    totalLabelEl.textContent = anyFrom ? 'Total à partir de' : 'Total estimé';
  }

  // Une seule annonce par changement — pas de frappe caractère par caractère
  // pour les lecteurs d'écran.
  const status = document.querySelector('[data-devis-status]');
  if (status) {
    const count = activeItems().length;
    status.textContent = count
      ? `Devis : ${count} prestation${count > 1 ? 's' : ''}, ${anyFrom ? 'à partir de ' : ''}${fmt.format(to)} DT.`
      : 'Devis vide.';
  }
}

/* ---------- Pilote mobile ---------- */

function updatePill() {
  if (!pillEl) return;
  const count = activeItems().reduce((sum, meta) => sum + qty.get(meta.key), 0);
  const show = count > 0 && state === 'docked-out';
  pillEl.hidden = !show;
  if (pillCountEl) pillCountEl.textContent = String(count);
  if (pillTotalEl) pillTotalEl.textContent = `${fmt.format(grandTotal())} DT`;
  if (pillLabel()) pillLabel().textContent = count > 0 ? 'Voir le devis' : 'Composer mon devis';
}

function pillLabel() {
  return pillEl?.querySelector('.devis-pill__label');
}

/* ---------- État vide / sous-titre ---------- */

function syncEmpty() {
  if (!emptyEl) return;
  emptyEl.hidden = lines.size > 0;
}

function setSubtitle(text) {
  if (subtitleEl) subtitleEl.textContent = text;
}

/* ---------- Changement de quantité ---------- */

function setQty(key, next) {
  const meta = items.get(key);
  if (!meta) return;
  const n = Math.max(0, Math.min(99, next));
  if (n === qty.get(key)) return;
  qty.set(key, n);

  if (n === 0) {
    removeLine(key);
  } else if (!lines.has(key)) {
    buildLine(meta, n);
  } else {
    updateLine(meta, n);
  }

  syncRow(meta, n);
  syncEmpty();
  updateTotal();
  updatePill();
  refreshWhatsapp();
}

/* ---------- Entrées sorties ---------- */

function bindCarte() {
  items.forEach((meta) => {
    const row = meta.row;
    if (!row) return;
    syncRow(meta, 0);
    row.querySelector('[data-qty-inc]')?.addEventListener('click', () => {
      setQty(meta.key, (qty.get(meta.key) || 0) + 1);
    });
    row.querySelector('[data-qty-dec]')?.addEventListener('click', () => {
      setQty(meta.key, (qty.get(meta.key) || 0) - 1);
    });
  });
}

function bindDevisLines() {
  linesEl?.addEventListener('click', (event) => {
    const li = event.target.closest('[data-key]');
    if (!li) return;
    const key = li.dataset.key;
    if (event.target.closest('[data-line-inc]')) {
      setQty(key, (qty.get(key) || 0) + 1);
    } else if (event.target.closest('[data-line-dec]')) {
      setQty(key, (qty.get(key) || 0) - 1);
    }
  });
}

/* ---------- Ouverture / fermeture ---------- */

function isMobile() {
  return window.matchMedia('(max-width: 63.99rem)').matches;
}

function setState(next) {
  state = next;
  root?.setAttribute('data-state', next);
  const open = next !== 'docked-out';
  if (root) root.inert = !open;
  const expanded = next === 'docked';
  const toggle = document.querySelector('[data-devis-toggle]');
  toggle?.setAttribute('aria-expanded', String(expanded));
  toggle?.setAttribute('aria-label', expanded ? 'Réduire le devis' : 'Ouvrir le devis');
  document.body.classList.toggle('devis-sheet-open', isMobile() && open);
  if (isMobile() && open) {
    root?.setAttribute('role', 'dialog');
    root?.setAttribute('aria-modal', 'true');
  } else {
    root?.removeAttribute('role');
    root?.removeAttribute('aria-modal');
  }
  updatePill();
}

/* ---------- Vues : lignes ↔ rappel 24 h ---------- */

function validTelephone(value) {
  const digits = value.replace(/\D/g, '');
  return /^\+?[0-9][0-9\s().-]{6,}$/.test(value) && digits.length >= 8 && digits.length <= 15;
}

function showView(name) {
  root?.querySelectorAll('[data-devis-view]').forEach((view) => {
    view.hidden = view.dataset.devisView !== name;
  });
  setSubtitle(name === 'callback' ? 'Rappel sous 24 h' : 'Estimation en direct');
}

function bindViews() {
  const callbackBtn = root?.querySelector('[data-devis-callback]');
  const form = root?.querySelector('[data-devis-callback-form]');
  const success = root?.querySelector('[data-devis-callback-success]');
  callbackWhatsappEl = root?.querySelector('[data-devis-callback-whatsapp]');

  callbackBtn?.addEventListener('click', () => {
    showView('callback');
    root?.querySelector('[data-devis-view="callback"] input')?.focus();
  });

  root?.querySelectorAll('[data-devis-back]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showView('lines');
      if (form && success) {
        form.hidden = false;
        success.hidden = true;
        form.reset();
      }
    });
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const nom = String(data.get('nom') || '').trim();
    const tel = String(data.get('telephone') || '').trim();
    const valid = form.querySelector('[name="nom"]');
    const validTel = form.querySelector('[name="telephone"]');
    const nomOk = nom.length >= 2;
    const telOk = validTelephone(tel);
    valid?.closest('.field')?.classList.toggle('is-invalid', !nomOk);
    validTel?.closest('.field')?.classList.toggle('is-invalid', !telOk);
    valid?.setAttribute('aria-invalid', String(!nomOk));
    validTel?.setAttribute('aria-invalid', String(!telOk));
    if (!nomOk || !telOk) {
      (!nomOk ? valid : validTel)?.focus();
      return;
    }
    if (callbackWhatsappEl) {
      callbackWhatsappEl.href = whatsappLink(callbackMessage(nom, tel));
    }
    form.hidden = true;
    if (success) {
      success.hidden = false;
      success.focus();
    }
  });
}

/* ---------- Fermeture : Échap, clic extérieur ---------- */

function bindDismiss() {
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state !== 'docked-out') {
      closeDevis();
      return;
    }

    if (event.key !== 'Tab' || !isMobile() || state === 'docked-out' || !root) return;
    const focusable = [...root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])')]
      .filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !focusable.includes(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !focusable.includes(active))) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (!isMobile() || state === 'docked-out') return;
    if (event.target.closest('[data-devis]') || event.target.closest('[data-devis-pill]')) return;
    if (event.target.closest('[data-open-devis]')) return;
    closeDevis();
  });
}

function openDevis(opener = null) {
  openerEl = opener || document.activeElement;
  setState('docked');
  window.setTimeout(() => {
    if (state !== 'docked-out') root?.querySelector('[data-devis-toggle]')?.focus();
  }, isMobile() ? 320 : 60);
}

function closeDevis() {
  setState('docked-out');
  if (openerEl?.isConnected) openerEl.focus();
}

function toggleDevis() {
  if (state === 'docked-out') openDevis();
  else if (isMobile()) closeDevis();
  else setState(state === 'minimized' ? 'docked' : 'minimized');
}

/* ---------- Lien WhatsApp (mise à jour simple ici) ---------- */

function devisMessage() {
  const parts = activeItems().map((meta) => `• ${lineText(meta, qty.get(meta.key))}`);
  if (!parts.length) return SITE.whatsappHello;
  const total = grandTotal();
  const anyFrom = activeItems().some((meta) => meta.from);
  return [
    'Bonjour Bee Clean 👋',
    'Je souhaite un devis pour :',
    ...parts,
    '—',
    `${anyFrom ? 'Total à partir de' : 'Total estimé'} : ${fmt.format(total)} DT`,
    'Pouvez-vous me confirmer ce tarif ?'
  ].join('\n');
}

function callbackMessage(nom, tel) {
  const parts = activeItems().map((meta) => `• ${lineText(meta, qty.get(meta.key))}`);
  const message = [
    'Bonjour Bee Clean 👋',
    'Je souhaite être rappelé sous 24 h.',
    `Nom : ${nom}`,
    `Téléphone : ${tel}`
  ];
  if (parts.length) {
    const total = grandTotal();
    const anyFrom = activeItems().some((meta) => meta.from);
    message.push(
      '',
      'Mon devis en cours :',
      ...parts,
      '—',
      `${anyFrom ? 'Total à partir de' : 'Total estimé'} : ${fmt.format(total)} DT`
    );
  }
  return message.join('\n');
}

function refreshWhatsapp() {
  if (whatsappEl) whatsappEl.href = whatsappLink(devisMessage());
}

/* ---------- Initialisation ---------- */

export function init() {
  root = document.querySelector('[data-devis]');
  if (!root) return;

  linesEl = root.querySelector('[data-devis-lines]');
  emptyEl = root.querySelector('[data-devis-empty]');
  totalEl = root.querySelector('[data-devis-total]');
  totalLabelEl = totalEl?.previousElementSibling;
  subtitleEl = root.querySelector('[data-devis-subtitle]');
  pillEl = document.querySelector('[data-devis-pill]');
  pillCountEl = document.querySelector('[data-devis-pill-count]');
  pillTotalEl = document.querySelector('[data-devis-pill-total]');
  whatsappEl = root.querySelector('[data-devis-whatsapp]');

  readCarte();
  bindCarte();
  bindDevisLines();
  bindViews();
  bindDismiss();
  syncEmpty();
  refreshWhatsapp();

  // Les entrées WhatsApp génériques portent le message d'accueil.
  document.querySelectorAll('[data-sticky-whatsapp]').forEach((link) => {
    link.href = whatsappLink(SITE.whatsappHello);
  });

  document.querySelectorAll('[data-open-devis]').forEach((btn) => {
    btn.addEventListener('click', () => openDevis(btn));
  });
  document.querySelector('[data-devis-toggle]')?.addEventListener('click', toggleDevis);
  pillEl?.addEventListener('click', () => openDevis(pillEl));

  const mobileViewport = window.matchMedia('(max-width: 63.99rem)');
  const syncSheetLock = () => {
    setState(state);
  };
  if (mobileViewport.addEventListener) mobileViewport.addEventListener('change', syncSheetLock);
  else mobileViewport.addListener?.(syncSheetLock);

  updatePill();
}
