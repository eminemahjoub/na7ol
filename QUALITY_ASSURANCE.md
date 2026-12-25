# QUALITY_ASSURANCE — Bee Clean « Le Journal de l'Atelier »

Rapport final de QA navigateur, accessibilité, interaction et performance.
Dernière exécution locale : **2026-12-25**. Les résultats ci-dessous proviennent des artefacts cités ; les limites non testées sont explicitement séparées des résultats mesurés.

---

## 1. Verdict de direction créative

**Le site est désormais crédible comme une production d'agence premium.** Il ne ressemble pas à un template de société de nettoyage : la couverture noire/photo, la typographie Fraunces, les filets dorés, les folios, la carte façon menu imprimé, les preuves avant/après et les sections sombres forment une direction éditoriale cohérente et reconnaissable.

Les points les plus convaincants après inspection réelle :

- une couverture immédiatement identifiable, avec titre éditorial fort et mascotte proportionnée en tampon de marque ;
- une grille responsive stable de 360 à 1440 px, sans débordement horizontal mesuré ;
- une carte de prix lisible et un devis vivant utilisable au clavier, au pointeur et sur mobile ;
- une identité resserrée : rayons stricts, filets, absence de pill-shapes génériques, ombres limitées aux éléments réellement flottants ;
- une relation de conversion honnête : les formulaires préparent un message WhatsApp, ils ne prétendent jamais qu'un envoi ou qu'un rappel a été transmis.

**Évaluation subjective finale : 9,2/10.** Les points retenus ne sont pas des défauts bloquants : absence de test Safari/appareil physique, architecture CSS volontairement non minifiée et non concaténée, dépendance à une mise en production compressée/HTTP2, et photos de stock à remplacer par les images réelles du client avant exploitation commerciale.

---

## 2. Environnement réellement utilisé

| Élément | Configuration exécutée |
|---|---|
| Navigateur principal | **Google Chrome 155.0.8059.39**, headless, piloté par CDP |
| Navigateur croisé | **Mozilla Firefox 162.0**, headless, piloté par WebDriver/geckodriver |
| Serveur local | `python3 -m http.server 4173` — HTTP/1.0, **sans compression** |
| Lighthouse | **13.9.1** via Node portable `v26.15.1`, hors dépendances du projet |
| Python | 3.14.4 |
| URL testée | `http://127.0.0.1:4173/` |

### Viewports inspectés en Chrome

| Format | Viewport | Preuves |
|---|---:|---|
| Desktop | 1440 × 940 | [capture](qa-artifacts/final-regression-scan-v6/1440/00-viewport-top.png) · [planche](qa-artifacts/final-regression-scan-v6/1440/contact-sheet-1440.jpg) |
| Laptop | 1280 × 940 | [capture](qa-artifacts/final-regression-scan-v6/1280/00-viewport-top.png) · [planche](qa-artifacts/final-regression-scan-v6/1280/contact-sheet-1280.jpg) |
| Tablette | 768 × 940 | [capture](qa-artifacts/final-regression-scan-v6/768/00-viewport-top.png) · [planche](qa-artifacts/final-regression-scan-v6/768/contact-sheet-768.jpg) |
| Mobile | 390 × 844 | [capture](qa-artifacts/final-regression-scan-v6/390/00-viewport-top.png) · [planche](qa-artifacts/final-regression-scan-v6/390/contact-sheet-390.jpg) |
| Petit mobile | 360 × 844 | [capture](qa-artifacts/final-regression-scan-v6/360/00-viewport-top.png) · [planche](qa-artifacts/final-regression-scan-v6/360/contact-sheet-360.jpg) |

Rapports machine : [scan-report.json](qa-artifacts/final-regression-scan-v6/scan-report.json) · [interaction-report.json](qa-artifacts/final-regression-interactions-v6/interaction-report.json) · [Firefox](qa-artifacts/cross-browser/firefox-webdriver-final-report.json).

---

## 3. Suites statiques finales

| Commande | Résultat final |
|---|---|
| `npm run check` | **OK** — 38 ids, 28 ancres, 86 ressources, 17 images |
| `npm run check:js` | **OK** — syntaxe des 12 modules `js/` + 2 scripts `.mjs` |
| `npm test` | **32/32 assertions jsdom réussies, 0 échec** |
| `python3 -m py_compile scripts/browser_qa.py` | **OK** |
| `git diff --check` | **OK** — aucune erreur d'espace/format de patch |

`npm run check` valide aussi les ressources listées dans les `srcset`, ce qui empêche une image responsive manquante de passer inaperçue. `qa-artifacts/` et `scripts/__pycache__/` sont ignorés par git : ce sont des preuves/outils locaux, pas des fichiers nécessaires au site.

---

## 4. Scan responsive Chrome — résultats machine

Sur les cinq largeurs finales :

