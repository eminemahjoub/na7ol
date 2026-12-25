// Bee Clean — chiffres du théâtre : valeurs finales rendues dès le HTML
// Le texte n'est pas réécrit en boucle : cela retardait artificiellement le LCP mobile.

const formatter = new Intl.NumberFormat('fr-FR');

export function init() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    if (el.textContent.trim() && el.textContent.trim() !== '0') return;
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    el.textContent = formatter.format(target) + suffix;
  });
}
