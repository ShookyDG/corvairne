# Les Bannières de Corvaine

Jeu de conquête médiéval pour 2 à 6 seigneurs, humains ou gérés par l'ordinateur. Six cartes au choix : l'île de Corvaine, le monde, l'Archipel des Tempêtes (routes maritimes fermées à chaque tour de table) les Terres de Braise (un volcan menace des fiefs), les Deux Rivages (deux continents et des ports tous reliés, pensée pour le Trône Vacant) et Vieille-Rive (une ville en ruine, un fleuve et des ponts noyés par la crue, pensée pour la Nuit des Morts). Règles classiques de conquête aux dés : renforts, attaques à 3 dés contre 2, cartes à échanger, missions secrètes ou conquête totale. Deux modes nocturnes : la Nuit des Morts (chacun pour soi) et la Veillée commune (tous ensemble contre les hordes), réglables dans `NUIT` et `PRESAGES` (`public/jeu.js`). Le Trône Vacant ajoute de l'or, des conseillers, des châteaux et des ambitions secrètes, réglables dans `TRONE`, `CONSEIL` et `AMBITIONS`.

- **TV + téléphones** : la carte s'affiche sur le grand écran, chacun joue depuis son téléphone.
- **Un seul écran** : chacun joue à son tour sur le même appareil. La partie est gardée dans le navigateur.

## Mettre en ligne

1. **GitHub** : crée un dépôt et mets-y le contenu de ce dossier (`public`, `src` et `test` compris, sans `node_modules`).
2. **Cloudflare** : ouvre « Workers & Pages », crée une application et importe le dépôt GitHub.
3. Garde le nom `corvaine` (identique à `name` dans `wrangler.jsonc`), laisse la commande de build vide, vérifie que la commande de déploiement est `npx wrangler deploy`, puis valide.
4. Ouvre l'adresse en `workers.dev` sur la télé ou l'ordinateur.

Ensuite, chaque modification envoyée sur GitHub remet le jeu en ligne.

## Tester sur son ordinateur

Il faut Node.js 22 ou plus récent.

    npm install
    npm run dev

Ouvre http://localhost:8787, ou l'adresse IP de l'ordinateur pour que les téléphones du même wifi puissent rejoindre. `npm test` vérifie les cartes et les règles, puis fait jouer des robots.

## Où modifier quoi

| Fichier | Contenu |
| --- | --- |
| `public/jeu.js` | Les règles, les réglages (`REGLAGES`), les missions, les cartes et les robots |
| `public/carte.js` | La liste des cartes (`CARTES`), leur fabrication, les noms des fiefs et des royaumes |
| `public/terre.js` | Les données de la carte du monde, fabriquées par `outils/terre.mjs` |
| `public/dessin.js` | Le dessin de la carte et des blasons |
| `public/table.js`, `public/ecran.html` | Le grand écran |
| `public/commande.js`, `public/jouer.html` | Le panneau du joueur et le téléphone |
| `public/local.html` | Le mode un seul écran |
| `public/commun.js` | La connexion |
| `public/effets.js` | Les effets visuels : armées, météo, volcan, feux d'artifice |
| `public/son.js` | La musique et les bruitages |
| `public/musique.mp3` | La musique d'ambiance, à remplacer par un fichier du même nom pour en changer |
| `public/lecon.js`, `public/tuto.html` | Le tutoriel : les étapes et leurs textes |
| `public/tuto.js` | Le moteur du tutoriel |
| `public/eveil.js` | Empêche l'écran de s'éteindre |
| `src/index.js` | Le serveur : salles, connexions, sauvegarde |

Si tu changes la structure d'une partie sauvegardée, augmente `VERSION` dans `public/jeu.js`.

Crédits : musique « March of Empires » par NewPhilodendron68 ; contours du monde Natural Earth (domaine public) ; polices Grenze Gotisch et Alegreya Sans (SIL Open Font License) ; QR code par `qrcode-generator` de Kazuhiko Arase (licence MIT).
