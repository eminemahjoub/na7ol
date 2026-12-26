# QUALITY ASSURANCE — Bee Clean, redesign corporate

Rapport final de QA navigateur, accessibilité, interaction, performance et
licences. Dernière exécution locale : **2026-12-25**. Seuls des résultats
effectivement mesurés sont affirmés ; les limites sont séparées en §9.

---

## 1. Verdict

Le site est crédible comme **site corporate d'une société de nettoyage
établie** : hiérarchie claire, photographie professionnelle honnêtement
étiquetée, vidéo de nettoyage en héros, conversion par devis sans simulation
d'envoi, aucune preuve fabriquée. Toutes les suites de test automatisées
passent ; les audits Lighthouse atteignent ou dépassent la cible.

| Suite | Résultat |
|---|---|
| `npm run check` (structure, ancres, ressources, JSON-LD) | **OK** — 56 ids, 28 ancres, 45 ressources |
| `npm run check:js` (syntaxe de tous les modules) | **OK** |
| `npm test` (jsdom sur le DOM réel) | **67/67** |
| Scan Chrome responsive 1920/1440/1280/768/390/360 | **0** débordement horizontal, **0** erreur console |
| QA interactive Chrome | **140/140** assertions |
| QA croisée Firefox | vidéo, estimation, validation, navigation — **0** erreur JS |
| Lighthouse mobile | **99 / 100 / 100 / 100** |
| Lighthouse desktop | **100 / 100 / 100 / 100** |

## 2. Environnement de test

| Élément | Configuration |
|---|---|
| Chrome | headless, piloté par CDP (`scripts/browser_qa.py`, sans dépendance) |
| Firefox | headless, piloté par geckodriver/WebDriver (`scripts/firefox_qa.py`) |
| Serveur | `python3 -m http.server 4173` — HTTP/1.0 **sans compression ni cache** |
| Lighthouse | 13.x via Node portable, `--throttling-method=simulate` |
| URL | `http://127.0.0.1:4173/` |

Les artefacts sont dans `qa-artifacts-redesign-scan/`,
`qa-artifacts-redesign-interactions/`, `qa-artifacts-redesign-firefox/`,
`qa-artifacts-redesign-lighthouse/` (non versionnés).

## 3. QA fonctionnelle interactive — 140/140 assertions

Exécutée en Chrome réel à 1440 px (desktop) et 390 px (mobile émulé) :

| Suite | Assertions | Contenu vérifié |
|---|---:|---|
| keyboard | 3/3 + 3/3 | tabulation visible, skip-link, activation clavier |
| estimate | 20/20 + 20/20 | steppers +/−, lignes au format exact (`Salon / canapé 3 places × 15 DT = 45 DT`), total animé, « à partir de » sur les fourchettes, remise à zéro, aria-live (« Devis vide. »), href WhatsApp structuré |
| faq_video | 15/15 + 15/15 | accordéon mono-ouverture, `aria-expanded`, vidéo **en lecture** (`readyState` ≥ 2, `paused: false`, temps qui avance), sources différées attachées, poster présent |
| contact | 17/17 + 17/17 | validation par champ, `aria-invalid`, focus sur le premier champ en erreur, honeypot bloquant, état de succès « prête » (jamais « envoyée »), retour « Modifier ma demande », pré-remplissage de prestation |
| mobile_navigation | — + 14/14 | ouverture/fermeture, `aria-expanded`, `Esc`, wrap clavier, panneau scrollable en viewport court |
| responsive_state_sync | — + 9/9 | bascule desktop ↔ mobile sans état cassé |
| reduced-motion | 7/7 | vidéo non jouée, poster statique visible, animations coupées |

Erreurs console collectées pendant toutes les interactions : **zéro**.

## 4. QA croisée Firefox

`scripts/firefox_qa.py` (WebDriver brut) à 1440 px et fenêtre la plus étroite
possible (~500 px — limite minimale de fenêtre Firefox, le 390/360 exact étant
couvert par Chrome) :

- vidéo : `readyState 4`, `paused: false`, temps ~2,2 s et en progression,
  dimensions intrinsèques 1280×674, 2 sources attachées ;
- estimation : 3 × « + » → ligne `Salon / canapé 3 places × 15 DT = 45 DT`,
  total `45 DT`, lien `wa.me` correctement encodé ;
- validation : soumission vide → 6 champs `aria-invalid`, focus sur
  `quote-name` ;
- navigation mobile : bascule `aria-expanded`, panneau visible ;
- sections de preuve vides à hauteur 0 (masquées) ; **aucune erreur JS**.

## 5. Responsive — inspection visuelle

Captures par section inspectées à 1920/1440/1280/768/390/360
(`qa-artifacts-redesign-scan/*/contact-sheet-*.jpg`) :

- héros : composition délibérée sur mobile (texte bas-gauche, CTA empilés
  pleine largeur, preuves en colonne) — pas un simple rétrécissement ;
- services : cartes empilées image-first sur mobile, bandeau chantier
  correctement recadré (`object-fit: cover`) ;
