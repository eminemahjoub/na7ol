# QUALITY_ASSURANCE — Bee Clean « Le Journal de la Miel »

Rapport des tests effectivement exécutés, phase 7 du MASTER PROMPT.
Chaque résultat ci-dessous est mesuré (commande exécutée, valeur calculée) — rien n'est affirmé sans l'avoir observé.

---

## 1. Portée

| Ce qui est testé | Ce qui ne l'est pas (voir §6) |
| --- | --- |
| Intégrité structurelle (ids, ancres, ressources) | Rendu visuel (aucun navigateur dans le bac à sable) |
| Syntaxe de tous les modules JS | Timing réel des animations (mesuré en code, pas à l'œil) |
| Les 32 comportements d'interaction en DOM réel | Compatibilité inter-navigateurs (Firefox/Safari) |
| Contrastes calculés (WCAG) | Appareils réels (tactile, notch, 120 Hz) |
| Invariants du redesign (classes, types d'en-tête, budget hex) | Performance réseau réelle (Lighthouse) |
| Inventaire des tokens, rayons, ombres, graisse, breakpoints | |

---

## 2. Suites de tests et résultats (dernière exécution : commit « nettoyage bascule »)

| Commande | Ce qu'elle couvre | Résultat |
| --- | --- | --- |
| `npm ci` | Installation figée (lockfile) | **OK** |
| `npm run check` | 36 ids uniques, 28 ancres → cibles, 41 ressources, 17 images, alt non vides, `lang`/`title`/`description`/JSON-LD/viewport/canonical | **✓ « index.html sain »** |
| `npm run check:js` | `node --check` sur les 12 fichiers JS (ESM) | **✓ aucun défaut de syntaxe** |
| `npm test` | jsdom + modules réels (voir §3) | **32 assertions, 0 échec** |

Aucune dépendance de production (zéro champ `dependencies`) ; une seule de développement : `jsdom@^31.3.0` (MIT), utilisée uniquement par `scripts/smoke.mjs`.

---

## 3. Comportements vérifiés (32 assertions, DOM réel)

**Carte & Devis (le cœur économique)**
- 8 prestations, incréments ×3 → ligne exacte « Salon / canapé 3 places × 15 DT = 45 DT »
- Total cumulé 45 → 105 → 60 DT, ligne retirée à 0
- WhatsApp du devis pré-rempli, pilule mobile visible, panneau docked après CTA

**FAQ** — ouverture d'une question ferme l'autre (aria-expanded + panneau).

**Comparateur** — clavier : `→` avance de 2 %, `Home` remet à 0 %.

**Chronique** — section épinglée, acte I actif au chargement.

**Contact** — erreur sur champs vides ; envoi → formulaire masqué, confirmation **« Votre demande est prête. »** (affirmation exacte : le récapitulatif est prêt, l'envoi reste manuel), WhatsApp pré-rempli.

**Compteurs** — « 1 200+ » s'anime en français.

**Contrat du redesign (10 assertions dédiées, commit C46)**
- en-tête type B (menu) sur la Carte · 3 folios §03/§04/§08 · 5 `<figure class="cite">`, zéro post-it
- succès honnête (« prête », jamais « partie ») · 2 blocs légaux réels
- hero en `srcset` WebP · menus desktop/mobile alignés (8 entrées)
- mascotte de couverture présente · `grain.css` dernière feuille · classes mortes absentes

---

## 4. Contrastes WCAG (calculés par la formule WCAG 2.1, valeurs hex composites)

| Paire | Ratio | Verdict |
| --- | --- | --- |
| `--ink` sur papier | **16,90** | AAA ✓ |
| `--ink-50` (0,62) sur papier / dim / zebra | **4,94 / 4,78 / 4,80** | AA ✓ |
| `--gold-deep` #8a6600 sur papier / dim | **4,97 / 4,59** | AA ✓ |
| `--focus` (anneau) papier | 4,68 | ≥3 ✓ |
| `--focus-dark` (anneau) noir | **13,08** | ≥3 ✓ |
| `--paper` sur `--noir` | **17,06** | AAA ✓ |
| Or #f9be00 sur noir (kickers de salle sombre) | **10,68** | AAA ✓ |
| Texte blanc 70 % sur noir (filigranes, mentions) | 8,63 | AA ✓ |
| Labels blanc 45 % sur noir (formulaires sombres) | **5,24** | AA ✓ |
| `btn--noir` (paper sur noir) | 17,06 | AAA ✓ |
| `btn` primaire (noir-profond sur or) | 11,62 | AAA ✓ |
| WhatsApp (#062b16 sur #25d366) | 7,76 | AA ✓ |

**Correctifs issus du calcul** (non déclarés d'avance — trouvés puis corrigés en C47) :
`--ink-50` 0,5 → **0,62** (les libellés de champs et descriptions de la Carte tombaient à 3,4:1) ;
`--gold-deep` #8f6a00 → **#8a6600** (kickers sur papier-dim : 4,32 → 4,59) ;
« 0 » de la quantité et sous-filet des champs remontés dans la zone AA.

*Non vérifié sans navigateur : les emplacements de focus réels (le code applique l'adaptation claire/sombre par sélecteur, §5).*

---

## 5. Invariants du système (grep mesurés après refonte)

| Invariant | Mesure |
| --- | --- |
| Classes mortes `green` / `btn--gold` / `section--green` / `panel--glow` / `hex-corner` | **0 occurrence** |
| `box-shadow` total dans le CSS | **4 déclarations** : panel, sticky, et 2 keyframes (entrée devis) — aucune ombre dorée, aucun halo |
| `border-radius` : pill / m / l | **pill** = skip-link uniquement · **m/l** = supprimés · reste = `none / xs / s` |
| Cercles `50 %` | **1** : le rond du logo footer (l'asset lui-même est rond) |
| `backdrop-filter` | **0** |
| Budget hex | kicker (composant §14) + 2 filets d'abeille + 2 hexones de Carte + 1 hexone de la Carte ouverte = **≤3 systèmes**, aucun au hasard |
| Graisses de texte | 400 · 500 · 600 · 700 uniquement |
| Points de rupture | `34 · 48 · 60 · 75` + compléments `59,99 / 63,99 / 74,99` + 2 exceptions documentées (`64` devis, `88` rail) |
| Pile | 0 dépendance de production · fontes variable Fraunces/Inter auto-hébergées · grain en data-URI 5 % |

---

## 6. Analyse statique des points de rupture (sans navigateur)

Le hero « Planche de couverture » a été vérifié par le calcul, pour chaque palier :

| Largeur | Panneau (`min(100%−pad, 58vw−pad)`) | Titre (step-6 borné à 8,5vw) | Verdict |
| --- | --- | --- | --- |
| 60 rem (960 px) | 499 px, coupe à 557 px | 97,6 px · « L'atelier » ≈ 357 px | ✓ 142 px de marge |
| 75 rem (1200 px) | 625 px, coupe à 696 px | 102 px · ≈ 373 px | ✓ (théâtre vertical) |
| 1440 px | 749 px, coupe à 835 px | 122 px · ≈ 448 px | ✓ 301 px de marge |
| 1920 px | 1018 px, coupe à 1114 px | 136 px (plafond step-6) · ≈ 498 px | ✓ 520 px de marge |

Menus : le wrap du lien 8 (`Témoignages`) n'est possible qu'entre 60 et 75 rem — le CSS masque la 6ᵉ entrée de la barre sur ce palier (`min-width:60rem and max-width:74.99rem`), le menu mobile reste pleinement alimenté (nav.js cible les deux listes). Test d'alignement des 8 entrées : **OK (smoke)**.

---

## 7. Fonctionnalités préservées (vérification croisée)

- **Devis** : grille de prix intacte (canapé 15, chaise 10, matelas 35/60, tête de lit 30–60, lustres 30–70, rideaux 5/m², voiture 150), WhatsApp `21698412507` inchangé, états docked/open/close/pill, ligne écrite, total, callback formulaire.
- **Contact** : `wa.me` pré-rempli, `tel:`, email `atelier@beeclean.tn`, validation FR (nom, téléphone +216, services≥1, message≥10).
- **SEO** : title, meta description, canonical, OG/Twitter, JSON-LD (LocalBusiness + FAQPage), 28 ancres, sitemap — `npm run check` vert.
- **Marque** : logotypes dans 4 emplacements (header ×2, footer, iOS icon), mascotte (2 emplacements), palette noir/or conservée.
- **Ancre unique** : chaque section a exactement un `<h2>` (check le décompte), fil de lecture, chrono, compteurs, comparateur clavier.

---

## 8. Régressions recherchées et non trouvées

- `[hidden]` masqué par `display:flex/grid` ? → vérifié sur les panneaux devis (smoke) et succès contact : **0 régression**.
- Double rAF de la nav, spam `aria-live` : comportements inchangés (modules non touchés sauf `nav.js`, 1 ligne).
- `prefers-reduced-motion` : toutes les animations passent par des variables `--dur-*` + bloc `motion.css` « tout devient instantané » ; `reveal.js` force `.is-revealed` immédiat. Vérifié en code (pas d'exécution réelle possible).
- Print : bloc dédié conservé et étendu (sections sombres → blanc, filets → #999, page-break).

---

## 9. Reste à tester (honnêtement)

1. **Rendu réel** : aucune capture d'écran possible ici — la revue créative finale (phase 8) est une relecture de code ; un passage sur navigateur réel reste recommandé avant mise en ligne.
2. **Safari/Firefox** : `text-wrap: balance`, `clip-path` reveal, `svh` — non exécutés (syntaxe validée, support public connu, mais non mesuré).
3. **Tactile réel** : cibles ≥44 px calculées (smoke ne mesure pas les rectangles) ; gestes du comparateur non testés au doigt.
4. **Lighthouse** : le poids hero a été réduit (485 → 57/110 KB en WebP) mais aucun score n'est revendiqué — non exécuté.
5. **Chronique épinglée** : comportement `is-pinned` vérifié au chargement seulement, pas sur tout le scroll (pas de moteur de rendu).

---

## 10. Reproductibilité

```bash
npm ci
npm run check && npm run check:js && npm test   # 3 suites, ~10 s
```

Les 32 assertions sont stables (aucune dépendance réseau ni horloge, hormis les compteurs à 2 s).
