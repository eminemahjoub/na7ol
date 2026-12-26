# WEBSITE_AUDIT — Bee Clean · L'atelier de la propreté

> ⚠️ **DOCUMENT ARCHIVÉ — direction éditoriale rejetée.**
> Ce document décrit l'ancienne direction « Le Journal de l'Atelier »,
> **remplacée** par le redesign corporate « Precision, clarity, trust ».
> Il est conservé pour l'historique uniquement et **ne s'applique pas** au site
> actuel. Documents en vigueur : `README.md`, `IMPLEMENTATION_REPORT.md`,
> `QUALITY_ASSURANCE.md`, `NOTICE.md`.

---


> **Phase 1** du programme de transformation UI/UX.
> **Périmètre inspecté :** page unique `index.html` (1 334 lignes), 17 feuilles de style (2 785 lignes),
> 12 modules JS (618 lignes), assets (18 images, 3 polices), `site.webmanifest`, `robots.txt`,
> `sitemap.xml`, JSON-LD, OG/Twitter, CI.
> **Méthode :** inspection code-source complète (HTML/CSS/JS/ressources), analyse pixel des assets,
> exécution des passerelles automatisées (`npm run check`, `npm run check:js`, `npm test`).
> Aucun navigateur n'est disponible dans l'environnement de build : les vérifications visuelles
> sont donc instrumentées par le code et les tests — jamais affirmées sans exécution.
> **Date :** 2026-12-24 · **Base :** `d443b5a` (main après PR #2).

---

## 0. État de santé de départ (mesuré)

| Passerelle | Résultat |
|---|---|
| `npm run check` | ✓ 36 ids, 29 ancres, 41 ressources, 18 images — HTML sain |
| `npm run check:js` | ✓ 12 modules + 2 scripts syntaxe valides |
| `npm test` (jsdom, 22 assertions) | ✓ 22 réussi(s), 0 échec(s) |

Aucune passerelle n'est cassée à l'entrée du chantier. Toute transformation devra les maintenir vertes
à chaque jalon.

---

## 1. Identité visuelle & positionnement

**Ce qui existe :** une identité à déjà du caractère — noir d'abeille `#161616`, jaune miel
`#F9BE00`, papier `#FAF8F4`, serif **Fraunces** en italique pour l'édition, **Inter** pour le texte,
motif alvéolaire (hexagones) répété, mascotte gantée, badges ronds de logo. Le positionnement
« L'atelier de la propreté » — maison de métier, pas « startup du nettoyage » — est clair et tenu
dans la copie.

**Forces :**
- La voix éditoriale française est réelle et cohérente : « La preuve, pas la promesse. »,
  « Quatre principes, sans astérisque. », « Le menu de l'atelier. » — zéro jargon, ton maison.
- L'identité noir/jaune est désormais déclinée partout (palette, favicon, theme-color, icons).
- Les 6 assets de marque fournis sont réellement intégrés (header, hero, footer, iOS, JSON-L faiblesse :** le hero reste une **photo plein-cadre + voile + titre centré + deux boutons + trois chiffres** — la grammaire « template » la plus répandue du web. La mascotte et l'eyebrow hexagonal
  nuancent, mais la composition n'est pas encore *originale*.

---

## 2. Structure de la page & hiérarchie

Ordre réel des sections (commentaires HTML 1→9) :

| # | Section | Fond | Rôle conversion |
|---|---|---|---|
| 1 | Hero | photo | comprendre + agir (devis / atelier) |
| 2 | La carte (8 lignes chiffrées + sélecteurs qté) | papier | **cœur commercial** — composition de devis |
| 3 | Avant/Après (4 comparateurs) | papier dim | preuve |
| 4 | L'atelier (3 panneaux devis) | papier | services hors-carte |
| 5 | Engagements (4 principes) | noir | réassurance |
| 6 | La chronique (4 actes épinglés) | noir | méthode |
| 7 | Témoignages (5 notes) | papier | preuve sociale |
| 8 | FAQ (8 questions) | papier dim | lever les objections |
| 9 | Contact (formulaire + carte Grand Tunis) | noir | capture |
| — | Footer / Devis latéral / Pilote mobile / Barre fixe | noir | rappel constant |

**Diagnostic :** la séquence est logique (promesse → prix → preuve → méthode → objections → capture)
et le Devis vivant est un mécanisme de conversion réellement différenciant. **Le défaut structurel
dominant est la monotonie d'en-tête :** 8 sections ouvrent sur exactement le même triptyque
`kicker + section-title + section-lede` (identique en markup, en styles, en espacement), avec seule
l'alternance gauche/center comme variation. Sur une page de 9 sections, c'est la répétition la plus
visible du site.

---

## 3. Navigation & UX

- **Header :** logo (swap clair/sombre selon l'état), 7 liens d'ancrage, téléphone, CTA devis,
  bascule mobile. `is-solid` au scroll, menu plein écran en mobile avec garde-fous `hidden` +
  double-rAF (bug corrigé précédemment).
- **Ancre active** (`aria-current`) au fil du scroll — correct.
- **Barre fixe mobile** (WhatsApp + promesse 24 h) + **pilote devis** au-dessus : bon rappel
  persistant, jamais en conflit (offsets négociés).
- **Devis latéral :** docké hors-écran → ouverture, réduction, vue callback, état vide avec
  mascotte. Compteur/pilote mobile cohérents.
- **Points faibles :**
  - Le menu mobile liste 8 entrées contre 7 au desktop (Témoignages absent du desktop) —
    désynchronisation mineure mais réelle de l'information architecturale.
  - Aucun retour visuel de « où je suis » dans le menu mobile (pas d'aria-current dans le panneau).
  - Le scroll-hint du hero pointe vers `#carte` (bon) mais le hero ne propose aucun ancrage
    vers la preuve (Avant/Après) — le 2e levier de confiance est plus bas que le 2e CTA.

---

## 4. Typographie

- **Couplage :** Fraunces (display, italique de emphase) + Inter (texte) — excellent choix,
  cohérent « atelier éditorial », auto-hébergé (3 woff2, `font-display: swap`, preloads).
- **Échelle :** 8 paliers `clamp()` (`--step--1` → `--step-6`) — fluide, sans rupture.
- **Défauts :**
  1. **Poids ad hoc :** 16 valeurs distinctes détectées (430, 460, 480, 540, 550, 560, 580, 590,
     620, 650…). Aucune échelle de poids définie — chaque composant invente le sien.
     Résultat : surfaces éditoriales qui « frôlent » sans s'aligner.
  2. `h1–h4` figés à `560`, `strong` à `620` : la hiérarchie forte passe par des valeurs
     intermédiaires difficiles à distinguer.
  3. Italic partout sur les `em` de titres — joli, mais devenu systématique (8 titres de section
     sur 8) : l'italique ne marque plus une intention, il fait partie du décor.

---

## 5. Palette & cohérence couleur

Tokens actuels (post-re-theme) : `--green: #161616` (noir), `--green-deep: #0b0b0b`,
`--green-soft: #7a5c00`, `--gold: #f9be00`, `--gold-bright: #ffd84d`, `--gold-deep: #8f6a00`,
papiers `#faf8f4 / #f2efe7 / #f7f1e3`, `--ink: #171717`, `--whatsapp: #25d366`.

- **Cohérence :** la règle noir/jaune est tenue partout ; contrastes AA vérifiables
  (`--gold-deep` sur papier ≈ 4,9:1 ; texte clair sur noir > 10:1).
- **Dette sémantique majeure :** les tokens `--green*` **ne sont plus verts** — `--green` est noir,
  `--green-soft` est brun. Toute la base de code ment sur ses propres noms (≈ 120 références),
  idem pour la classe `btn--green` (= bouton noir). Dette d'maintainabilité, pas de rendu.
- **Rupture d'identité assumée :** le vert WhatsApp `#25D366` (seule couleur non-miel du site) —
  convention de marque, décision en attente de l'utilisateur.
- **Détail :** `--green-mist #f1eee4` est déclaré mais jamais utilisé (token mort).

---

## 6. Espacement, grille, alignement

- Conteneurs : `--container 76rem` / `narrow 54rem`, marges fluides `clamp()` — sain.
- Rythme vertical : 7 paliers d'espace (`--space-2xs` → `2xl`), sections à `--space-xl` —
  cohérent et généreux (sensation premium réelle).
- Grille carte : lignes `grid` avec `grid-areas` (head/price/qty), bascule 1→2 colonnes à 60rem —
  propre.
- **Réserves :**
  - **8 points de rupture dispersés** (34, 46, 48, 56, 60, 62, 64, 68 rem) : chaque composant a
    choisi son propre seuil. Aucun cas d'usage ne justifie 8 paliers sur une page — à consolider.
  - Les coins alvéolés (`hex-corners`, pseudo-éléments en débord `±1.1rem`) dépassent de la
    boîte : sur la carte en mobile, risque d'overlay avec les voisines (paddings compensatoires
    non systématiques).
  - Le titre `--step-6` (8,5rem max) dans le hero + la mascotte en absolu : sur 60–76rem, la
    cohabitation titre/mascotte/scroll-hint repose sur des offsets en `clamp()` multipliés —
    fragile (à stresser en QA).

---

## 7. Composants, cartes, boutons, formulaires

**Boutons :** 7 variantes (`gold, green, whatsapp, ghost, light, small, block`) — couverture
complète, états hover/active avec `translateY(-2px)` uniforme.
- Tous en **pilule** (`--radius-pill`) : la liste « excessive pills » du cahier des charges
  s'applique — aucun bouton n'échappe à la forme capsule, ce qui émousse le côté éditorial.
- Ombre portée dorée sur `btn--gold` (`0 10px 24px`) : effet « SaaS » léger.

**Carte des prestations :** la meilleure pièce du site — lignes tarifaires façon menu de
restaurant, sélecteurs de quantité accessibles, prix fermes, ancrage direct vers le devis.
Le `radial-gradient` jaune en tête de section est le seul « glow » artificiel détecté.

**Témoignages (`.note`)** : cartes « post-it » — papier ligné (`repeating-linear-gradient`),
adhésif doré, inclinaison `--tilt`, ombre `--shadow-lift` au survol.
- **Cliché n°1 du site :** le skeuomorphisme post-it est le motif « template » le plus daté de
  la page ; il contredit l'ambition éditoriale premium et transforme 5 témoignages réels en
  décor de frigo.

**FAQ :** accordéon ARIA correct (`aria-expanded`, régions, un seul ouvert), hauteur fluide,
repli noscript complet.

**Formulaires :**
- Contact : labels persistants, `novalidate` + validation maison, `role=alert` sur l'erreur,
  focus manquant géré — bon niveau.
- **Défaut de crédibilité (P0) — voir §12.**
- Champs en `field--light` sur fond noir : contraste des placeholders à vérifier en QA
  (`--white-45` sur noir ≈ 4,6:1 — limite).

**Comparateurs Avant/Après :** pointer + clavier (`role="slider"`, flèches, Home/End,
`aria-valuenow`) — au-dessus de la moyenne du marché.

---

## 8. Images & assets

- 18 images servies ; 13 photos ≈ 2,4 Mo, dimensionnées (`width/height`), `loading=lazy`
  systématique, `fetchpriority=high` réservé au hero + mascotte. **Bon score brut.**
- **Provenance :** 10 photos IA générées + 3 photos de repli stock (créditées NOTICE.md) —
  à remplacer par des photos de chantier réelles avant usage commercial (documenté, pas régressé).
- **Défauts :**
  1. Le hero fait 2 336×1 752 servi en pleine largeur : candidat n°1 à un `srcset`/format modernisé
     (le site ne sert aucun WebP/AVIF pour les photos principales).
  2. `atelier-bureaux.jpg` déclaré `512×512` (vraie taille ?) à vérifier — les ratios
     déclarés divergents (1280², 770×429, 512²) au sein d'une même grille de panneaux.
  3. La **mascotte est absente en mobile** (`display:none < 60rem`) : l'asset de marque signature
     n'existe que ≥ 60rem dans le hero (visible ailleurs : header/footer/devis — partiellement
     compensé).
  4. Icônes : SVG inline (WhatsApp, hexagones, flèches) — pas d'emoji en icônes ✓ (1 seul 👋 dans
     un message WhatsApp pré-rempli, acceptable hors UI).

---

## 9. Animations & transitions

- 6 `@keyframes` (line-in, caret-blink, pill-in, mascot-rise, scroll-hint, hero-rise),
  42 `transition`, reveal IntersectionObserver en cascade (`--reveal-delay` 90 ms × index).
- **Points forts :** tout est gated `html.js` (aucun contenu caché sans JS), `prefers-reduced-motion`
  respecté partout (reveal, parallaxe, compteurs, typing, chronique, FAQ), replis noscript complets.
- **Défaut (liste « repetitive fade-in animations ») :** **un seul pattern d'entrée pour toute la
  page** — `opacity 0 → 1 + translateY(1.6rem)`, même durée (0,9 s), même easing. Sections,
  cartes, panneaux, notes, FAQ : tout « monte pareil ». Le mouvement existe mais ne raconte rien —
  ni directionnalité par section, ni intention par composant, ni variation de rythme.
- La parallaxe hero (0,16) est discrète — correcte.
- Risque perf : `backdrop-filter: blur(14px)` (header) + `blur(14px)` (devis) + `blur(6px)`
  (tags compare) — 3 couches de flou potentiellement actives simultanément sur mobile bas de gamme.

---

## 10. Comportement responsive

- Mobile-first réel : une seule colonne par défaut, bascules à 48/60/64rem, menu plein écran,
  barre fixe + pilote devis, devis en feuille basse sous 64rem.
- **Réserves :**
  - 8 seuils de media queries (§6) → tester chaque composant à chaque seuil coûte cher en QA ;
    consolider en 4 paliers (34 / 48 / 60 / 72) est un objectif de redesign.
  - Hero ≥ 60rem only pour la mascotte + titre `--step-6` : zone 60–76rem = collision potentielle
    (à stresser).
  - La chronique épinglée (`100svh`-like) : vérifier `100dvh`/safe-areas sur iOS (barre fixe).
  - Carte : `hex-corners` en débord sur 1 colonne (§6).

---

## 11. Accessibilité & performance

**Accessibilité — fondations solides :**
✓ skip-link · landmarks sémantiques · labels de formulaire · ARIA FAQ/devis/compare/slider ·
`aria-live` unique sur le devis (anti-spam) · focus visibles · `prefers-reduced-motion` ·
repli noscript · alt décritifs · contrastes texte AA (vérifiés par calcul sur les tokens).

**Défauts réels :**
1. **`focus-visible` en or `#F9BE00` sur papier `#FAF8F4` ≈ 1,6:1** — en dessous du 3:1 requis
   (WCAG 2.2 *Focus Appearance* / 1.4.11) : sur fond clair, l'anneau de focus est quasi invisible.
   Correctif design système : anneau adaptatif (or sur noir, `--gold-deep`/encre sur papier).
2. Légitimité du `role="status"` du devis : OK aujourd'hui, à conserver tel quel.
3. `aria-live="off"` sur les compteurs qté : choix délibéré (éviter le spam) — à documenter.

**Performance — très bon brut, marges à prendre :**
✓ 0 dépendance npm côté runtime · 618 lignes JS modulaires · polices auto-hébergées + preloads ·
images dimensionnées et lazy · CSS en 17 fichiers ciblés (pas de bundle) · CI avec 3 passerelles.
- Améliorations candidates : `srcset`/WebP(AVIF) pour le hero et les photos ; fusion possible de
  quelques requêtes CSS ; `content-visibility` sur les sections basses ; précision du poids hero.

---

## 12. Qualité de contenu & stratégie de conversion

**Forces :**
- Copie française haute tenue, zero jargon, bénéfice avant technique.
- Prix fermes affichés (unique dans la catégorie à Tunis) = difféenciation majeure, reprise en
  JSON-LD (`priceRange`, `offers`).
- Devis vivant → WhatsApp pré-rempli = capture sans backend, sans friction, mobile-first.
- Réassurance distribuée : engagements, FAQ (assurance, annulation, paiement), footer badges,
  promesse 24 h répétée 4 fois.
- Preuve : 4 avant/après réels + 5 témoignages (contenus fournis — **aucune invention tolérée**).

**Défauts de crédibilité (classés) :**

| # | Sévérité | Constat |
|---|---|---|
| C1 | **P0** | **Formulaire contact : la copy ment.** Après soumission : « **Votre demande est partie.** Un membre de l'atelier vous rappelle sous 24 h. » — **rien n'a été envoyé** : les données ne sont injectées que dans un lien WhatsApp *si l'utilisateur clique ensuite*. Un visiteur qui ferme le panneau croit avoir été rappelé. Fuite de confiance directe sur la promesse centrale (« réponse sous 24 h »). |
| C2 | **P1** | **Liens légaux morts :** « Mentions légales » et « Confidentialité » du footer pointent vers `#contact` — aucune page, aucun contenu. Signal de site incomplet. |
| C3 | **P1** | **Menu désynchronisé :** Témoignages absent de la nav desktop, présent en mobile. |
| C4 | **P2** | Reste `<!-- SECTIONS -->` (commentaire parasite, `index.html:1193`). |
| C5 | **P2** | `meta keywords` (obsolète depuis 2010, bruit SEO) ; titre OG sans mention prix/24h déjà ok. |
| C6 | **P2** | Stats `1 200+ / 24 h / 98 %` : fournies par l'atelier — **à conserver telles quelles, ne jamais en inventer d'autres.** |

---

## 13. Revue « patterns IA génériques » (liste de contrôle du cahier des charges)

| Pattern | Présent ? | Localisation / nuance |
|---|---|---|
| Dégradés violets/bleus génériques | ✗ | — (palette tenue noir/jaune) |
| Glows / blur excessifs | ◐ | radial jaune 7 % (carte) ; 3 `backdrop-filter` (header, devis, tags) |
| Glassmorphism partout | ◐ | header + devis uniquement — à réévaluer |
| Cartes arrondies répétitives | ◐ | panneaux atelier (radius-l) + notes post-it ; la carte en lignes y échappe |
| Hero centré + 3 cartes features | ◐ | hero photo+centré ; pas de 3 cartes, mais la grammaire hero est générique |
| Pills & badges excessifs | **✓** | tous boutons en capsule, badges footer en capsule, qty en capsule, kicker hex |
| Illustrations IA génériques | ◐ | photos IA documentées (créditées) — à remplacer par du réel |
| Emoji en icônes | ✗ | (1 👋 hors UI, message WhatsApp) |
| Éléments flottants inutiles | ✗ | — |
| Ombres excessives | ◐ | 25 `box-shadow` — mesuré, concentré sur notes/boutons |
| Animations fade-in répétitives | **✓** | **1 seul pattern pour 100 % des entrées** (§9) |
| Photos stock génériques | **✓** | 3 replis stock + 10 IA — inévitables actuellement, crédités |
| Langage marketing artificiel | ✗ | copie saine, concrète, française |
| Décorations superflues | ◐ | motif hexagonal décliné 6 fois (kicker, filets, coins, eyebrow, promesse, devis) — à dosage |

---

## 14. Synthèse priorisée (dette du redesign)

**P0 — confiance :**
1. Reformuler l'état de succès du contact pour ne jamais prétendre un envoi inexistant (C1).

**P1 — identité & différenciation :**
2. Rompre la composition générique du hero (asymétrie éditoriale, pas « photo + centré »).
3. Varier les en-têtes de section (supprimer le triptyque répété ×8).
4. Remplacer les post-it témoignages par des pull-quotes éditoriales.
5. Boutons : sortir de la capsule systématique (rayon éditorial) — sans casser la hiérarchie CTA.
6. Mouvement : 2–3 patterns d'entrée *intentés* par type de contenu, plus de rythme, pas plus de
   décor ; garder les garde-fous reduced-motion/noscript intacts.
7. Liens légaux réels (contenu honnête, sans inventer d'immatriculation) (C2).
8. Menu desktop/mobile aligné (C3).

**P2 — système :**
9. Échelle de typographie avec poids normalisés (≤ 4 valeurs : 400/500/600/700).
10. Tokens renommés sans dette sémantique (`--green*` → noms justes), `btn--green` idem.
11. Consolidation des breakpoints en 4 paliers.
12. Focus ring adaptatif (contraste ≥ 3:1 sur fond clair et foncé).
13. Hygiène : `<!-- SECTIONS -->`, `meta keywords`, token `--green-mist` mort.
14. Images : `srcset`/modern format au hero, ratios déclarés vérifiés.

**À ne jamais toucher :** logique métier (devis, prix, WhatsApp, qté), garanties/stats/témoignages
fournis, fondations a11y, passerelles CI, SEO/JSON-LD, palette noir/jaune, voix française.

---

*Prochaine phase : `COMPETITOR_RESEARCH.md` — recherche concurrentielle & références design,
puis `DESIGN_DIRECTION.md`.*
