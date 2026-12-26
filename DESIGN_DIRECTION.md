# DESIGN_DIRECTION — « Le Journal de l'Atelier »

> ⚠️ **DOCUMENT ARCHIVÉ — direction éditoriale rejetée.**
> Ce document décrit l'ancienne direction « Le Journal de l'Atelier »,
> **remplacée** par le redesign corporate « Precision, clarity, trust ».
> Il est conservé pour l'historique uniquement et **ne s'applique pas** au site
> actuel. Documents en vigueur : `README.md`, `IMPLEMENTATION_REPORT.md`,
> `QUALITY_ASSURANCE.md`, `NOTICE.md`.

---


> **Phase 3** du programme de transformation. Direction visuelle originale née de
> `WEBSITE_AUDIT.md` (Phase 1) et `COMPETITOR_RESEARCH.md` (Phase 2).
> **Objectif :** une identité qui ne peut appartenir qu'à Bee Clean — et qui ne ressemble
> à aucun site de nettoyage, ni à aucun générateur IA.

---

## 1. Le constat qui guide tout

Tout le secteur (§A de la recherche) fait la même chose : **photo plein-cadre + titre bénéfice +
deux boutons + chip d'avis**. Ecopro, EasyClean, Batmaid, C4, Window Hero… variance ≈ 0.
Les patterns IA (§13 de l'audit) pointent chez nous les mêmes défauts : hero centré générique,
8 en-têtes identiques, post-it, capsules, un seul fade-up.

Bee Clean a déjà ce que ces marques n'ont pas : **une voix** (« maison de métier », prix fermes,
« sans astérisque »), **une palette juste** (noir d'abeille + miel — le dark-and-gold que C4
paierait cher), **une typographie de qualité** (Fraunces variable auto-hébergée) et **un acte
commercial original** (Le Devis vivant).

**La direction : arrêter de décorer. Faire un journal.**

---

## 2. Concept — « Le Journal de l'Atelier »

**Référence mentale :** le magazine de métier — un *Monocle* ou un *Économist* de l'artisanat :
filets fins, folios numérotés, titres démesurés, chapô en italique, colonnes qui respirent,
publicité = la carte des prix traitée comme une page « tarifs » de magazine.

**Pourquoi ça tient :**
- **Personne dans le nettoyage ne fait du print éditorial** — c'est notre écart structurel
  (recherche §A : tous en template service).
- **C'est la traduction graphique de « L'atelier de la propreté »** : un atelier a un carnet,
  un journal, des numéros de série — pas des cartes arrondies.
- **Ça sert la conversion** : un journal rythme la lecture (chapitres 01→09), le lecteur
  arrive au Devis comme on arrive au encart tarif — naturellement.
- Fraunces/Inter, le papier `#FAF8F4`, l'italique déjà en place : **nous avons 60 % du
  matériau**, il manque la *structure*.

**La promesse graphique en une phrase :**
> *Une page-noire de magazine où l'abeille imprime en miel.*

---

## 3. Décisions fondamentales (phase « supprimer le générique »)

