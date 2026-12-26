// Bee Clean — configuration centrale
// ⚠️ Coordonnées reprises du projet existant. À confirmer par Bee Clean avant production.

export const SITE = {
  /** Numéro international sans « + » — utilisé pour wa.me et tel: */
  phoneIntl: '21698412507',
  phoneDisplay: '+216 98 412 507',
  email: 'atelier@beeclean.tn',
  url: 'https://beeclean.tn/',
  serviceArea: 'Grand Tunis, Tunisie',
  whatsappHello:
    'Bonjour Bee Clean, je souhaite demander un devis pour une prestation de nettoyage.'
};

/** Construit un lien WhatsApp profond (wa.me) avec message pré-rempli. */
export function whatsappLink(message) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${SITE.phoneIntl}?text=${text}`;
}
