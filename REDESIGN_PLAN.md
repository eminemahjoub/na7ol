# REDESIGN_PLAN — Bee Clean

> ⚠️ **DOCUMENT ARCHIVÉ — direction éditoriale rejetée.**
> Ce document décrit l'ancienne direction « Le Journal de l'Atelier »,
> **remplacée** par le redesign corporate « Precision, clarity, trust ».
> Il est conservé pour l'historique uniquement et **ne s'applique pas** au site
> actuel. Documents en vigueur : `README.md`, `IMPLEMENTATION_REPORT.md`,
> `QUALITY_ASSURANCE.md`, `NOTICE.md`.

---


> **Phase 5** du programme. Découpage d'implémentation de `DESIGN_DIRECTION.md` +
> `DESIGN_SYSTEM.md`, dans l'ordre, par jalons testables.
> Chaque **G** = jalon vert (les 3 passerelles doivent être vertes) · chaque **C** = séquence de
> commits granulaires (1 idée = 1 commit).

---

## 0. Inventaire de préservation (à ne casser sous aucun prétexte)

| Domaine | Éléments |
|---|---|
| Métier | Devis vivant (lignes, total, typage, pilote, callback, WhatsApp pré-rempli) · sélecteurs qté ×8 · prix & fourchettes · `config.js` (wa.me, email) · formulaire contact (validation, pré-remplissage `data-service`) · comparateurs (pointer + clavier) · chronique épinglée · FAQ accordion · compteurs · reveal · parallaxe · barre fixe · menu mobile |
| SEO | title/description/canonical/OG/Twitter/JSON-LD (dont prix offers) · sitemap/robots · `lang="fr-TN"` |
| A11y | skip-link · landmarks · `role=slider` · `role=status` devis unique · `aria-*` FAQ/nav/devis · noscript complet · reduced-motion partout |
| Marque | palette noir/jaune · Fraunces+Inter auto-hébergés · les 6 assets (logo badges, mascotte, iOS, JSON-LD) · copy française, zéro jargon · chiffres/témoignages/engagements **fournis, non inventés** |
| Outillage | `scripts/check.mjs`, `scripts/smoke.mjs`, CI, `npm` scripts, NOTICE/README/CHANGELOG |

---

## 1. Jalons & séquences de commits

