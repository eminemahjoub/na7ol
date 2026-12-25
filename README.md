# Bee Clean — L'atelier de la propreté

Site vitrine immersif, page unique, pour **Bee Clean** — société de nettoyage
professionnel à Tunis. Positionnement : **« Le Journal de l'Atelier »** —
publication d'atelier (folios, planche de couverture, citations, menu imprimé)
autour de la peau noire et or de l'abeille. Direction complète :
`DESIGN_DIRECTION.md` · système : `DESIGN_SYSTEM.md` · rapport : `IMPLEMENTATION_REPORT.md`.

> Dépôt de travail : `eminemahjoub/na7ol` · branche `arena/aafa2454-na7ol`

## Démarrage rapide

Aucune dépendance, aucun build :

```bash
npm start          # sert le site sur http://localhost:4173
# ou
python3 -m http.server 4173 --bind 0.0.0.0
```

Vérification statique (ancres, ressources, images, JSON-LD) :

```bash
npm run check      # node scripts/check.mjs
```

## Pile

- **HTML sémantique** unique (`index.html`), français `fr-TN`
- **CSS** découpé en 18 feuilles (jetons, base, mise en page, grain **dernier**,
  une par section) — rayons none/xs/s, 2 ombres, 4 graisses, or budgété
- **JavaScript ES modules** sans dépendance — `type="module"`, chargement différé
- **Typographie auto-hébergée** : Fraunces (titres, italique expressif) + Inter
  (texte), woff2 variables dans `fonts/`
- **Zéro framework, zéro build** : déployable sur n'importe quel hébergeur statique

## Structure

```
index.html            page unique (9 sections, du hero au footer)
css/                  tokens · base · layout · header · hero · carte · compare
                      · atelier · engagements · chronique · temoignages · faq
                      · contact · footer · devis · motion · grain (dernier)
js/                   config · main · reveal · counters · nav · devis
                      · compare · chronique · faq · contact · stickybar
assets/brand/         logos, mascotte, favicon
assets/img/           photographie + hero WebP responsives (1100/1600w)
fonts/                Fraunces + Inter (woff2 variables, latin)
scripts/check.mjs     contrôles statiques du site
scripts/smoke.mjs     32 assertions sur DOM réel (jsdom)
WEBSITE_AUDIT.md · COMPETITOR_RESEARCH.md · DESIGN_DIRECTION.md
DESIGN_SYSTEM.md · REDESIGN_PLAN.md · IMPLEMENTATION_REPORT.md · QUALITY_ASSURANCE.md
sitemap.xml robots.txt site.webmanifest
```

## Sections

1. **Planche de couverture** — héros coupé à 58 % (photo + filet doré),
   mascotte en tampon, bandeau théâtral à 25 % (1 200+ · 5 ans · 98 %)
2. **La Carte** (§01, folio) — menu imprimé : filets, zébrure, prix à la place,
   filet d'or qui se dessine, sélecteurs +/−
3. **Avant / Après** (§02) — 4 comparateurs glissants, cadre à angles vifs
4. **L'atelier** (§03, folio) — 3 panneaux : résidentiel · bureaux · après travaux
5. **Nos engagements** (§04, folio) — 4 principes numérotés, filets d'abeille
6. **La chronique** (§05) — salle sombre : 4 actes épinglés, compteurs en or
7. **Témoignages** (§06) — 5 citations éditoriales (guillemet doré, `— Sonia · Lac 2`)
8. **FAQ** (§07, folio) — 8 questions, accordéon accessible
9. **Contact** (§08) — salle sombre, champs soulignés, promesse honnête
10. Footer — badges sans boîte, mentions **réelles** (éditeur, confidentialité)

## Interactions signature

### Le Devis vivant
Panneau docké à droite (desktop) / feuille basse (mobile) qui se remplit tout
seul : chaque `+` de la carte écrit une ligne typographique en direct
(« Salon 3 places × 15 DT = 45 DT »), calcule le total animé, puis propose :

- **Envoyer sur WhatsApp** — lien `wa.me` pré-rempli avec le devis complet ;
- **Être rappelé sous 24h** — mini-formulaire dans le panneau.

Ouverture automatique du panneau dès que la section *Carte* entre dans le champ
(desktop) ; sur mobile, un pilote flottant prend le relais au-dessus de la barre
WhatsApp fixe.

### Autres mécaniques
- **Avant / Après** : comparateurs au pointeur + clavier (`role="slider"`)
- **Chronique épinglée** : 4 actes superposés pilotés par le scroll, repli
  statique complet sans JS ou en `prefers-reduced-motion`
- **Number theatre** : compteurs `Intl.NumberFormat('fr-FR')` + easeOutExpo
- **Révélations** : IntersectionObserver, cascades `--reveal-delay`

## À personnaliser avant mise en ligne

| Quoi | Où |
|---|---|
| **Numéro WhatsApp / téléphone** | `js/config.js` (`phoneIntl`, `phoneDisplay`) + liens `wa.me` / `tel:` dans `index.html` |
| **Email** | `js/config.js` + `index.html` |
| **Domaine** | `canonical`, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt` |
| **Formulaire** | `js/contact.js` — brancher un endpoint (Formspree, fonction serverless…) à la place de la confirmation locale |
| **Photographies** | `assets/img/` — voir crédits ci-dessous |

## Crédits photographiques

- `hero`, `canape-*`, `matelas-*`, `voiture-*`, `chantier-*`,
  `atelier-residentiel` : images générées pour ce projet.
- `atelier-bureaux`, `atelier-chantier`, `macro-vapeur` : photographies de
  banque d'images libres (StockCake / blogs professionnels) — **à remplacer par
  vos propres prises de vue** avant toute exploitation commerciale.
- Logos et mascotte : assets fournis par la marque Bee Clean.

## Accessibilité & SEO

- `lang="fr-TN"`, skip-link, landmarks, **anneaux de focus adaptatifs**
  (or foncé sur clair / jaune sur noir), ARIA complet (accordion, slider,
  menu mobile, aria-live des lignes de devis), cibles tactiles ≥ 44 px
- **Contrastes WCAG mesurés** : 12 paires ≥ 4,5:1 (détail `QUALITY_ASSURANCE.md` §4)
- Mouvement réduit géré (`prefers-reduced-motion`) + repli `noscript`
- JSON-LD `CleaningService` + `FAQPage`, Open Graph / Twitter Cards
- Mots-clés Grand Tunis intégrés aux titres, textes, alt (pas de
  `<meta keywords>` — sans effet SEO, supprimé)

## Licence

Contenu et assets : Bee Clean — tous droits réservés.

## Qualité

```bash
npm run check       # ressources, ancres, imbrication HTML, CSS, JSON-LD
npm run check:js    # syntaxe de tous les modules
npm test            # 32 assertions jsdom : devis, faq, comparateurs, contact…
```

Le test de fumée exécute les vrais modules sur le vrai `index.html` :
composition d'un devis ligne par ligne, total animé, lien WhatsApp pré-rempli,
accordéon, curseur clavier, état de succès du formulaire, compteurs — plus les
**10 invariants du redesign** (types d'en-tête, citations, honnêteté du contact,
srcset WebP, alignement des menus, grain dernier, classes mortes).
