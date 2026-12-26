# DESIGN_SYSTEM — Bee Clean · « Le Journal de l'Atelier »

> ⚠️ **DOCUMENT ARCHIVÉ — direction éditoriale rejetée.**
> Ce document décrit l'ancienne direction « Le Journal de l'Atelier »,
> **remplacée** par le redesign corporate « Precision, clarity, trust ».
> Il est conservé pour l'historique uniquement et **ne s'applique pas** au site
> actuel. Documents en vigueur : `README.md`, `IMPLEMENTATION_REPORT.md`,
> `QUALITY_ASSURANCE.md`, `NOTICE.md`.

---


> **Phase 4** du programme de transformation. Spécification complète, implémentable telle quelle.
> Toute décision ci-dessous est justifiée ; une décision sans justification n'a pas sa place ici.
> Convention : **SPEC** = vérité d'implémentation · **RAISON** = pourquoi.

---

## 0. Philosophie

**Clarté > décoration · Typographie forte · Hiérarchie visible · Blanc volontaire ·
Alignement strict · Mise en page distinctive · Identité authentique · Récit visuel.**

Le site est un **journal de métier** : lisible comme un magazine, honnête comme un devis signé,
mémorable comme une couverture. Chaque élément doit pouvoir répondre à « à quoi ça sert ? ».

---

## 1. Couleurs

### 1.1 Palette (valeurs inchangées du re-theme — la direction ne touche pas au noir/jaune)

| Rôle | Token **actuel** | Token **nouveau** | Valeur | Usage |
|---|---|---|---|---|
| Noir d'abeille | `--green` | `--noir` | `#161616` | aplats sombres, texte sur papier, boutons noirs |
| Noir profond | `--green-deep` | `--noir-profond` | `#0b0b0b` | footer, salles profondes, texte sur miel |
| Cendre (hover noir) | `--green-soft` | `--cendre` | `#7a5c00` | hover des boutons noirs uniquement |
| ~~Mist~~ | `--green-mist` | **supprimé** | — | jamais utilisé (audit §5) |
| Miel | `--gold` | `--gold` *(inchangé)* | `#f9be00` | accent primaire, filets, focus sombre |
| Miel clair | `--gold-bright` | `--gold-bright` | `#ffd84d` | emphase sur noir, hover miel |
| Miel ombre | `--gold-deep` | `--gold-deep` | `#8f6a00` | texte accent sur papier (AA 4,7:1) |
| Papier | `--paper` | `--paper` | `#faf8f4` | fond clair principal |
| Papier dim | `--paper-dim` | `--paper-dim` | `#f2efe7` | alternance de salle claire |
| Papier chaud | `--paper-warm` | `--paper-warm` | `#f7f1e3` | lignes paires de la Carte, encadrés |
| Encre | `--ink` | `--ink` | `#171717` | texte courant |
| WhatsApp | `--whatsapp` | `--whatsapp` | `#25d366` | **exception fonctionnelle** (convention de marque, décision ouverte utilisateur) |

Neutres dérivés : `--ink-70/50/30/12`, `--white-90/70/45/18` — **inchangés**.

**RAISON du renommage :** `--green` contient du noir — la base de code ment sur ses noms
(audit §5, dette P2). On corrige le mensonge, pas les valeurs : zéro impact visuel mesurable,
`grep` + passerelles garantissent la non-régression.

### 1.2 Règles d'usage

- **3 couleurs maximum par écran visible** : fond + encre + un spot miel.
- Le miel est un **spot**, pas un fond de section (sauf bouton primaire et petites surfaces).
- Aucun dégradé décoratif. Dégradés **autorisés** : voiles de lisibilité photo (fonctionnels),
  masks de fondu texture. **Interdits** : radial-glow (carte), gradients de remplissage de cartes.
