// Bee Clean — estimation rapide à la carte
// Aucune promesse automatique : le total reste indicatif et la demande part vers WhatsApp.
import { SITE, whatsappLink } from './config.js';

const formatNumber = new Intl.NumberFormat('fr-TN');

export function init() {
  const root = document.querySelector('[data-devis]');
  if (!root) return;

  const linesEl = root.querySelector('[data-devis-lines]');
  const emptyEl = root.querySelector('[data-devis-empty]');
  const totalEl = root.querySelector('[data-devis-total]');
  const totalLabelEl = root.querySelector('[data-devis-total-label]');
  const waBtn = root.querySelector('[data-devis-whatsapp]');
  const statusEl = root.querySelector('[data-devis-status]');

  const entries = new Map();
  const quantities = new Map();

  function pluralForm(entry, quantity) {
    return quantity > 1 ? entry.plural : entry.unit;
  }

  function lineText(entry, quantity) {
    const total = quantity * entry.price;
    if (entry.qtyfmt === 'count') {
      return `${entry.label} ${quantity} ${pluralForm(entry, quantity)} × ${formatNumber.format(entry.price)} DT = ${formatNumber.format(total)} DT`;
    }
    if (entry.qtyfmt === 'noun') {
      return `${entry.label} : ${quantity} ${pluralForm(entry, quantity)} × ${formatNumber.format(entry.price)} DT = ${formatNumber.format(total)} DT`;
    }
    const base = `${entry.label} — ${entry.from ? 'à partir de ' : ''}${formatNumber.format(total)} DT`;
    return quantity > 1 ? `${base} × ${quantity}` : base;
  }

  function setQuantity(key, quantity, focusSelector = '') {
    quantities.set(key, Math.max(0, Math.min(99, quantity)));
    update();
    if (focusSelector) {
      document.querySelector(focusSelector)?.focus();
    }
  }

  function renderLine(entry, quantity) {
    const li = document.createElement('li');
    li.className = 'estimate__line';
    li.dataset.key = entry.key;

    const text = document.createElement('span');
    text.className = 'estimate__line-text';
    text.textContent = lineText(entry, quantity);

    if (entry.from) {
      const small = document.createElement('small');
      small.className = 'estimate__line-from';
      small.textContent = `Fourchette affichée : ${entry.fromLabel} DT — tarif confirmé par devis`;
      text.appendChild(small);
    } else {
      const small = document.createElement('small');
      small.className = 'estimate__line-from';
      small.textContent = entry.qtyfmt === 'flat' ? 'Tarif indicatif confirmé par devis' : `Taux indicatif par ${entry.unit}`;
      text.appendChild(small);
    }

    const controls = document.createElement('span');
    controls.className = 'estimate__line-qty';
    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '−';
    minus.setAttribute('aria-label', `Diminuer la quantité — ${entry.label}`);
    const count = document.createElement('span');
    count.textContent = String(quantity);
    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.setAttribute('aria-label', `Augmenter la quantité — ${entry.label}`);
    controls.append(minus, count, plus);

    minus.addEventListener('click', () => {
      setQuantity(entry.key, (quantities.get(entry.key) || 0) - 1);
    });
    plus.addEventListener('click', () => {
      setQuantity(entry.key, (quantities.get(entry.key) || 0) + 1);
    });

    li.append(text, controls);
    return li;
  }

  function update() {
    if (!linesEl || !totalEl) return;

    entries.forEach((entry, key) => {
      const quantity = quantities.get(key) || 0;
      const row = entry.row;
      const output = row?.querySelector('[data-qty-value]');
      if (output) {
        output.textContent = String(quantity);
        output.classList.toggle('is-zero', quantity === 0);
      }
      row?.classList.toggle('is-active', quantity > 0);
    });

    linesEl.replaceChildren();
    const active = [];
    entries.forEach((entry, key) => {
      const quantity = quantities.get(key) || 0;
      if (quantity > 0) {
        active.push({ entry, quantity });
        linesEl.appendChild(renderLine(entry, quantity));
      }
    });

    if (emptyEl) emptyEl.hidden = active.length > 0;

    const totals = active.reduce(
      (acc, { entry, quantity }) => {
        acc.total += quantity * entry.price;
        acc.hasFrom ||= Boolean(entry.from);
        return acc;
      },
      { total: 0, hasFrom: false }
    );

    totalEl.textContent = `${formatNumber.format(totals.total)} DT`;
    if (totalLabelEl) totalLabelEl.textContent = totals.hasFrom ? 'Total à partir de' : 'Total estimé';

    if (statusEl) {
      statusEl.textContent = active.length
        ? `Estimation : ${active.length} prestation${active.length > 1 ? 's' : ''}, ${totals.hasFrom ? 'à partir de ' : ''}${formatNumber.format(totals.total)} DT.`
        : 'Estimation vide.';
    }

    const genericMessage = whatsappLink(SITE.whatsappHello);
    if (waBtn) {
      if (!active.length) {
        waBtn.href = genericMessage;
      } else {
        const lines = active.map(({ entry, quantity }) => `• ${lineText(entry, quantity)}`);
        const message = [
          'Bonjour Bee Clean,',
          'Je souhaite une demande de devis pour les prestations suivantes :',
          ...lines,
          '',
          `Total indicatif : ${totals.hasFrom ? 'à partir de ' : ''}${formatNumber.format(totals.total)} DT`,
          'Merci de me confirmer le tarif, les disponibilités et les modalités de la prestation.'
        ].join('\n');
        waBtn.href = whatsappLink(message);
      }
    }

    document.querySelectorAll('[data-sticky-whatsapp]').forEach((link) => {
      link.href = active.length && waBtn?.href ? waBtn.href : genericMessage;
    });
  }

  document.querySelectorAll('[data-item]').forEach((row) => {
    const key = row.dataset.key;
    if (!key) return;
    const entry = {
      key,
      price: Number(row.dataset.price),
      unit: row.dataset.unit || 'unité',
      plural: row.dataset.plural || row.dataset.unit || 'unités',
      qtyfmt: row.dataset.qtyfmt || 'flat',
      label: row.dataset.label || row.querySelector('h3')?.textContent.trim() || key,
      from: Boolean(row.dataset.from),
      fromLabel: row.dataset.from || '',
      row
    };
    entries.set(key, entry);
    quantities.set(key, 0);

    row.querySelector('[data-qty-inc]')?.addEventListener('click', () => {
      setQuantity(key, (quantities.get(key) || 0) + 1);
    });
    row.querySelector('[data-qty-dec]')?.addEventListener('click', () => {
      setQuantity(key, (quantities.get(key) || 0) - 1);
    });
  });

  update();
}
