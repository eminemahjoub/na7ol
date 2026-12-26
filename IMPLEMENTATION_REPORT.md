# IMPLEMENTATION REPORT — Bee Clean, redesign corporate

Rapport d'implémentation du redesign complet « Precision, clarity, trust »,
validé en phase 2 du MASTER PROMPT (direction corporate premium — en remplacement
de la direction éditoriale « Le Journal de l'Atelier », rejetée).
Date : 2026-12-25. Aucun commit, aucun push, aucun déploiement effectué sans
autorisation.

---

## 1. En une phrase

Le site est passé d'une publication d'atelier éditoriale (serif Fraunces,
folios, mascotte, statistiques invérifiables) à un **site corporate de société
de nettoyage** : vidéo de nettoyage en héros, typographie Inter, palette
noir/jaune abeille disciplinée, preuves honnêtes, conversion par demande de
devis WhatsApp sans aucune simulation d'envoi.

## 2. Ce qui a été construit

### Structure de la page (ordre réel)

1. **Navigation** — sticky, compacte (72 px), logo Bee Clean, 4 entrées
   (Accueil, Nos services, À propos, Contact), CTA jaune « Demander un devis » ;
   menu mobile plein écran accessible (focus piégé, `Esc`, wrap clavier).
2. **Héros vidéo** — vidéo de nettoyage en boucle (autoplay, muette, inline,
   sans contrôles), overlay sombre uniforme, H1 « La propreté, notre
   engagement. », promesse exacte du brief, double CTA, micro-preuves factuelles.
3. **Ils nous font confiance** — section réutilisable pilotée par données,
   **masquée** tant qu'aucun logo réel autorisé n'existe.
4. **Nos services** — deux grandes cartes (résidentiel / professionnel) avec
   photographies, listes de prestations vérifiables, CTA de pré-remplissage du
   formulaire, plus un bandeau « fin de chantier / après travaux ».
5. **Estimation rapide et transparente** — module à la carte conservé en
   position secondaire (décision validée) : 8 prestations tarifées en TND,
   steppers +/−, lignes détaillées, total animé, fourchettes « à partir de »
   honnêtes, préparation WhatsApp.
6. **Pourquoi choisir Bee Clean ?** — 4 avantages factuels, sans statistiques.
7. **À propos** — identité, mission, approche ; photographie avec badge
   « Visuel d'illustration ».
8. **Nos réalisations** — structure réutilisable, masquée sans photos réelles.
9. **Comment ça marche ?** — 4 étapes du parcours client réel.
10. **Témoignages** — structure réutilisable, masquée sans avis vérifiés.
11. **Bandeau CTA final** — noir, double CTA.
12. **Contact / Demander un devis** — formulaire complet (nom, téléphone,
    email, type de client, type de prestation, ville, description, préférence
    de contact), validation champ par champ, honeypot anti-spam, coordonnées,
    zone d'intervention.
13. **Footer** — noir, logo, description, navigation, services, contact,
    confidentialité honnête, copyright.

### Direction visuelle

- Palette exacte du brief : jaune `#F5C928` (CTA, accents, icônes), noir
  `#171717` (titres, footer, sections sombres), blanc, gris clair `#F4F4F1`,
  gris `#6B7280`. Distribution ≈ 60/25/15 mesurée visuellement.
- Typographie Inter exclusive (variable, auto-hébergée) — Fraunces retirée du
  système chargé.
- Rayons stricts (4–6 px), ombres quasi nulles, hiérarchie par contraste et
  espacement, eyebrow à tiret jaune, icônes linéaires simples.
- Aucun motif nid d'abeille, aucune mascotte cartoon, aucune esthétique
  panneau de chantier.

### Vidéo de héros

- Source : Pexels vidéo 10567296 (Ron Lach, licence Pexels — usage commercial
  libre, attribution non requise).
- Montage **aller-retour** d'un extrait de nettoyage de bureau (5 s + 5 s
  inversées = boucle de 10 s sans couture visible, vérifiée image par image).
- Encodage : `hero-cleaning.mp4` H.264 **1,26 Mo** · `hero-cleaning.webm` VP9
  **0,81 Mo** · 1280×674 · 25 i/s · sans piste audio.
- Posters WebP régénérés depuis la même vidéo (768/1280/1600) + image OG
  1200×630 — continuité visuelle exacte entre poster et vidéo.
- Chargement différé des sources (`preload="none"`, sources attachées par
  `main.js`), poster préchargé en `fetchpriority="high"`, repli statique en
  `prefers-reduced-motion` (vérifié en émulation CDP).

**Incident de licence détecté et corrigé en cours de QA** : la vidéo
initialement retenue (Mixkit 45039) était en réalité publiée sous licence
Mixkit **Restricted** (usage personnel uniquement) — inutilisable pour un site
commercial. Elle a été intégralement remplacée par la vidéo Pexels ci-dessus,
dont la licence a été vérifiée sur la page de l'asset et la page de licence
officielle.

### Photographie

Toutes les images utilisées sont des photos Pexels vérifiées (licence
commerciale libre) et **marquées « Visuel d'illustration »** dans l'interface
pour ne jamais les présenter comme des réalisations de Bee Clean :

| Usage | Source Pexels | Auteur |
|---|---|---|
| Nettoyage résidentiel | photo 6197046 | Tima Miroshnichenko |
| Nettoyage professionnel | photo 6195120 | Tima Miroshnichenko |
| Fin de chantier | photo 6197111 | Tima Miroshnichenko |
| À propos (chariot) | photo 34516670 | Caleb Oquendo |

