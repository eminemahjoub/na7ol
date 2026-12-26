# Changelog — Bee Clean

> ⚠️ **DOCUMENT ARCHIVÉ — direction éditoriale rejetée.**
> Ce document décrit l'ancienne direction « Le Journal de l'Atelier »,
> **remplacée** par le redesign corporate « Precision, clarity, trust ».
> Il est conservé pour l'historique uniquement et **ne s'applique pas** au site
> actuel. Documents en vigueur : `README.md`, `IMPLEMENTATION_REPORT.md`,
> `QUALITY_ASSURANCE.md`, `NOTICE.md`.

---


Toutes les notables évolutions du site, format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [2.0.0] — 2026-12-22

Redesign complet « Le Journal de l'Atelier » (8 phases, direction dans
`DESIGN_DIRECTION.md`, système dans `DESIGN_SYSTEM.md`, rapport dans
`IMPLEMENTATION_REPORT.md`).

### Changé
- **Héros « planche coupée »** : photo à 58 % avec filet doré sur la coupe,
  panneau de texte calibré, mascotte en tampon, bandeau théâtral à 25 % de la hauteur
- **En-têtes typés** (folio / menu / règle / noir) + folios §01–§08 sur les sections
- **La Carte réécrite** : menu imprimé, zébrure, filet d'or qui se dessine,
  prix « à la place », angles vifs
- **Témoignages réécrits** : citations éditoriales (`<figure>/<blockquote>/<cite>`),
  guillemet doré débordant, corselet `— Sonia · Lac 2` — les post-it sont retirés
- **Chronique** en salle sombre, compteurs en or, filets blancs
- **Contact** en salle sombre : champs soulignés, succès **honnête**
  (« Votre demande est prête. » + WhatsApp/tel) — la fausse promesse « nous arrivons » disparaît
- **FAQ** : filets 2 px, `+ / −` à angle droit, ouverture sans rebond
- **Palette systématisée** : l'or ne reste que sur composants sanctionnés (kicker,
  filet d'abeille, hexones ≤ 3 systèmes) ; `--cendre` remplace l'or « décoratif »
- **Typo** : 400/500/600/700 uniquement, italique rare, chiffres tabulaires partout
- **Rayons** : none / 2 px / 4 px (le pilule ne survit qu'au skip-link) ;
  **ombres** : 2 jetons seulement ; **zéro** `backdrop-filter`
- **Focus** adaptatif : `#8f6a00` sur clair, `#ffd84d` sur noir ; cibles ≥ 44 px
- **Points de rupture** consolidés : 34 · 48 · 60 · 75 + 2 exceptions documentées
- **Footer** : badges sans boîte, mentions légales **réelles** (éditeur, email,
  téléphone) + confidentialité exacte — les liens `#` morts disparaissent
- `nav.js` : le menu mobile suit désormais le menu desktop (Témoignages dedans)

### Ajouté
- `css/grain.css` (18ᵉ, dernier) : grain de papier 5 %, désactivable en
  `prefers-reduced-data`
- `css/motion.css` : « Registre des gestes » — un geste propre par section,
  réduit `transform` au strict nécessaire
- 10 assertions « contrat du redesign » dans `scripts/smoke.mjs` (32 au total)
- Livrables : `WEBSITE_AUDIT.md`, `COMPETITOR_RESEARCH.md`, `DESIGN_DIRECTION.md`,
  `DESIGN_SYSTEM.md`, `REDESIGN_PLAN.md`, `IMPLEMENTATION_REPORT.md`,
  `QUALITY_ASSURANCE.md`

### Perf
- Hero en `srcset` WebP : **485 KB → 57 KB** (mobile) / **110 KB** (desktop),
  `sizes` aligné sur la coupe à 60 rem
- Suppression du méta `keywords` (sans effet SEO) et des CSS mortes
  (rayons m/l, classes green, glow, hex-corner)

## [1.1.0] — 2026-12-22

### Changé
- **Palette « peau d'abeille »** : les surfaces vert forêt deviennent un noir
  profond (`#161616` / `#0B0B0B`), les accents miel deviennent un jaune
  d'abeille vif (`#F9BE00` / `#FFD84D`), l'encre passe à un noir neutre
  (`#171717`) — noir et jaune comme l'abeille
- Ombres, voiles photo, filets et dégradés repassés en nuances neutres
- Favicon, `theme-color`, manifeste et carte du Grand Tunis raccordés
- Contraste renforcé : petit texte ambre foncé (`#8F6A00`) sur papier,
  jaune clair (`#FFD84D`) sur fonds noirs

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
