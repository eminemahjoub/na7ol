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
5. **Nos engagements** — 4 principes numérotés sur fond vert forêt
6. **La chronique** — 4 actes épinglés au défilement
7. Témoignages — notes manuscrites, prénom + quartier
8. FAQ — 8 questions, accordéon accessible
9. Contact — formulaire, coordonnées, carte du Grand Tunis
10. Footer minimal + badges + mentions
