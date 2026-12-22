# Changelog — Bee Clean

Toutes les notables évolutions du site, format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [1.0.0] — 2026-12-22

### Ajouté
- Page unique immersive « L'atelier de la propreté » (15 sections, français fr-TN)
- **Le Devis vivant** : panneau latéral / feuille mobile, lignes typographiées en
  direct, total animé, envoi WhatsApp pré-rempli, rappel sous 24 h
- **La carte des prestations** : 8 prestations à prix fermes avec sélecteurs +/−
- **Avant / Après** : 4 comparateurs glissants (pointeur + clavier)
- **La chronique** : 4 actes épinglés au défilement, repli statique sans JS
- Number theatre (1 200+ · 24 h · 98 %), révélations au défilement, parallaxe hero
- Témoignages en notes manuscrites, FAQ accessible (8 questions), contact Grand Tunis
  avec carte SVG éditoriale
- SEO Grand Tunis : JSON-LD `CleaningService` + `FAQPage`, Open Graph, Twitter Cards,
  sitemap, robots, mots-clès ciblés
- Typographie auto-hébergée Fraunces + Inter (woff2 variables)
- Barre WhatsApp fixe mobile, pilote de devis flottant
- Accessibilité : skip-link, ARIA complet, `prefers-reduced-motion`, replis `noscript`
- Outils : `npm start`, `npm run check` (ancres, ressources, imbrication HTML,
  accolades CSS, JSON-LD)

### Perf
- Photographies recompressées (progressive, 1280 px) : 5,9 Mo → 2,4 Mo
- Mascottes ramenées à 900 px, avatar 320 px pour le devis, icône tactile 180 px