- estimation : steppers larges tactiles à 360/390 px ;
- processus : frise horizontale desktop → verticale mobile ;
- formulaire : une colonne sur mobile, champs ≥ 44 px ;
- footer : colonnes empilées lisibles ;
- aucun débordement horizontal mesuré à aucune largeur ; les seuls éléments
  hors-champ sont volontaires (poster `object-fit: cover` dans un conteneur
  masqué, honeypot hors-écran).

## 6. Performance mesurée (Lighthouse, simulation)

| Métrique | Mobile | Desktop |
|---|---:|---:|
| Performance | **99** | **100** |
| Accessibilité | **100** | **100** |
| Bonnes pratiques | **100** | **100** |
| SEO | **100** | **100** |
| First Contentful Paint | 1,6 s | 0,4 s |
| Largest Contentful Paint | 2,0 s | 0,5 s |
| Total Blocking Time | 0 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |
| Speed Index | 1,6 s | 0,5 s |

Poids initial mesuré pendant la QA interactive : **≈ 1,1–1,3 Mo** tout compris
(vidéo comprise quand elle se charge). La vidéo elle-même : mp4 1,26 Mo / webm
0,81 Mo ; posters WebP 14–35 Ko ; CSS total 43 Ko ; JS total < 30 Ko ; une
seule fonte variable.

Notes de mesure :
- le serveur de test HTTP/1.0 sans compression ni cache est **défavorable**
  par rapport à une production HTTP/2+compressée — les scores ci-dessus sont
  donc prudents ;
- un premier run « desktop » erroné (preset mobile forcé) affichait 84 :
  artefact de méthode, documenté — les bons presets donnent 100 ;
- `cache-insight` signale l'absence d'en-têtes de cache : purement lié au
  serveur de test, à configurer côté hébergement.

## 7. Accessibilité — contrôles mesurés

Contrastes calculés (WCAG) :

| Paire | Ratio | AA texte normal |
|---|---:|---|
| Noir `#171717` / blanc | 17,93 | ✓ |
| Noir / gris clair `#F4F4F1` | 16,27 | ✓ |
| Noir / jaune `#F5C928` (CTA) | 11,33 | ✓ |
| Blanc / noir | 17,93 | ✓ |
| Jaune / noir | 11,33 | ✓ |
| Gris `#6B7280` / blanc (petits textes, toujours sur cartes blanches) | 4,83 | ✓ |
| Encre 70 % / blanc | 6,58 | ✓ |
| Blanc 75–60 % / noir | 10,39–7,02 | ✓ |
| Erreur `#b42318` / blanc | 6,57 | ✓ |
| Focus `#8a6800` / blanc | 5,17 | ✓ |

Vérifié en navigation réelle : focus visible adaptatif (clair/sombre),
tabulation complète desktop et mobile, menu mobile clavier (ouverture, wrap,
`Esc`), skip-link fonctionnel, labels et erreurs de formulaire associés
(`aria-describedby`), cibles tactiles ≥ 44 px, un seul H1, hiérarchie de
titres continue, images avec alt descriptifs exacts, vidéo décorative
`aria-hidden`, `prefers-reduced-motion` respecté partout (7/7 assertions).
Audit automatisé Lighthouse accessibility : **100**.

## 8. Licences et provenance — vérifié en QA

- La vidéo Mixkit initialement choisie était en licence **Restricted**
  (personnelle) : **défaut critique détecté et corrigé** — remplacement par
  Pexels 10567296 (licence commerciale libre, attribution non requise), boucle
  et posters régénérés.
- Provenance des 4 photos utilisées confirmée **pixel par pixel** contre le
  CDN Pexels (différence moyenne < 0,5/255) ; auteurs identifiés ; table
  complète dans `NOTICE.md`.
- La photo « fin de chantier » de provenance invérifiable a été remplacée par
  Pexels 6197111.
- Tous les visuels de stock portent le badge « Visuel d'illustration ».
- Restriction licence Pexels respectée : pas de revente d'originaux, pas
  d'usage en marque, pas d'endorsement implicite. Remarque : la scène « À
  propos » contient une marque de fabricant incidente sur un bac — autorisée,
  à remplacer avec les photos réelles.

## 9. Limites — non testé ou non testable ici

1. **Pas de test Safari** ni d'appareil physique (iOS réel) — l'héos video
   `playsinline` et les posters sont conformes aux exigences iOS mais non
   vérifiés sur device.
2. **Pas de test de la soumission WhatsApp réelle** — les liens `wa.me` sont
   validés structurellement mais jamais cliqués (pas d'effet de bord).
3. **Firefox mobile étroit** : la fenêtre minimale (~500 px) ne permet pas
   390/360 exact — couvert par Chrome.
4. **HTTP/1.0 local** : compression, cache et HTTP/2 de production non mesurés.
5. **Coordonnées non confirmées** (téléphone, email, zone) : à valider avant
   mise en ligne — voir `IMPLEMENTATION_REPORT.md` §5.
6. Les QA automatisées ne jugent pas le contenu éditorial ; la relecture
   finale du français reste humaine.