| # | Générique aujourd'hui | Décision |
|---|---|---|
| D1 | Hero photo + voile + centré + 2 boutons | **Couverture asymétrique** : bloc typographique massif à gauche sur aplat noir, colonne photo recadrée à droite, chiffres en rail vertical. La mascotte est le « tampon de marque » de la couverture (desktop **et** mobile). |
| D2 | 8 × `kicker + title + lede` identiques | **4 types d'en-tête** (A Folio, B Menu, C Sombre, D Filet) — un type par section, jamais deux voisins identiques. |
| D3 | Tous boutons capsules + ombres dorées | **Boutons rectangulaires** (rayon 2 px), primaires aplat miel, secondaires filet. Plus d'ombre portée sur les boutons. |
| D4 | Témoignages post-it (tape, tilt, lined paper) | **Citations d'apothéose** : grand Fraunces italique, guillemet démesuré en miel, attribution en folio `— Sonia, Lac 2`. Zéro ombre, zéro inclinaison. |
| D5 | Un fade-up ×100 | **Une intention de mouvement par section** (§5). |
| D6 | Blur header glass + glow carte + gradients décoratifs | **Header opaque papier + filet** (imprimé, pas verre) ; glow supprimé ; seuls les voiles photo fonctionnels (lisibilité) restent. |
| D7 | Hexagone décliné 6 fois | **Hexagone signature ×3** : puce de kicker, coins de la carte, filets chapitre. Retiré de l'eyebrow hero, de la promesse contact, du devis (l'icône hex du devis = logo, elle reste). |
| D8 | Ombres partout (25) | **Profondeur par filets + chevauchement + aplat** ; ombres réservées aux2 éléments réellement flottants (panneau devis, barre fixe). |
| D9 | Section = bande pleine largeur | **Salles et chapitres** : rythme noir/papier assumé, numéros de chapitre folio, filets de rupture — le scroll lit comme un magazine. |
| D10 | Copy parfois en avance sur la réalité (contact « c'est parti ») | **Principe d'honnêteté graphique** : aucun état UI qui prétend un envoi inexistant (§7). |

**Ce qui ne change pas (verrous) :** palette noir/jaune, Fraunces+Inter, Devis vivant,
structure 9 sections, données/chiffres/témoignages fournis, a11y fondations, passerelles CI,
voix française.

---

## 4. Composition section par section

> Chaque section reçoit un **type d'en-tête** (D2) et une **intention de mouvement** (§5).
> Numérotation de chapitre visible : `02 → 09` (folios d'imprimeur).

**Types d'en-tête :**
- **A · Folio** — numéro `§ 02` + filet dans la marge, titre à gauche, chapô en colonne droite
  (grille 2 colonnes, alignement haut). Le plus courant.
- **B · Menu** — centré, filets doubles, titre court : réservé à La Carte (c'est un menu).
- **C · Sombre** — sur aplat noir : kicker miel, titre papier, chapô `--white-70`, pas de numéro
  (la salle se suffit).
- **D · Filet** — titre nu + filet horizontal, chapô optionnel : moments compacts.

| § | Section | En-tête | Composition clé |
|---|---|---|---|
| — | **Hero (couverture)** | *(couverture)* | Aplat noir 55 % / photo 45 % recadrée ; titre `--step-6` sur 3 lignes max, italique sur *propreté.* ; sous-titre court ; CTA primaire miel + secondaire filet ; **rail vertical des 3 chiffres** le long du bord photo ; mascotte = tampon en bas à droite (desktop **et** mobile, taille réduite) ; eyebrow = filet + caps `TUNIS — MAISON DE MÉTIER` (sans hex) |
| 02 | La Carte | **B · Menu** | Comme un menu de restaurant : filets doubles titre/price-rule, lignes impaires en papier chaud, hover = trait miel qui file du prix vers la quantité (pas de glow radial) ; le `hex-corners` reste (signature) |
| 03 | Avant/Après | **A · Folio** | Grille 2×2 de comparateurs avec **rail de chapô** : le lede devient une note de marge verticale sur ≥60rem ; tags Avant/Après en caps rectangulaires (pas de pilule) |
| 04 | L'Atelier | **A · Folio** | Panneaux alternés (déjà bons) + **numéros 01/02/03 en display géant** derrière les titres ; le détail devient « encadré méthode » à filet au lieu d'une carte flottante |
| 05 | Engagements | **C · Sombre** | Une salle noire : photo texture supprimée ou réduite à un grain ; les 4 principes en **déclarations pleine largeur**, numéro miel `01–04`, filets `--rule-light` ; un seul spot jaune : les numéros |
| 06 | La Chronique | **C · Sombre** (continuité) | Identité « actes de théâtre » poussée : grand chiffre romain en filigrane (déjà là), contenus en colonne unique étroite, **rail latéral en filet** ; l'épinglé reste |
| 07 | Témoignages | **D · Filet** | **Citations d'apothéose** (D4) en grille irrégulière (une large + deux étroites), guillemet `«` miel en display, attribution folio ; suppression tilt/tape/ombre |
| 08 | FAQ | **A · Folio** (narrow) | Q en Fraunces 500 (pas de bouton « accordéon » apparent : la question *est* le composant), filet par item, `+`/`−` en angle droit, réponse en Inter |
| 09 | Contact | **C · Sombre** | Formulaire en **colonnes de journal** : champs à filet inférieur uniquement (style rédaction), labels caps miel ; carte SVG en encadré filet ; état succès = **coup de projecteur honnête** (§7) |
| — | Footer | Sombre profond | Déjà bon (logo, 3 colonnes, badges) — badges perdent la capsule : filets caps |
| — | Devis latéral | Panneau fonctionnel | Seul élément « flottant » autorisé à l'ombre ; lignes façon **reçu d'atelier** : monospace tabulaire pour les montants |
| — | Barre fixe / pilote | Fonctionnels | Rectangulaires, miel/noir — plus de capsules |

**Mascotte & logo (verrou marque) :** header (swap jour/nuit), tampon hero (desktop + mobile),
logo footer, avatar devis, iOS/JSON-LD — inchangé dans le principe, intégré au nouveau hero.

---

## 5. Système de mouvement — « une intention par section »

Jamais deux sections voisines avec le même geste. Tous les gestes gated `html.js` +
`prefers-reduced-motion` (déjà la base) :

| Section | Intention | Geste |
|---|---|---|
| Couverture | **Se poser** | Lignes de titre qui montent (hero-rise existant), mascotte tamponnée (mascot-rise existant), chiffres qui comptent |
| Carte | **Se dérouler** | Lignes de menu révélées par un **filet qui se dessine** (scaleX du filet + opacité du texte — pas de translateY) |
| Avant/Après | **Se découvrir** | Cadres révélés par **clip horizontal** (ouverture de volet) |
| Atelier | **S'ouvrir en éventail** | Panneaux entrant en alternance latérale (−/+ 2rem X) |
| Engagements | **S'affirmer** | Déclarations à décalage court (60 ms), numéro qui « claque » (léger scale 1.04→1) |
| Chronique | **Se raconter** | Épinglé scroll (existant) — verrouillé |
| Témoignages | **Se poser sur la page** | Citation : guillemet qui descend (Y) puis texte en fondu — plus de rotation |
| FAQ | **S'ouvrir** | Hauteur fluide (existant) |
| Contact | **S'inscrire** | Focus de champ = filet qui se colore en miel (pas de glow) ; succès = mark ✓ en angle |
| Hors-système | Hovers | **Qui aident à décider uniquement** : trait qui file, flèche qui avance, quantité qui surligne |

**Règle :** zéro animation « pour remplir ». Si le geste n'explique pas un état ou une hiérarchie,
il est supprimé (recherche §C.3).

---

## 6. Traitement des images

- **Couverture :** photo recadrée en colonne (object-position soignée), pas de double voile
  décoratif — un voile fonctionnel unique pour garantir le contraste du titre.
- **Grain d'impression :** très léger (SVG feTurbulence, opacité ≤ 0.04) sur les salles papier —
  la texture « papier » de la recherche §B/R5, sans image supplémentaire.
- **Avant/Après :** ratios vérifiés (audit §8.2), `srcset`/format moderne au hero (QA perf).
- **Panneaux atelier :** ratios déclarés alignés sur les vraies dimensions.
- **Photos IA/stock :** telles quelles, créditées (NOTICE.md) — remplacables plus tard par du
  réel ; la direction ne dépend d'aucune nouvelle photo générée (limite de session respectée).

---

## 7. Honnêteté graphique (P0 de l'audit)

L'état de succès du contact prétend un envoi inexistant (audit C1). Nouveau parcours :

1. Validation locale (inchangée).
2. Panneau : **« Votre demande est prête. »** + résumé visible + **CTA primaire :
   « Envoyer sur WhatsApp »** (le résumé y est déjà encodé) + secondaire « Être rappelé »
   (formulaire devis/callback existant).
3. Aucune phrase qui promet un rappel **avant** que le message soit réellement parti.

Les liens légaux du footer (audit C2) : **contenu réel** en bloc `<details>`/section ancrée
(mentions honnêtes : éditeur, contact, hébergeur à compléter par l'atelier — **aucun
immatriculation inventée**).

---

## 8. Ce que le redesign ne fera jamais

1. Inventer témoignages, chiffres, certifications, clients.
2. Cacher les prix hors La Carte (choix produit verrouillé).
3. Casser le Devis vivant, WhatsApp, la qté, les comparateurs, la chronique épinglée.
4. Ajouter de la dépendance (0 lib, 0 backend).
5. Sacrifier contraste/focus/cibles mobiles à l'esthétique.
6. Reprendre un pattern concurrent tel quel — extraire des principes seulement.

---

## 9. Signature finale (pourquoi on s'en souvient)

- **La couverture noire** : titre miel-papier démesuré + tampon mascotte + rail de chiffres —
  impossible de confondre avec un site de nettoyage.
- **Le menu imprimé** : la carte en page de magazine, filets doubles, prix fermes alignés.
- **Les citations d'apothéose** : le contraire absolu du post-it.
- **Le rythme 01→09** : folios, filets, salles noires — on *feuillete*, on ne scrolle pas.

*Prochaine phase : `DESIGN_SYSTEM.md` — spécification complète et implémentable.*