### G0 — FONDATIONS (système de design)
| C | Contenu |
|---|---|
| 1 | `tokens` : renommage `--green* → --noir*/--cendre`, suppression `--green-mist` (sed + grep) |
| 2 | `classes` : `.btn--green → .btn--noir`, `.section--green → .section--noir` (HTML+CSS+JS si couplé) |
| 3 | `tokens` : rayons (`--radius-none/xs/s`), `--radius-pill` réservé au skip-link |
| 4 | `tokens` : ombres → `--shadow-panel` / `--shadow-sticky` uniquement |
| 5 | `base` : focus adaptatif `--focus` (papier `#8f6a00` / salles noires `#ffd84d`) |
| 6 | `motion/base` : grain d'impression SVG (paper sections, ≤0.04, reduced-data off) |
| 7 | `layout` : boutons rectangulaires 2 px, hiérarchie primary/outline, suppression ombres dorées |
| 8 | `base` : normalisation des poids (tableau de migration §2.3) sur `h1–h4`, `strong`, composants |
| 9 | `layout` : `.kicker` + `.section-folio` (types d'en-tête A–D, filets doubles type B) |
| — | **Gates** ✓✓✓ |

### G1 — COUVERTURE (hero)
| C | Contenu |
|---|---|
| 10 | `index.html` : squelette couverture (bloc noir, colonne photo, rail chiffres, tampon mascotte, eyebrow filet) |
| 11 | `hero.css` : composition asymétrique ≥60rem (grille 55/45, titre, CTAs) |
| 12 | `hero.css` : mobile — mascotte tampon réduite + rail chiffres empilés |
| 13 | `hero/motion` : suppression voile décoratif doublon, voile fonctionnel unique |
| — | **Gates** + relecture ratios/overflow (stress 60–76rem) |

### G2 — EN-TÊTES DE SECTION (×8)
| C | Contenu |
|---|---|
| 14 | `layout` : type A (grille 7/5, folio §) |
| 15 | `index` : type B — La Carte (filets doubles, centré) |
| 16 | `index/layout` : type C — Engagements/Chronique/Contact (kicker miel, pas de §) |
| 17 | `index/layout` : type D — Témoignages (h2 + filet) |
| 18 | `index` : folios `01–09` cohérents (HTML comments + affichage) |
| — | **Gates** |

### G3 — LA CARTE (menu imprimé)
| C | Contenu |
|---|---|
| 19 | `carte.css` : filets `--rule-strong`, lignes paires papier chaud, prix tabular alignés |
| 20 | `carte.css` : hover/focus → filet miel qui file, **suppression glow radial** |
| 21 | `carte.css` : qté rectangulaires, cibles ≥44 px |
| — | **Gates** (smoke : qté + devis intact) |

### G4 — AVANT/APRÈS
| C | Contenu |
|---|---|
| 22 | `compare.css` : cadres radius 0 + filet, tags rectangulaires caps |
| 23 | `motion` : révélation clip horizontal (intention « volet ») |
| — | **Gates** (smoke : slider aria + drag) |

### G5 — L'ATELIER
| C | Contenu |
|---|---|
| 24 | `atelier.css` : numéros display géants 01/02/03, encadrés à filet (fin de carte flottante) |
| 25 | `motion` : entrée éventail latéral alterné |
| — | **Gates** |

### G6 — ENGAGEMENTS (salle noire)
| C | Contenu |
|---|---|
| 26 | `engagements.css` : déclarations pleine largeur, numéros miel, filets light, texture→grain |
| 27 | `motion` : snap court des numéros |
| — | **Gates** |

### G7 — CHRONIQUE
| C | Contenu |
|---|---|
| 28 | `chronique.css` : en-tête type C, colonne étroite, rail filet (épinglé préservé) |
| — | **Gates** (smoke : chronique) |

### G8 — TÉMOIGNAGES (citations d'apothéose)
| C | Contenu |
|---|---|
| 29 | `index.html` : structure `<figure class="cite">` (guillemet, texte, folio attribution) |
| 30 | `temoignages.css` : grille irrégulière, guillemet display, **suppression tape/tilt/ombres** |
| 31 | `motion` : guillemet qui descend → texte en fondu |
| — | **Gates** |

### G9 — FAQ
| C | Contenu |
|---|---|
| 32 | `faq.css` : question Fraunces 500, filets, icône +/− en angles, fin du bouton-pilule |
| — | **Gates** (smoke : aria-expanded) |

### G10 — CONTACT (champs rédaction + honnêteté)
| C | Contenu |
|---|---|
| 33 | `contact.css` : champs à filet inférieur, labels caps miel, encadré carte à filet |
| 34 | `index.html` + `contact.js` : état succès **honnête** (« Votre demande est prête. » → CTA WhatsApp primaire) |
| 35 | `index` : suppression hex promesse, en-tête type C |
| — | **Gates** (smoke : validation + href WhatsApp) |

### G11 — HEADER / FOOTER / CHROME
| C | Contenu |
|---|---|
| 36 | `header.css` : opaque + filet, fin du backdrop-filter, nav actif = filet miel |
| 37 | `index/nav` : synchronisation menu desktop/mobile (Témoignages), `aria-current` mobile |
| 38 | `footer.css` : badges sans capsule, **liens légaux réels** (bloc mentions honnête) |
| 39 | `devis/sticky` : pilote + barre rectangulaires, reçu tabular |
| — | **Gates** |

### G12 — MOUVEMENT GLOBAL
| C | Contenu |
|---|---|
| 40 | `motion.css` : retrait du fade-up générique → gestes par section (direction §5) |
| 41 | `reveal.js` : modes par sélecteur (filet / clip / latéral / fondu) |
| — | **Gates** + reduced-motion vérifié dans le code |

### G13 — HYGIÈNE & PERF
| C | Contenu |
|---|---|
| 42 | suppression `<!-- SECTIONS -->`, `meta keywords`, tokens morts |
| 43 | breakpoints migration (46→48, 56→60, 62→60, 68→60) fichier par fichier |
| 44 | hero `srcset` + WebP (Pillow) si venv dispo — sinon note en backlog |
| — | **Gates** |

### G14 — QA & RAPPORTS
| C | Contenu |
|---|---|
| 45 | `QUALITY_ASSURANCE.md` : grille de tests réels exécutés (desktop/mobile/interactions/a11y/perf) |
| 46 | `IMPLEMENTATION_REPORT.md` : avant/après, fichiers modifiés, features préservées, tests |
| 47 | Revue créatif finale : scores 1–10 argumentés + correctifs des faiblesses restantes |
| 48 | `README`/`CHANGELOG` 2.0.0 · gate finale · push · PR |
| — | **Gates finales** |

---

## 2. Stratégie de test (chaque jalon)

1. `npm run check` · `npm run check:js` · `npm test` (22 assertions jsdom) — **avant et après**.
2. Revue statique ciblée du diff (pas de navigateur : aucune affirmation visuelle non vérifiable —
   les claims visuels sont soit calculés (contrastes, ratios), soit testés en jsdom).
3. Vérifications calculées : contrastes (§8 du système), cibles 44 px (padding lus dans le CSS),
   poids (grep ≤ 4 valeurs), rayons (grep plus de capsules), hex budget (grep `clip-path`).
4. Serveur preview 4173 maintenu pour la relecture utilisateur finale.

## 3. Risques & atténuations

| Risque | Atténuation |
|---|---|
| Sweep de renommage casse un sélecteur | sed ciblé + `grep -r` avant/après + check (41 ressources, ids) |
| Nouveau hero casse 60–76rem | stress largeurs via calculs + garde `clamp()` ; fallback mascotte mobile testé en code |
| Perte d'un comportement JS | smoke.mjs (22 asserts) exécuté à chaque jalon |
| Trop de change d'un coup | règle : 1 idée/commit, gates entre les familles |
| Contenu inventé par inadvertance | checklist §0 relue en revue finale |

## 4. Hors périmètre (backlog explicite)

- Blog/guide SEO multi-pages · backend d'envoi réel · remplacement photos IA/stock ·
- décision WhatsApp vert (ouverte) · PWA offline · i18n.
