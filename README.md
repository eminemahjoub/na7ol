# Bee Clean — Nettoyage professionnel en Tunisie

Site vitrine corporate, page unique, pour **Bee Clean** — société de services
de nettoyage intervenant en Tunisie auprès des particuliers et des
professionnels. Direction créative : **« Precision, clarity, trust »** —
corporate premium noir/jaune abeille, typographie Inter, vidéo de nettoyage en
héros, conversion orientée demande de devis.

> Dépôt de travail : `eminemahjoub/na7ol`

## Démarrage rapide

Aucune dépendance, aucun build :

```bash
npm start          # sert le site sur http://localhost:4173
# ou
python3 -m http.server 4173 --bind 0.0.0.0
```

Vérifications :

```bash
npm run check      # ressources, ancres, imbrication HTML, JSON-LD
npm run check:js   # syntaxe de tous les modules
npm test           # 67 assertions jsdom sur le DOM réel
python3 scripts/browser_qa.py scan          # captures responsives + diagnostics Chrome
python3 scripts/browser_qa.py interactions  # QA interactive Chrome (devis, formulaire, nav, vidéo)
python3 scripts/firefox_qa.py               # QA croisée Firefox (geckodriver)
```

## Pile

- **HTML sémantique** unique (`index.html`), français `fr-TN`
- **CSS** en 15 feuilles modulaires — palette noir `#171717` / jaune `#F5C928`
  / blanc / gris clair `#F4F4F1` / gris `#6B7280`, rayons stricts, ombres
  minimales
- **JavaScript ES modules** sans dépendance — `type="module"`, chargement
  différé
- **Typographie auto-hébergée** : Inter variable (woff2, latin)
- **Vidéo de héros** : H.264 + VP9, boucle sans couture, poster WebP
  responsive, repli statique en `prefers-reduced-motion`
- **Zéro framework, zéro build** : déployable sur n'importe quel hébergeur
  statique

## Structure

```
index.html            page unique (héros → services → estimation → à propos
                      → processus → FAQ → contact → footer)
css/                  tokens · base · layout · header · hero · atelier · carte
                      · devis · engagements · chronique · compare · faq
                      · contact · footer · motion  (noms de fichiers historiques,
                      contenu corporate)
js/                   main · config · content · nav · reveal · devis · faq · contact
assets/brand/         logos Bee Clean, favicon
assets/img/corporate/ photographie sous licence Pexels (voir NOTICE.md)
assets/video/         vidéo de héros mp4/webm + posters WebP
fonts/                Inter (woff2 variable, latin)
scripts/check.mjs     contrôles statiques
scripts/smoke.mjs     67 assertions jsdom
scripts/browser_qa.py harness QA Chrome (CDP, sans dépendance)
scripts/firefox_qa.py harness QA Firefox (WebDriver, sans dépendance)
NOTICE.md             licences et provenance des assets
IMPLEMENTATION_REPORT.md · QUALITY_ASSURANCE.md
sitemap.xml robots.txt site.webmanifest
```

Les sections de preuve (logos clients, galerie, témoignages) existent dans le
markup mais restent **masquées tant que `js/content.js` ne contient pas de
contenu réel et autorisé** — aucune preuve fictive n'est affichée.

## Mettre à jour le contenu

| Quoi | Où |
|---|---|
| **Téléphone / WhatsApp** | `js/config.js` (`phoneIntl`, `phoneDisplay`) + liens `wa.me`/`tel:` dans `index.html` |
| **Email** | `js/config.js` + `index.html` |
| **Zone d'intervention** | `js/config.js` (`serviceArea`) + contenu visible + JSON-LD |
| **Domaine** | `canonical`, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt` |
| **Logos clients** | `OPTIONAL_CONTENT.clients` dans `js/content.js` (images dans `assets/img/clients/`) |
| **Galerie / réalisations** | `OPTIONAL_CONTENT.gallery` dans `js/content.js` — photos réelles uniquement |
| **Témoignages** | `OPTIONAL_CONTENT.testimonials` dans `js/content.js` — avis réels autorisés uniquement |
| **Prestations à la carte** | lignes `[data-item]` dans `index.html` (`data-price`, `data-unit`, `data-qtyfmt`) |

## Conversion honnête

Le site ne simule jamais un envoi : le formulaire de devis et l'estimation à la
carte **préparent un message WhatsApp structuré** que le visiteur relit et
envoie lui-même. Aucune donnée n'est stockée ni transmise par le site. Un point
d'extension documenté dans `js/contact.js` permet de brancher un endpoint
serveur le moment venu.

## Accessibilité, performance, SEO

- WCAG 2.2 AA visé : navigation clavier complète, focus visibles, contrastes
  mesurés, formulaire labellisé avec erreurs associées, menu mobile accessible
- `prefers-reduced-motion` : vidéo remplacée par le poster, animations coupées
- Lighthouse local : voir `QUALITY_ASSURANCE.md` (mobile 99+ / desktop 100)
- JSON-LD `CleaningService` + `FAQPage` construits uniquement sur des faits
  confirmés — pas d'horaires, notes ou avis inventés

## Licence

Contenu et assets de marque : Bee Clean — tous droits réservés.
Photographies et vidéo de stock : licence Pexels, détail dans `NOTICE.md`.
