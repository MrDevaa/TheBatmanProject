# TheBatmanProject

Site de fan dédié à l'univers de Batman. Projet d'apprentissage créé en 2022 en HTML/CSS/JavaScript,
refait en **Vue 3 + TypeScript** avec **Vite**, **Vue Router**, **Pinia**, **GSAP** et **Lenis**.

Direction artistique inspirée des sites « expérience » cinématographiques : noir profond,
capitales fines très espacées, grain de film, défilement fluide et animations GSAP.

> Site non officiel, sans lien avec DC Comics ni Warner Bros.

## Les pages

| Page | Contenu |
|---|---|
| Accueil | Bat-signal en 3D (WebGL) qui suit la souris, citation, frise horizontale des films (défilement épinglé), index des sections |
| Films | Recherche, filtres (réalisateur, acteur, favoris) et fiche détaillée de chaque film |
| Réseau | Graphe des relations entre Batman, ses alliés et ses ennemis (liens tracés au scroll) |
| Personnages | Les alliés : Alfred, Gordon, Robin, Batgirl, Catwoman, Lucius Fox |
| Ennemis | Tableau d'enquête plein écran (glisser, zoomer) : 18 portraits reliés par leurs liens, et un dossier détaillé pour chacun |
| Acteurs | Frise des acteurs de Batman depuis 1943 + vote « Mon Batman préféré » |
| Arsenal | Les Batmobiles et les gadgets |
| Univers | Séries, animation, films dérivés et jeux vidéo |
| Gotham | Carte interactive de Gotham City |
| Batcomputer | Terminal pour consulter les dossiers (`aide`, `dossier joker`, `signal`…) |
| Quiz | Les énigmes du Sphinx : 12 questions, meilleur score mémorisé |

En haut à droite : **Son** (ambiance pluie de Gotham, générée par le navigateur, coupée par défaut),
**Réglages** (ambiance rouge « The Batman » ou jaune « classique », curseur personnalisé) et **Menu**
(menu plein écran, avec une **recherche** dans tout le site : films, personnages, lieux, gadgets…). Les réglages, favoris, score et vote sont enregistrés dans le navigateur.

## Animations

| Effet | Où | Outil |
|---|---|---|
| Emblème qui se dessine + compteur | écran de chargement | GSAP DrawSVG |
| Titres en lignes masquées, lettres qui sortent du flou | partout (`v-reveal:lines`, `v-reveal:blur`) | GSAP SplitText |
| Apparition au scroll | partout (`v-reveal`) | GSAP ScrollTrigger |
| Frise horizontale épinglée | accueil | ScrollTrigger (pin + scrub) |
| Parallaxe de l'ouverture | accueil | ScrollTrigger |
| Bat-signal 3D : faisceau, nuages, pluie, ville | accueil (chargé à part) | three.js |
| Rideau entre les pages | toutes les pages | GSAP |
| Menu plein écran | header | GSAP |
| Curseur point + anneau | souris uniquement | GSAP quickTo |
| Défilement fluide | tout le site | Lenis |

Toutes les animations sont désactivées si le système demande de réduire les mouvements. Sans WebGL
ou dans ce cas, l'accueil garde un faisceau en CSS à la place de la 3D.

## Démarrer

Prérequis : Node.js `^20.19` ou `>=22.12`.

```bash
npm install
npm run dev          # serveur de développement : http://localhost:5173
```

| Commande | Rôle |
|---|---|
| `npm run build` | vérification TypeScript + build de production dans `dist/` |
| `npm run preview` | prévisualiser le build |
| `npm test` | tests unitaires (Vitest) |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run images` | convertit les nouvelles images JPG/PNG de `src/assets` en WebP |
| `npm run portraits` | retélécharge les photos du tableau des ennemis |

## Mise en ligne

`npm run build` produit le site statique dans `dist/`, à déposer chez n'importe quel hébergeur
(Netlify, Vercel, un serveur web…). Deux réglages :

- l'adresse publique du site, dans `.env` (`VITE_SITE_URL`), sert à l'image de partage ;
- si le site est servi dans un sous-dossier (ex. `/TheBatmanProject/`), lancez le build avec
  `BASE_PATH=/TheBatmanProject/ npm run build`, et copiez `dist/index.html` en `dist/404.html`
  pour que les liens directs vers une page fonctionnent.

## Structure

```
src/
  main.ts                 point d'entrée (Pinia, routeur, polices)
  App.vue                 header, pages, footer, cookies, Bat-signal
  router/                 routes et titres des pages
  views/                  une vue par page
  components/             header, menu, frise, ouverture, curseur, son, modale…
  stores/                 Pinia : préférences, favoris, quiz, vote
  data/                   films, personnages, acteurs, arsenal, univers, Gotham, quiz
  utils/                  logique testée (filtres, réseau, Batcomputer, quiz, sons)
  animations/             GSAP (plugins, courbes) et défilement fluide Lenis
  three/                  scène WebGL du Bat-signal (three.js, chargée seulement sur l'accueil)
  directives/reveal.ts    v-reveal : apparitions au scroll (fondu, lignes, flou)
  assets/                 images WebP
  styles/main.css         variables, thèmes et styles globaux
```

Les données se modifient dans `src/data/` : pour ajouter un film, un ennemi ou une question au quiz,
il suffit d'ajouter une entrée au tableau correspondant.

## Photos du tableau des ennemis

Les portraits sont des photos des acteurs qui ont joué chaque personnage au cinéma, prises sur
**Wikimedia Commons** sous licence libre (CC BY, CC BY-SA, CC0). Chaque dossier affiche l'acteur,
le film et le crédit de la photo (auteur, licence, lien), comme l'exigent ces licences.

```bash
npm run portraits            # retélécharge toutes les photos dans src/assets/ennemis/
npm run portraits joker bane # seulement certains personnages
```

Le choix des acteurs est dans `scripts/fetch-portraits.mjs`, les crédits dans
`src/data/portraitCredits.json`. Sans photo libre disponible (Nora Fries, Silence), la fiche garde
un portrait « dossier » dessiné. Pour ajouter une photo vous-même : déposez `<identifiant>.jpg`
dans `src/assets/ennemis/`, lancez `npm run images`, et ajoutez son crédit au fichier JSON.