- WhatsApp vert : uniquement sur les éléments WhatsApp (barre, bouton d'envoi). Jamais ailleurs.

---

## 2. Typographie

### 2.1 Familles (inchangées, verrou perf)

- **Fraunces** variable (100–900, italique) — display, titres, citations. `--serif`.
- **Inter** variable (100–900) — texte, UI, labels. `--sans`.
- Auto-hébergées, preloads, `font-display: swap` — **0 requête externe**.

**RAISON :** recherche §C.4 — une variable family subsetée auto-hébergée = perf + personnalité ;
Fraunces *est* notre « Editorial New » (recherche §B/R1).

### 2.2 Échelle (8 paliers, inchangés — ils sont bons)

`--step--1` → `--step-6` (clamp fluides, valeurs actuelles conservées).

| Rôle | Palier |
|---|---|
| Couverture h1 | `--step-6` (≤ 8.5rem) |
| Titres de section h2 | `--step-4` |
| Titres de composant h3 | `--step-2` |
| Chapô / lede | `--step-1` |
| Corps | `--step-0` |
| Labels caps, folios, notes | `--step--1` |

**Chiffres :** `font-variant-numeric: tabular-nums` sur compteurs, prix, montants du devis,
folios — les colonnes de chiffres doivent s'aligner (journal = tableaux).

### 2.3 Poids — **4 valeurs maximum, jamais d'entre-deux**

| Valeur | Usage |
|---|---|
| **400** | Fraunces titres calmes, Inter corps, citations |
| **500** | Fraunces titres principaux (h1–h3), Inter labels/FAQ questions |
| **600** | Inter boutons, nav, chiffres, `strong`, kicker |
| **700** | Réservé : chiffres héros + folios display si besoin |

**Migration des poids actuels (audit §4.1 — 16 valeurs ad hoc) :**

| Actuel | Nouveau |
|---|---|
| 420, 430, 460 | 400 |
| 480, 500, 540, 550, 560, 580, 590 | 500 |
| 600, 620, 650 | 600 |
| >650 | 700 |

**Italique :** emphase **exceptionnelle** dans les titres (≤ 1 italique par titre, jamais 8/8
sections — audit §4.3) ; obligatoire pour les citations (§7) et le tagline footer.

### 2.4 Lettrage

- Caps : `letter-spacing: 0.16em` (kickers, labels) — existant.
- Titres : `letter-spacing: -0.015em` — existant.
- Corps : 0.

---

## 3. Espaces, grille, mesures

### 3.1 Espacement — système 7 paliers inchangé

`--space-2xs … --space-xl … --space-2xl` (clamp fluides actuels).
**Règle :** un composant n'utilise que des paliers du système ; les valeurs `rem` arbitraires
interdites sauf composant purement optique (filet, puce).

### 3.2 Grille

- Conteneurs : `--container: 76rem`, `--container-narrow: 54rem` — inchangés.
- **Grille magazine** : à ≥ 60rem, les en-têtes **type A** passent en 2 colonnes
  `minmax(0,7fr) minmax(0,5fr)` (titre | chapô), gap `--space-l`, alignement haut.
- **Rail de folio** (≥ 75rem, enhancement) : numéro `§ 0N` en marge gauche des sections type A.
  Sous 75rem : le numéro vit dans le kicker (jamais de perte d'information).
- Ligne de base verticale : tous les filets de section utilisent `--rule` (1px) — jamais 2px.

### 3.3 Points de rupture — **4 paliers** (+ 1 exception documentée)

| Palier | Valeur | Remplace |
|---|---|---|
| S | **34rem** | 34 ✓ |
| M | **48rem** | 46, 48 ✓ |
| L | **60rem** | 56→60 (compare), 60 ✓, 62→60 (contact), 68→60 (témoignages) |
| XL | **75rem** | nouveau (rail folio, grands blancs) |
| *Exception* | *64rem* | *dock du panneau Devis — seuil fonctionnel documenté (espace contenu vs panneau 23.5rem) ; ne pas déplacer sans QA visuelle* |
| *Enhancement* | *88rem* | *rail de folio en marge — n'apparaît que si la marge ≥ 6rem existe réellement (aucune perte d'info sous ce seuil)* |

**Inventaire mesuré après consolidation :** `34 · 48 · 60 · 75` + compléments `59.99 / 63.99 / 74.99`
+ exceptions `64` (devis) et `88` (rail). Les 8 paliers dispersés de l'audit (46, 56, 62, 68…) ont été migrés.

**RAISON :** audit §6 — 8 seuils dispersés = QA ×8. Les migrations se font **à la casse**,
goulot par goulot, portées par les passerelles.

---

## 4. Traits, rayons, ombres

### 4.1 Traits (filets)

| Token | Valeur | Usage |
|---|---|---|
| `--rule` | `1px solid var(--ink-12)` | filets sur papier |
| `--rule-gold` | `1px solid rgba(249,190,0,.55)` | filets d'accent |
| `--rule-light` | `1px solid var(--white-18)` | filets sur noir |
| `--rule-strong` | `1px solid var(--ink-30)` | filets de tableau/menu (Carte) |

Filet « qui se dessine » (motion Carte) : `transform: scaleX(0→1)`, origine gauche.

### 4.2 Rayons — **fin des capsules**

| Token | Valeur | Usage |
|---|---|---|
| `--radius-none` | `0` | cartes, panneaux, images, citations, sections |
| `--radius-xs` | `2px` | **boutons**, champs, tags, éléments UI |
| `--radius-s` | `4px` | exceptions rares (pilote devis si besoin optique) |
| `--radius-pill` | `999px` | **supprimé du design** — réservé au skip-link (cas d'usage existant) |

**Interdits :** boutons capsule, badges capsule, qty capsule, tags capsule (audit §7).
**RAISON :** la capsule = signal « SaaS template » (recherche §C.1) ; le rectangle à 2 px lit
« imprimé / outil d'atelier ».

### 4.3 Ombres — 2 autorisées

| Token | Valeur | Usage |
|---|---|---|
| `--shadow-panel` | `-8px 0 40px rgba(0,0,0,.2)` | panneau Devis (flottant réel) |
| `--shadow-sticky` | `0 -8px 24px rgba(0,0,0,.14)` | barre fixe mobile |

**Supprimés :** `--shadow-soft`, `--shadow-lift` (plus de cartes qui flottent), ombres dorées
des boutons. La profondeur vient des filets, des aplats et des chevauchements.

---

## 5. Composants (spec)

### 5.1 Boutons

```
.btn : Inter 600 · step--1 · padding .95em 1.7em · radius 2px · pas d'ombre
      transition : background, color, border, transform(.28s ease-out) · hover : translateY(-1px)

.btn--primary   bg --gold        color --noir-profond  hover bg --gold-bright
.btn--noir      bg --noir        color --paper         hover bg --cendre      (ex btn--green)
.btn--outline   bg transparent   border --rule-strong  color --ink           hover bg rgba(0,0,0,.05)
.btn--outline-light (sur noir)   border --white-45     color --paper         hover bg --white-18
.btn--whatsapp  bg --whatsapp    color #062b16         hover #3ce07a         (exception fonctionnelle)
.btn--small     padding .7em 1.25em · font-size .8rem
.btn--block     width 100%
```

**CTA hiérarchie :** 1 seul `.btn--primary` visible par écran ; secondaires en outline.
`.arrow-link` (lien fléché caps) conservé pour les CTA de niveau 3.

### 5.2 En-têtes de section — 4 types (anti-répétition, D2)

```
Type A · Folio   : [kicker] + [h2]        | chapô (grille 7/5)      — sections claires standard
Type B · Menu    : centré, filets doubles au-dessus/dessous du h2    — La Carte uniquement
Type C · Sombre  : kicker miel, h2 papier, chapô white-70, pas de § — salles noires
Type D · Filet   : h2 + filet pleine largeur, chapô optionnel        — moments compacts
```

- `.kicker` : **puce hex clip-path** + label caps `--gold-deep` (papier) / `--gold-bright` (noir).
  La puce hex = 1 des 3 autorisations d'hexagone (D7).
- Folio : `§ 01 … § 09` — Inter 600, `--step--1`, tabular, `--ink-50`/`--white-45`.

### 5.3 Carte des prestations (menu imprimé)

- Lignes : filet `--rule-strong`, lignes paires `--paper-warm`.
- Prix : Fraunces 500 tabular, aligné droite ; `DT` en Inter `--ink-70`.
- Hover/focus d'une ligne : **filet miel qui file** (`scaleX`) sous le prix + qty qui se
  surligne — pas de fond dégradé (glow supprimé).
- `.hex-corners` conservé (2ᵉ autorisation hex).
- Qté : rectangles 2 px, cibles **≥ 44 px** (WCAG 2.2), `output` tabular.
- Focus ligne : anneau focus adaptatif (§8).

### 5.4 Comparateurs Avant/Après

- Cadre : `radius: 0`, filet 1px `--rule`.
- Tags : **rectangulaires caps** (`--radius-xs`), fond noir/papier — plus de pilule.
- Handle : losange/filet vertical miel, `role="slider"` + clavier **inchangés**.
- Révélation : clip-path horizontal (volet).

### 5.5 Citations (ex-post-it)

```
.cite : papier · radius 0 · OMBRE NULLE · pas de tilt · pas de ruban
        guillemet « en Fraunces 700 --step-5 --gold (positionné en débord haut-gauche)
        texte : Fraunces 400 italique --step-1 --ink
        attribution : Inter 600 caps --step--1 --ink-50  → « — Sonia · Lac 2 »
grille : ≥60rem — une cite large (2 col) + 2 cites étroites, rangées irrégulières (D4)
```

### 5.6 FAQ

- Question = composant : Fraunces 500 `--step-1`, filet par item, **zéro bouton-pilule**.
- Icône : `+` / `−` en 2 traits (rotate 45°), `--gold-deep`.
- Réponse : Inter `--step-0` `--ink-70`, hauteur fluide (JS existant conservé).

### 5.7 Formulaires (champs « rédaction »)

```
.field : label Inter 600 caps --step--1 (miel sur noir / ink-50 sur papier)
         input : bg transparent · border 0 · border-bottom 1px --rule-strong (papier)
                 / --white-45 (noir) · radius 0 · padding .6em 0
         focus  : border-bottom --gold + anneau focus adaptatif
         .is-invalid : border-bottom #c0392b + message role=alert (existant)
```

- Touches ≥ 44 px hauteur utile.
- État succès contact : **honnête** (§7 de la direction) — « Votre demande est prête. »
  → CTA primaire WhatsApp, jamais « partie » avant envoi réel.

### 5.8 Devis vivant (panneau)

- Flottant : `--shadow-panel`, radius 0, fond papier.
- Lignes façon **reçu** : label Inter 400 + montant tabular aligné droite ; typing animation
  **conservée** (signature du produit) ;
- Total : Fraunces 600 tabular, filet double au-dessus.
- Pilote mobile : rectangle `--radius-xs`, fond noir, montant miel.

### 5.9 Header / Footer / barre fixe

- Header : **opaque** `--paper` + `--rule` bas (plus de `backdrop-filter` — D6) ;
  état couverture : transparent sur noir, texte papier. Swap de badges logo **conservé**.
- Nav : Inter 500, item actif = **filet miel 2 px sous le lien** (pas de pilule, pas de fond).
- Footer : badges → **caps sans fond, filet séparateur** (plus de capsules).
- Barre fixe : rectangle, split WhatsApp vert / promesse noir — hauteur ≥ 56 px.

### 5.10 Hexagone — budget final (3 usages + logo)

1. Puce des kickers · 2. Coins de la Carte · 3. Filets-chapitre `.honeycomb-rule` (2 instances
   max dans la page). **Retirés :** eyebrow hero, promesse contact, décor divers.
   L'hex du devis = logo de marque, il reste.

---

## 6. Mouvement

| Token | Valeur | Usage |
|---|---|---|
| `--ease-out` | `cubic-bezier(.22,1,.36,1)` | défaut |
| `--ease-in-out` | `cubic-bezier(.65,0,.35,1)` | épinglé/chronique |
| `--dur-fast` | `0.28s` | hovers, états |
| `--dur` | `0.55s` | révélations standard |
| `--dur-slow` | `0.9s` | moments de couverture |

**Gestes par section** : voir `DESIGN_DIRECTION.md` §5 (tableau des intentions) — règle :
**une intention par section, jamais deux gestes identiques voisins, jamais de mouvement sans
raison.** Tous gated : `html.js` + `prefers-reduced-motion: reduce` (instant) + replis noscript.

---

## 7. Iconographie & images

- Icônes : **SVG inline**, `currentColor`, trait 1.6–1.8, `focusable=false` — inchangé.
  **Zéro emoji en UI** (1 👋 autorisé : message WhatsApp pré-rempli, hors UI).
- Images : `width/height` obligatoires, `loading="lazy"` sauf couverture, ratios vérifiés ;
  hero en `srcset` + format moderne (QA perf, audit §11).
- Grain d'impression : SVG feTurbulence data-URI, opacité ≤ 0.04, sur `.section--paper` —
  désactivé si `prefers-reduced-data`.
- Photos : direction « lumière naturelle, intérieurs vécus, aucun sourire stock » (déjà la
  règle ; crédits NOTICE.md).

---

## 8. Accessibilité — spec non négociable

| Sujet | Spec |
|---|---|
| **Focus** | `outline: 2px solid var(--focus); outline-offset: 2px;` · `--focus: #8f6a00` sur papier (**4,7:1** ✓ ≥3) · `--focus: #ffd84d` sur salles noires (**13:1** ✓) — posé localement par les classes de fond |
| Cibles tactiles | ≥ 44 × 44 px (boutons qté, nav, FAQ, comparateur) |
| Contrastes texte | ≥ 4,5:1 partout (vérifié : gold-deep/papier 4,7 · white-70/noir 8,9 · gold/noir 10,8) |
| Mouvement | `prefers-reduced-motion` : tout devient instantané (aucun contenu dépendant) |
| Annonces | `role="status"` unique du devis conservé ; qty `aria-live="off"` conservé |
| Clavier | nav, FAQ, qté, slider compare, devis — parcours complet conservés et testés |
| Landmarks/labels | inchangés (fondations audit §11 déjà fortes) |

---

## 9. Carte de renommage (implémentation)

```
--green          → --noir           .btn--green        → .btn--noir
--green-deep     → --noir-profond   .section--green    → .section--noir
--green-soft     → --cendre         (JS : aucun nom de token couplé — vérifier)
--green-mist     → (supprimé)
```

Portée : `css/*.css` (17), `index.html` (classes), `site.webmanifest`/meta inchangés
(valeurs hex identiques). **Gates obligatoires après sweep** : check ✓ · check:js ✓ · test ✓.

---

## 10. Do / Don't

**DO** — filets plutôt qu'ombres · un spot miel par salle · chiffres tabulaires ·
une intention de mouvement par section · cibles 44 px · focus adaptatif ·
italique exceptionnel · prix fermes visibles · honnêteté des états UI.

**DON'T** — capsules · glow radial · glassmorphism · post-it/tilt · fade-up générique ·
dégradé décoratif · ombre de carte · poids intermédiaires · hexagone 4ᵉ usage ·
invention de contenu · prix hors La Carte · dépendance externe.

---

*Prochaine phase : `REDESIGN_PLAN.md` — découpage d'implémentation page par page.*
