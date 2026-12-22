# Bee Clean — L'atelier de la propreté

Site vitrine immersif, page unique, pour **Bee Clean** — société de nettoyage
professionnel à Tunis. Positionnement éditorial : « L'atelier de la propreté »,
un atelier de métier où la propreté est un savoir-faire, exécuté avec rigueur,
élégance et éco-responsabilité.

> Dépôt de travail : `eminemahjoub/na7ol` · branche `arena/e613c2be-na7ol`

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
- **CSS** découpé en 16 feuilles (jetons, base, mise en page, une par section)
- **JavaScript ES modules** sans dépendance — `type="module"`, chargement différé
- **Typographie auto-hébergée** : Fraunces (titres, italique expressif) + Inter
  (texte), woff2 variables dans `fonts/`
- **Zéro framework, zéro build** : déployable sur n'importe quel hébergeur statique

## Structure

```
index.html            page unique (15 sections, du hero au footer)
css/                  tokens · base · layout · header · hero · carte · compare
                      · atelier · engagements · chronique · temoignages · faq
                      · contact · footer · devis · motion
js/                   config · main · reveal · counters · nav · devis
                      · compare · chronique · faq · contact · stickybar
assets/brand/         logos, mascotte, favicon
assets/img/           photographie (hero, avant/après, ateliers, textures)
fonts/                Fraunces + Inter (woff2 variables, latin)
scripts/check.mjs     contrôles statiques du site
sitemap.xml robots.txt site.webmanifest
```

## Sections

1. Hero plein écran + number theatre (1 200+ · 24 h · 98 %)
2. **La carte des prestations** — carte de restaurant, prix fermes, sélecteurs +/−
3. **Avant / Après** — 4 comparateurs glissants (canapé, matelas, voiture, chantier)
4. **L'atelier** — 3 panneaux : résidentiel · bureaux & commerces · après travaux
5. **Nos engagements** — 4 principes numérotés sur fond noir d'abeille
6. **La chronique** — 4 actes épinglés au défilement
7. Témoignages — notes manuscrites, prénom + quartier
8. FAQ — 8 questions, accordéon accessible
9. Contact — formulaire, coordonnées, carte du Grand Tunis
10. Footer minimal + badges + mentions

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

- `lang="fr-TN"`, skip-link, landmarks, focus visible doré, ARIA complet
  (accordion, slider, menu mobile, aria-live des lignes de devis)
- Mouvement réduit géré (`prefers-reduced-motion`) + repli `noscript`
- JSON-LD `CleaningService` + `FAQPage`, Open Graph / Twitter Cards
- Mots-clés Grand Tunis intégrés aux titres, textes, alt et métadonnées :
  nettoyage professionnel Tunis · nettoyage canapé à domicile · prix nettoyage
  matelas Tunis · nettoyage après travaux Tunis · nettoyage voiture Tunis

## Licence

Contenu et assets : Bee Clean — tous droits réservés.

## Qualité

```bash
npm run check       # ressources, ancres, imbrication HTML, CSS, JSON-LD
npm run check:js    # syntaxe de tous les modules
npm test            # test de fumée jsdom : devis, faq, comparateurs, contact…
```

Le test de fumée exécute les vrais modules sur le vrai `index.html` :
composition d'un devis ligne par ligne, total animé, lien WhatsApp pré-rempli,
accordéon, curseur clavier, état de succès du formulaire, compteurs.