| Mesure | 1440 | 1280 | 768 | 390 | 360 |
|---|---:|---:|---:|---:|---:|
| Débordement horizontal du document | non | non | non | non | non |
| Erreurs console | 0 | 0 | 0 | 0 | 0 |
| IDs dupliqués | 0 | 0 | 0 | 0 | 0 |
| Nombre de `<h1>` | 1 | 1 | 1 | 1 | 1 |
| Images rendues incomplètes | 0 | 0 | 0 | 0 | 0 |
| Cibles tactiles sous dimension | 0 | 0 | 0 | 0 | 0 |

Le seul élément dont le rectangle dépasse le viewport est l'image de couverture, volontairement mise à l'échelle pour le parallax et rognée dans `.hero__media` ; elle ne produit **aucun** débordement du document.

À 1440 et 1280 px, les liens desktop visibles ont une seule ligne de 44 px de haut — plus de retour à la ligne parasite.

### Observations visuelles après correction

- **1440/1280** : la couverture est équilibrée ; la navigation blanche reste lisible grâce au voile supérieur fonctionnel ; la mascotte ne domine plus la photo.
- **768** : les trois chiffres restent lisibles en ligne ; l'indice vertical « La carte » est masqué à ce palier où il encombrait les statistiques.
- **390/360** : aucune collision des statistiques ; les CTA conservent leur hauteur tactile ; la mascotte agit comme un tampon en haut à droite.
- La barre sticky mobile s'efface à l'arrivée du footer ; la pilule de devis peut rester visible comme rappel d'une estimation en cours.
- Les images avant/après, atelier et hero sont nettes aux tailles inspectées après rééchantillonnage.

---

## 5. Interactions réelles — Chrome/CDP

Résultat final : **156/156 assertions réussies, 0 échec, 0 erreur console**.

| Contexte | Assertions |
|---|---:|
| Desktop 1440 | 65/65 |
| Mobile 390 | 85/85 |
| Mobile 390 en `prefers-reduced-motion` | 6/6 |

Détail des suites : clavier 3/3 dans chaque contexte principal ; devis 23/23 desktop et 25/25 mobile ; FAQ/comparateurs/Chronique 15/15 ; contact 14/14 ; rappel 10/10 ; navigation mobile 14/14 ; synchronisation responsive 4/4.

### Devis et calculs

Vérifié sans cliquer sur les liens sortants WhatsApp :

- 3 places de canapé × 15 DT = **45 DT**, avec la ligne exacte « Salon / canapé 3 places × 15 DT = 45 DT » ;
- ajout de 2 chaises → **65 DT** ; retrait d'une chaise → **55 DT** ;
- les boutons +/− des lignes du panneau recalculent correctement les quantités et les totaux ;
- suppression à zéro retire la ligne ;
- cas mixte vérifié : canapé + tête de lit + lustres + rideaux + voiture = **260 DT**, avec « Tête de lit — à partir de 30 DT », « Lustres — à partir de 30 DT », « Rideaux : 1 m² × 5 DT = 5 DT », « Intérieur voiture complet — 150 DT » et total libellé **« Total à partir de »** ;
- le href `wa.me/21698412507` est pré-rempli avec les lignes et le total, mais n'a jamais été ouvert ni envoyé ;
- les entrées WhatsApp génériques sont également pré-remplies avec le message d'accueil ;
- le panneau ne se docke plus automatiquement sur la carte : il s'ouvre par une action explicite, puis peut être réduit/fermé ;
- sur mobile, la pilule disparaît pendant que la feuille est ouverte et réapparaît à la fermeture ;
- le panneau est `inert` lorsqu'il est fermé, puis redevient interactif à l'ouverture.

### Comparateurs avant/après

- les quatre paires d'images avant/après — huit images — se chargent en Chrome ; Firefox contrôle aussi le chargement de l'image du premier comparateur ;
- un vrai drag souris CDP déplace le curseur à **20 %** dans le test final ;
- `ArrowRight` déplace de 50 à 52 %, `Home` revient à 0 %, `End` va à 100 % ;
- la poignée reste visible aux positions extrêmes.

### FAQ

- une seule question ouverte à la fois ;
- `aria-expanded`, classe de transition et `hidden` restent cohérents ;
- la première question ouverte au chargement est un choix de conception confirmé, pas un défaut.

### Contact, pré-remplissage atelier et rappel

- les boutons des panneaux Atelier présélectionnent le service demandé, déplacent la page vers Contact et placent le focus dans le formulaire ;
- ce déplacement est instantané en mouvement réduit ;
- champs vides : erreur visible avec `role="alert"` ;
- téléphone invalide : erreur conservée et focus déplacé sur le champ concerné ;
- email optionnel mais validé lorsqu'il est renseigné ;
- succès contact : formulaire masqué, confirmation focalisable, texte exact **« Votre demande est prête. »** ;
- succès rappel : **« Votre demande de rappel est prête. »** ;
- dans les deux cas, la copie dit explicitement que **rien n'est encore parti** et que WhatsApp est l'étape manuelle suivante.

