// Bee Clean — configuration centrale
// ⚠️ Remplacez le numéro et l'URL par les coordonnées réelles de l'atelier.

export const SITE = {
  /** Numéro international sans « + » — sert aux liens wa.me et tel: */
  phoneIntl: '21698412507',
  /** Affichage humain : */
  phoneDisplay: '+216 98 412 507',
  email: 'atelier@beeclean.tn',
  url: 'https://beeclean.tn/',
  /** Message par défaut quand on lance une conversation sans devis : */
  whatsappHello:
    'Bonjour Bee Clean 👋 Je souhaite un devis pour un nettoyage. Pouvez-vous me rappeler ?'
};

/** Construit un lien WhatsApp profond (wa.me) avec message pré-rempli. */
export function whatsappLink(message) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${SITE.phoneIntl}?text=${text}`;
}