La provenance a été confirmée par **comparaison pixel à pixel** avec les
originales du CDN Pexels (différence moyenne < 0,5/255 pour chaque paire). La
photo « fin de chantier » initiale, de provenance invérifiable (« usage
démonstratif » dans l'ancien NOTICE), a été remplacée. Les textes alternatifs
décrivent ce que les images montrent réellement.

### Conversion honnête

- Le formulaire valide, puis **prépare** un message WhatsApp structuré ;
  l'état de succès dit explicitement « Votre demande est prête… Rien n'est
  encore parti » — jamais « envoyé ».
- Honeypot invisible bloquant les soumissions automatisées.
- Préférence de contact (WhatsApp / téléphone / email) intégrée au message.
- Boutons « Demander une étude » des services pré-remplissent le type de
  prestation et amènent au formulaire.
- Point d'extension documenté pour brancher un endpoint serveur ultérieur.

### SEO et données structurées

- `fr-TN`, titre et meta description naturels (sans bourrage de mots-clés),
  canonical, Open Graph/Twitter complets, sitemap + robots.txt à jour,
  manifest aligné sur la nouvelle identité.
- JSON-LD `CleaningService` : nom, zone (Grand Tunis), téléphone, email,
  catalogue d'offres avec les prix réellement affichés — **aucun** horaire,
  mode de paiement, note ou avis inventé.
- JSON-LD `FAQPage` reprenant les 6 questions réelles de la page.

### Accessibilité

- Skip-link, landmarks, un seul H1, hiérarchie de titres continue.
- Focus visibles adaptatifs (clair/sombre), cibles tactiles ≥ 44 px.
- Validation formulaire : `aria-invalid`, `aria-describedby` par champ, focus
  déplacé sur le premier champ en erreur, résumé d'erreurs.
- `aria-live` pour le total de l'estimation et les états du formulaire.
- Accordéon FAQ mono-ouverture avec `aria-expanded`/`aria-controls`.
- Vidéo décorative `aria-hidden`, repli réduit de mouvement complet.

## 3. Ce qui a été préservé de l'existant

- Pile technique sans framework ni build (conforme au brief §11).
- Moteur d'estimation à la carte (réécrit en version simple et honnête).
- Validation de formulaire, deep-links WhatsApp, menu mobile accessible,
  accordéon FAQ — réécrits proprement pour le nouveau markup.
- Harness de QA navigateur Chrome (CDP) — réécrit pour le contrat corporate
  et complété par un harness Firefox/WebDriver nouveau (`scripts/firefox_qa.py`).
- Configuration centrale des coordonnées (`js/config.js`).

## 4. Nettoyage documentaire

- `README.md`, `NOTICE.md`, `IMPLEMENTATION_REPORT.md`, `QUALITY_ASSURANCE.md`
  réécrits pour la direction corporate.
- Les documents de la direction éditoriale rejetée (`DESIGN_DIRECTION.md`,
  `DESIGN_SYSTEM.md`, `REDESIGN_PLAN.md`, `WEBSITE_AUDIT.md`,
  `COMPETITOR_RESEARCH.md`, `CHANGELOG.md`) sont conservés comme archives
  historiques mais marqués comme **non applicables** au site actuel.
- Fichiers orphelins connus (non chargés, conservés sur disque) :
  `css/grain.css`, `css/temoignages.css`, `js/chronique.js`, `js/compare.js`,
  `js/counters.js`, `js/parallax.js`, `js/stickybar.js`, anciennes images
  éditoriales `assets/img/*` hors `corporate/`, fichiers Fraunces dans
  `fonts/`, visuels de mascotte dans `assets/brand/`. Suppression possible après
  validation — non effectuée ici par prudence.

## 5. Informations manquantes à confirmer par Bee Clean

1. **Téléphone / WhatsApp / email / domaine** — repris de l'existant mais non
   confirmés (`js/config.js` porte l'avertissement).
2. **Zone d'intervention réelle** et horaires (absents du JSON-LD tant que
   non confirmés).
3. **Validité des prix affichés** à la carte.
4. **Logos clients** autorisés, **photos de réalisations réelles**,
   **témoignages** autorisés — les sections sont prêtes (`js/content.js`).
5. **Liens sociaux**, mentions légales (raison sociale, registre), politique
   de confidentialité formelle.
6. **Endpoint serveur** si l'on veut un envoi de formulaire sans WhatsApp.

## 6. Limites connues

- Photographie de stock en attendant les prises de vue réelles (signalée
  honnêtement dans l'interface).
- Le bac de la photo « À propos » porte une marque de fabricant visible dans
  la scène réelle (branding incident, autorisé par la licence, à remplacer
  avec les photos réelles).
- Le serveur de test local (HTTP/1.0 sans compression ni cache) sous-estime la
  performance de production ; les mesures Lighthouse sont néanmoins déjà dans
  la cible — détail dans `QUALITY_ASSURANCE.md`.
- Tests réalisés sur Chrome et Firefox headless Linux ; pas de test sur
  appareil physique ou Safari.

## 7. QA — synthèse

- Contrôles statiques : `check` ✓ · `check:js` ✓ · smoke **67/67** ✓
- QA Chrome (scan 1920→360) : aucun débordement horizontal, zéro erreur
  console, ancres internes valides
- QA interactive Chrome : **140/140 assertions** (clavier, estimation, FAQ,
  vidéo, formulaire, navigation mobile, synchronisation responsive, mouvement
  réduit)
- QA croisée Firefox : vidéo en lecture, estimation, validation, navigation —
  zéro erreur JS
- Lighthouse : **mobile 99/100/100/100 · desktop 100/100/100/100**

Détail mesuré et preuves : `QUALITY_ASSURANCE.md`.