### Navigation mobile

- ouverture du menu par un vrai événement souris CDP aux coordonnées du bouton, puis contrôle du hit-testing au-dessus de l'overlay ;
- le menu passe au-dessus de la feuille Devis ;
- le focus boucle dans le menu ; `Escape` ferme et restaure le focus ;
- activer un lien déplace le focus vers la section cible et ferme le menu ;
- le menu fermé est `inert`, ce qui empêche de tabuler dans des liens en cours de disparition ;
- à 390 × 600, le menu défile en interne (`overflow-y: auto`) : scrollHeight 677 > clientHeight 600 ;
- à hauteur plus confortable, le téléphone et la promesse restent visibles sans défilement ;
- en rotation/redimensionnement vers desktop, le menu se ferme, redevient `inert` et le verrou de scroll du body est retiré.

### Feuille Devis mobile et synchronisation responsive

- `Escape` et clic extérieur ferment ;
- la fermeture par `Escape` restaure le focus sur le déclencheur lorsque celui-ci existe encore ;
- le focus est contenu dans la feuille tant qu'elle est ouverte ;
- `role="dialog"` et `aria-modal="true"` sont posés uniquement dans son état modal mobile ;
- au passage mobile → desktop, le verrou `devis-sheet-open`, `role` et `aria-modal` sont retirés ;
- au retour desktop → mobile, l'état modal est correctement restauré.

### Chronique

- section épinglée et progression des actes vérifiées en scroll réel ;
- en mouvement réduit, l'épinglage est désactivé et le contenu reste accessible.

### Liens

43 liens inspectés par run : **0 ancre interne orpheline**. Les destinations externes sont limitées aux schémas attendus `https` (wa.me), `tel:` et `mailto:`. Les liens `target="_blank"` inspectés portent `rel="noopener"`.

---

## 6. Accessibilité

### Résultats Lighthouse

- Mobile : **100/100**
- Desktop : **100/100**

Aucun audit d'accessibilité Lighthouse en échec dans les deux rapports finaux.

### Clavier et focus vérifiés dans le navigateur

- le skip-link devient visible, s'active et déplace réellement le focus sur `<main>` ;
- `<main>` et les sections d'ancrage disposent de `tabindex="-1"` pour recevoir le focus programmatique, sans anneau persistant parasite ;
- les éléments interactifs testés présentent un anneau visible adapté clair/sombre ;
- la séquence Tab atteint navigation, CTA, quantités, sliders, FAQ et formulaires ;
- menu mobile et feuille Devis mobile possèdent des boucles/pièges de focus adaptés à leur état modal ;
- les surfaces fermées sont retirées de la navigation grâce à `hidden` et/ou `inert` ;
- les sorties `Escape` restaurent un contexte de focus cohérent.

### Sémantique

- un seul `<h1>` ; aucun id dupliqué ;
- questions FAQ encapsulées dans des `<h3>` avec boutons et régions nommées ;
- sliders avec `role="slider"`, bornes et `aria-valuenow` ;
- erreurs contact reliées aux champs avec `aria-invalid`/`aria-describedby` ;
- confirmation focalisable après soumission ;
- statut de devis en `role="status"` ;
- le bouton de réduction du devis référence le panneau avec `aria-controls` ;
- la feuille mobile reçoit dynamiquement `role="dialog"` et `aria-modal="true"` seulement lorsque ces sémantiques sont exactes.

### Contrastes recalculés (WCAG 2.1)

| Paire | Ratio | Verdict |
|---|---:|---|
| encre sur papier | 16,90:1 | AAA |
| `ink-50` sur papier / papier-dim | 4,91 / 4,77:1 | AA |
| `gold-deep` sur papier / papier-dim | 4,97 / 4,59:1 | AA |
| anneau focus sur papier | 4,68:1 | ≥3:1 non-texte |
| anneau focus sur noir | 13,08:1 | ≥3:1 non-texte |
| papier sur noir | 17,06:1 | AAA |
| or sur noir | 10,68:1 | AAA |
| texte blanc 70 % sur noir | 8,76:1 | AAA |
| texte blanc 50 % sur noir | 5,04:1 | AA |
| texte noir profond sur or | 11,62:1 | AAA |
| texte WhatsApp `#062b16` sur `#25d366` | 7,76:1 | AA |

### Mouvement réduit

Suite dédiée : **6/6**.

- media query réellement active dans le contexte émulé ;
- épinglage Chronique désactivé ;
- aucun contenu `reveal` ne reste masqué ;
- ligne de devis écrite immédiatement, sans animation de frappe ;
- suppression de ligne immédiate, sans animation Web Animations API ;
- pré-remplissage Atelier → Contact instantané, sans scroll smooth forcé.

---

---

## 7. Suites en cours de consolidation

Les mesures Lighthouse, la vérification croisée Firefox, le registre des défauts et les limites restantes sont repris dans la version finale du rapport.
