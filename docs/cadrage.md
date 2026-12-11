# Cadrage — Brick Blaster Remastered

> V1 validée le 30/10/2026, V2 cadrée le 11/11/2026, mis à jour le 10/12/2026. Référence technique du jeu d'origine : [`BRICK_BLASTER_ANALYSE.md`](../BRICK_BLASTER_ANALYSE.md).

## Objectif

Remake **fidèle** de Brick Blaster (Eclipse, 1999) : mêmes règles, plus le confort moderne. Le .exe garde les assets d'origine, le site a ses propres assets libres (voir § Assets). Le remake corrige ce qui rend l'original injouable aujourd'hui sous Windows : la souris saccadée ou trop lente (réglage limité aux entiers de −5 à +5) et le plantage dès que le jeu perd le plein écran (Alt+Tab, capture d'écran).

## Utilisateurs

- **V1** : le porteur du projet seul, en local sur sa machine.
- **V2** : des joueurs publics, sur un site web qui accueille le jeu, avec des comptes et un classement en ligne partagé.

Projet personnel, qui alimentera un portfolio. Pas d'échéance.

## Périmètre V1

- Partie solo complète, avec toutes les règles décodées de l'original (analyse §4 et §5) :
  - 5 comportements de briques pour 6 valeurs (normale, 4 coups sous 2 valeurs, fantôme, indestructible, téléporteur) ;
  - rebond sur la raquette à 2 angles, accélération progressive, anti-boucle infinie ;
  - 23 bonus en solo sur les 24 de la table, `collision` ne servant qu'à deux joueurs (tirage exact, un seul actif à la fois, durée 600 ticks) ;
  - monstres, score, vies, vie supplémentaire.
- Mode coopératif à deux joueurs, avec les règles décodées de l'original (analyse §4.6) : score et vies communs, une balle par joueur, vie perdue dès qu'il reste moins de 2 balles, bonus durables propres à chaque joueur, `collision`, joueur 2 au clavier (flèches et Espace) ou joué par l'ordinateur, table des scores coop. Le joueur 1 garde la souris et tire au bouton, à Ctrl ou à Entrée ; ses flèches et Espace passent au joueur 2 dans une partie au clavier. Le joueur 2 a ses couleurs de l'original (raquette et canons). Écarts assumés : son clavier accélère comme celui du joueur 1, et il tire à Espace, à côté des flèches, au lieu de Ctrl. Le joystick du joueur 2 (menus 3 et 7) n'est pas porté.
- Mode démo de l'original, lancé par le quadrant du menu ou après 600 ticks sans action : la raquette suit la balle par la règle de 1999 (analyse, Démo), pas par une IA moderne.
- Les 2 mondes d'origine (espace, arcade) et leurs 80 niveaux, 40 par monde, avec leurs fonds.
- Contrôle à la souris (Pointer Lock, sensibilité continue réglable), plus le clavier.
- Sons, musiques MOD d'origine, 3 difficultés.
- Menus d'origine (boutons ronds à 4 quadrants), meilleurs scores et réglages conservés localement.
- Les animations FLC, jouées comme dans l'original : `intro.flc` dans les crédits, `blaster.flc` sur l'écran de fin dans le .exe seulement (le navigateur passe directement au texte de fin).
- Deux livrables : une version navigateur et un **.exe Windows 10+**.
- Meilleurs scores de la version navigateur : une table par monde et par difficulté, écart assumé avec l'original (analyse, Écrans et meilleurs scores). Le .exe garde la table unique. Le 3e monde, « Limbes », occupe le bouton vide du menu Monde et a ses tables sans autre changement.
- Fin de partie de la version navigateur, tous mondes : 1000 points par vie restante après le dernier niveau, écart assumé avec l'original. Le .exe ne les compte pas.
- Vitesses de la version navigateur, tous mondes : départ 3/4/5 au lieu de 2/3/4, paliers 3/3/4 au lieu de 2/3/3, accélération tous les 1000 ticks en difficile au lieu de 1500. Écart assumé avec l'original, le jeu étant trop simple. Le .exe garde `blaster.cfg`.
- Raquette au clavier, navigateur et .exe : partie de la vitesse d'origine (2 × la vitesse de départ de `blaster.cfg`), elle gagne 1 px par tick tant que la flèche reste appuyée, jusqu'à 16 px par tick. Écart assumé : l'original ne donne le clavier qu'au joueur 2 du duel, à vitesse fixe, trop lente pour suivre la balle.
- Volume, navigateur et .exe : un seul réglage pour la musique et les effets. Les effets valent 2 × le volume de la musique, plafonnés à 64 : au réglage par défaut, le couple d'origine (32, 64) ; à 0, le silence. Écart assumé : la barre du menu de l'original ne règle que la musique et laisse les effets à 64 (analyse, §4.5).
- 3e monde « Limbes », version navigateur uniquement : 50 niveaux originaux, versionnés dans `packages/game/src/data/limbesLevels.ts`. Ses 8 fonds sont des orbitales de l'hydrogène calculées par `tools/limbes/make_backgrounds.py`, 3 musiques MOD qui changent tous les 3 niveaux, ramenées par un gain au niveau de la musique d'espace (fichiers inchangés), écart assumé avec l'original (sources et licences dans `CREDITS.md`), ses sprites et sa palette ceux du monde espace. Aucune brique ne doit y rester hors d'atteinte : au plus 25 passages de raquette pour la dernière brique et moins de 10 000 ticks par niveau pour un joueur simulé (analyse, §4). Le L du bouton rose est dessiné par le code, sans image ajoutée. Le .exe garde le bouton vide.

## Exclusions V1

| Élément | Statut |
|---|---|
| Mode duel | Plus tard : toutes ses règles sont maintenant décodées, `collision` compris (analyse §4.6). |
| Joystick du joueur 2 (menus 3 et 7) | Abandonné le 11/12/2026 : décodé (analyse §4.6), sans place sur le site. |
| Éditeur de niveaux | Plus tard, éventuellement |
| Choix du skin par le joueur (version navigateur) | V2, avec le site web |
| Classement en ligne, backend, authentification | V2 |
| Version mobile et tactile | Exclue |
| Autres langues que le français | Exclues |

## Critère de fin de la V1

On peut finir les niveaux d'un monde, du menu jusqu'à l'écran « félicitations », sans bug bloquant. Le comportement est identique à l'original sur tous les points documentés dans l'analyse. La version navigateur et le .exe fonctionnent **hors ligne**.

## Stack et choix techniques

| Choix | Justification |
|---|---|
| **TypeScript + Canvas 2D + Vite**, sans framework de jeu ni React | Une boucle de jeu n'a rien à gagner avec React, et un moteur (Phaser…) cacherait la physique décodée qu'on doit reproduire exactement. |
| Rendu en **640×480 logique**, mis à l'échelle en pixels nets (`imageSmoothingEnabled = false`), plein écran optionnel | C'est la résolution des assets. |
| **Moteur déterministe** : pas fixe à 60 Hz, hasard à graine | La cadence de l'original : un tick par rafraîchissement de son mode d'écran à 60 Hz (analyse §4.2), et non son timer de 20 ms comme on l'a d'abord cru. Le remake tournait à 50 Hz jusqu'à la recette V1. Rend possible, en V2, la vérification des scores côté serveur. |
| **chiptune3** (libopenmpt en WebAssembly), intégré au projet et non chargé depuis un CDN | Lit les musiques MOD d'origine, fidèle et léger. Fonctionne hors ligne. |
| **Décodeur FLC maison** | Format 8 bits simple, sans dépendance, rendu exact. |
| **localStorage** | Meilleurs scores et réglages, sans backend. |
| **Electron + electron-builder** | .exe Windows sans nouvelle techno (pas de Rust). Le poids (~150 Mo) est sans importance pour un usage personnel. Le code du jeu reste identique : passer à Tauri plus tard ne changerait que l'emballage. |
| **Vitest**, sur la logique de jeu uniquement | Les règles sont connues exactement (rebond, tirage des bonus, téléportation, score…) : les tests vérifient qu'on les respecte et empêchent les régressions. Pas de tests sur le rendu. |
| **ESLint** (typescript-eslint) + **Prettier** | Configuration standard. |
| Aucun backend, aucune base de données, aucune API externe | Inutiles en V1. |

## Périmètre V2

La V2 est un site web qui accueille le jeu. Simplicité et sécurité priment : le front ne fait qu'afficher, le back contrôle tout (droits, validation de chaque requête, validation de chaque score). Site en français uniquement, pour ordinateur : sur mobile, une page explique que le jeu demande une souris et un clavier.

### Parcours

- **Accueil** : présentation du jeu, deux actions, « Essayer » et « S'inscrire », et « Se connecter » dans la navigation. Un joueur déjà connecté est envoyé directement sur son profil.
- **Essayer** : une seule partie, verrouillée en monde espace, difficulté moyenne. À la fin, le joueur voit sa table des scores mais ne peut y inscrire son score qu'après inscription. S'il refuse, il retourne à l'accueil, seul chemin pour rejouer. S'il s'inscrit, son score entre dans sa table espace / moyen, puis il arrive sur son profil.
- **Profil** (connecté uniquement) : trois entrées, « Jouer », « Stats », « Télécharger ». Le joueur y change son pseudo et son avatar.
  - **Jouer** : le jeu complet de la version navigateur, à une différence près : le quadrant coop est remplacé par le mode **PvP**, une partie solo sur le Limbes dont le score entre dans le classement en ligne. Ce n'est pas un duel en réseau.
  - **Stats** : une modale avec toutes les statistiques du joueur.
  - **Télécharger** : le .exe de la V1, qui garde son mode coop.

### Scores et classements

- **Espace et arcade** : tables privées par monde et par difficulté, visibles du seul joueur, stockées sur le serveur et liées au compte. Elles remplacent les tables locales de la version navigateur.
- **Limbes (PvP)** : un classement en ligne par difficulté, partagé entre tous les joueurs. Un joueur peut y avoir plusieurs entrées. La base garde les 1000 meilleurs scores de chaque difficulté, le site affiche le top 100.
- **Survol d'un joueur** dans le classement : avatar, pseudo, meilleur score, parties jouées. Le reste du profil reste privé.
- Le nom affiché dans une table est le pseudo du compte.
- **Tout score est rejoué par le serveur** avant d'être enregistré, essai compris : le serveur fournit la graine au lancement, le client renvoie le journal de ses entrées tick par tick, le serveur rejoue la partie avec le moteur et ne retient que son propre résultat. Un score envoyé seul est refusé. La partie d'essai est rattachée à une session anonyme et expire si le joueur ne s'inscrit pas.

### Stats

Chaque partie, quel que soit le monde, est envoyée au serveur et donne une ligne : monde, difficulté, score, niveau atteint, durée, date. Une ligne de compteurs par joueur est mise à jour à chaque partie : parties jouées, temps de jeu total, meilleur score par monde et par difficulté, niveau maximal atteint, briques cassées, vies perdues. La modale affiche ces compteurs et l'historique des dernières parties.

Le journal d'entrées note ce que le moteur reçoit à chaque tick (déplacement de la raquette, tir, pause), les ticks identiques regroupés (`packages/game/src/game/replay.ts`). Mesure sur une partie de test de 24 382 ticks (6 min 46 s) : 65 Ko de JSON, 4,7 Ko une fois compressé. Une souris humaine bouge presque à chaque tick : il faut compter jusqu'à environ 3 octets de JSON par tick avant compression, soit environ 0,6 Mo par heure de jeu. Le serveur refuse tout journal qu'un joueur ne peut pas produire : pause là où le jeu l'interdit, entrée pendant une pause, déplacement non entier ou démesuré, entrée après la fin, plus de 10 heures de jeu. Le journal est supprimé après validation, sauf pour les scores du top 1000 du Limbes, gardés pour pouvoir les revérifier.

### Comptes

- Inscription par email et mot de passe, sans condition d'âge : le compte repose sur l'exécution du contrat (RGPD, art. 6.1.b), pas sur le consentement, donc la règle des 15 ans (art. 8, loi Informatique et Libertés art. 45) ne s'impose pas. L'audit `/conform-cnil` du 22/11/2026 laisse ce point à faire confirmer par un juriste (capacité des mineurs à contracter, point B3).
- Email vérifié par un lien avant la première connexion, valable 24 heures. Un compte jamais vérifié est supprimé au bout de 7 jours. Un compte inutilisé pendant 3 ans (1 096 jours) est supprimé, après un email d'avertissement envoyé 30 jours avant ; détail dans [`merise.md`](merise.md) § 9. Mot de passe oublié : un lien de réinitialisation envoyé à l'adresse du compte, valable 1 heure et à usage unique ; il vérifie aussi l'email, et déconnecte tous les appareils. Pas de double authentification.
- Mot de passe : 12 caractères au moins, avec une minuscule, une majuscule, un chiffre et un caractère spécial (recommandation CNIL, délibération 2022-100). Haché avec scrypt (N = 2¹⁷, r = 8, p = 1, sel aléatoire), fourni par Node : aucune dépendance. Les paramètres sont écrits dans le hash, pour pouvoir les relever plus tard.
- Pseudo : 15 caractères au plus, la limite de la table des scores du jeu (analyse, Écrans et meilleurs scores), unique sans tenir compte de la casse, filtré contre les insultes, modifiable. Il se choisit dans le profil, pas à l'inscription : à la création du compte, le serveur attribue un pseudo provisoire unique, « Joueur » suivi d'un numéro (par exemple `Joueur48213`), et le profil invite à le changer. Le motif « joueur » suivi de chiffres est réservé à ces pseudos provisoires. Un pseudo fait au moins 3 caractères, lettres sans accent, chiffres, espaces et ponctuation simple : le jeu ne sait écrire que l'ASCII et met les noms en minuscules (0x408D3C).
- Avatar choisi parmi une galerie prédéfinie de 9 avatars : aucun envoi d'image, donc aucun contenu à modérer.
- Réglages enregistrés sur le compte et recopiés en localStorage : le volume de la musique et la sensibilité de la souris, les deux seuls du jeu (pas de volume des bruitages). Détail dans [`merise.md`](merise.md) § 7.
- Le joueur peut supprimer son compte depuis le profil (confirmation en saisissant « SUPPRIMER »). Pas d'export en libre-service : le droit d'accès s'exerce sur demande.

### Sécurité

| Mesure | Détail |
|---|---|
| Mots de passe | Hachés avec scrypt (paramètres au § Comptes), jamais journalisés. Passage à argon2id prévu quand `crypto.argon2` sera stable dans Node, re-hachage à la connexion. |
| Session | Stockée côté serveur dans MySQL. Le cookie ne porte qu'un identifiant aléatoire : `HttpOnly`, `Secure`, `SameSite=Strict`. Expire après 7 jours d'inactivité, 30 jours au plus ; renouvelée quand une partie est lancée dans ses dernières 24 heures, pour qu'aucune partie ne perde sa session. Toutes les sessions sont révoquées au changement de mot de passe. Pas de jeton lisible par le front. |
| Validation | Chaque route de l'API valide son entrée contre un schéma (types, longueurs, champs en trop rejetés). Toute autorisation se décide côté serveur. |
| Limitation de débit | Nombre de requêtes par IP et par minute plafonné sur l'inscription, la connexion, le mot de passe oublié et l'envoi de parties. |
| Verrouillage progressif | Après 5 échecs de connexion sur un compte, délai croissant (1, 5, puis 15 minutes). Jamais de blocage définitif, qui permettrait de bloquer le compte d'un autre. |
| Messages neutres | « Identifiants invalides », « si ce compte existe, un email a été envoyé » : impossible de savoir quels emails sont inscrits. |
| Captcha | Aucun : les captchas courants sont des services tiers avec traceurs. |
| Anti-triche | Rejeu serveur de chaque partie (voir Scores et classements). Les rejeux tournent dans un worker, avec un plafond de rejeux simultanés. |
| Secrets | Uniquement sur le serveur, jamais dans le dépôt ni dans le front. |

### Exclusions V2

| Élément | Statut |
|---|---|
| Choix du skin par le joueur | Dette technique, plus tard dans la V2 |
| Interface d'administration (bannir, supprimer un score, renommer) | Plus tard |
| Duel en temps réel en réseau | Exclu : le PvP est un classement |
| Mode coop sur le site | Exclu : remplacé par le PvP, gardé dans le .exe |
| Envoi d'images de profil | Exclu de la V2 : avatars prédéfinis (piste V2.0, voir Pistes) |
| Double authentification | Exclue |
| Version mobile, autres langues | Exclues |

### Critère de fin de la V2

Un visiteur essaie le jeu, s'inscrit, retrouve son score d'essai, joue au jeu complet, entre dans le classement du Limbes, consulte ses stats et télécharge le .exe, sur le site en ligne en HTTPS. Aucun score forgé à la main n'est accepté. `/conform-cnil` a été passé sans point bloquant.

## Stack et choix techniques V2

| Choix | Justification |
|---|---|
| **Monorepo**, workspaces npm | Le serveur a besoin du moteur du jeu pour rejouer les parties : un seul dépôt partage ce code sans publication de paquet. Les workspaces npm évitent un outil de plus. |
| **React + TypeScript + Vite** pour le site | Les pages du site (accueil, profil, classement, modales). Le jeu reste en Canvas 2D sans React : le site ne fait que le monter dans une page. |
| **Node + TypeScript + Fastify** pour l'API | Fastify valide chaque requête contre un schéma avant qu'elle n'atteigne le code, ce qui sert directement « le back contrôle tout ». Une seule langue sur tout le projet. |
| **MySQL** | Comptes, sessions, parties, tables de scores, compteurs. Les migrations SQL sont versionnées. |
| **Brevo** (emails transactionnels) | Vérification de l'email et réinitialisation du mot de passe. Société française, données dans l'UE, offre gratuite de 300 emails par jour (logo Brevo dans les emails). |

Arborescence cible :

```
apps/
  web/        site React : accueil, profil, classement, monte le jeu
  api/        API Fastify : seule à détenir les secrets et à parler à MySQL
  desktop/    Electron : emballe le build de packages/game dans le .exe
packages/
  game/       le moteur et la version navigateur (src/ : core, game, input, render, audio, ui, data)
  contracts/  types et schémas des échanges entre web et api
deploy/       Dockerfiles de web et api, bloc Caddy du site, fragment docker-compose (fait)
```

Les migrations SQL vivent dans `apps/api`, avec le code qui les utilise.

Le code de `apps/api` n'entre jamais dans le bundle du navigateur. Première tâche de la V2, faite : le jeu est dans `packages/game`, qui garde pour l'instant la coquille navigateur (`main.ts`), et Electron dans `apps/desktop`. Les fondations de `apps/web` sont posées : charte E en variables CSS, polices Quantico et Poppins servies par le site lui-même (aucun appel à Google Fonts), routeur maison, pages provisoires. `packages/contracts` porte les schémas JSON des requêtes et les règles des champs (mot de passe, pseudo, avatar), lus par l'API pour valider et, plus tard, par le site pour ses messages. Le squelette de `apps/api` est en place : Fastify et MySQL (`mysql2`), une route de santé, un outil de migration maison et le socle de sécurité (taille des requêtes bornée, champ inconnu refusé, erreurs sans détail). Node ne sait pas exécuter le code du jeu tel quel : Vite construit l'API en un fichier pour Node, moteur compris. En local, l'API se branche sur le MySQL 8.0 de la machine ; Docker ne sert que sur le VPS. Le rejeu sans affichage est fait (`packages/game/src/game/replay.ts`) : `main.ts` passe chaque partie solo par un enregistreur, et le serveur de développement rejoue chaque fin de partie pour vérifier qu'il retrouve le même score. Décision du 21/11/2026 : après un game over, l'original enchaîne une nouvelle partie dans le même moteur, le hasard et le tirage des bonus continuant là où ils s'étaient arrêtés. Sur le site, un journal est une seule partie : le serveur refuse toute entrée après la première fin, et la partie suivante est un nouveau moteur avec une nouvelle graine du serveur. Écart assumé : rien ne passe plus d'une partie à l'autre. Le moteur ne change pas ; c'est au branchement du jeu sur le site de le faire.

L'authentification de l'API est faite (`apps/api/src/routes/auth.ts` et `me.ts`) : inscription, vérification de l'email, connexion et déconnexion, mot de passe oublié, changement de pseudo, d'avatar et de mot de passe, suppression du compte. Le verrouillage progressif est indexé sur l'empreinte de l'email saisi, inscrit ou non : un verrou n'apprend donc rien sur les comptes. La limite par IP vit en mémoire : aucune adresse IP n'est écrite, ni en base ni dans les journaux de l'API. Une écriture dont l'en-tête `Origin` n'est pas celui du site est refusée, en plus de `SameSite=Strict`. Sans clé Brevo, l'API écrit les emails dans son journal au lieu de les envoyer, ce qu'elle n'accepte que pour un site en `localhost`.

Les parties sont faites (`apps/api/src/routes/games.ts` et `scores.ts`, modèle dans [`merise.md`](merise.md), § 6). `POST /api/games` et `POST /api/trial` donnent la graine ; `POST /api/games/:id/log` rejoue le journal dans un worker thread, deux à la fois et vingt en attente au plus, et refuse un journal de plus de ticks que le temps écoulé depuis le lancement. Le rejeu compte aussi les briques cassées et les vies perdues. Une partie quittée par Échap compte dans les stats, pas dans les tables de scores, comme dans l'original. Le serveur lit les règles et les niveaux dans `config.json` et `levels.json` du pack d'assets (`GAME_DATA_DIR`) : le conteneur de l'API devra les porter.

Le site est branché sur ces routes, sans plus aucune donnée factice. `mountGame` reçoit de la page une option `newSeed` : chaque partie solo demande sa graine au serveur pendant le fondu de lancement, et après un game over la partie suivante repart sur un nouveau moteur avec une nouvelle graine. Sans cette option, la version navigateur et le .exe gardent leur propre graine et l'enchaînement de l'original. Chaque fin de partie, Échap compris, envoie le journal ; `/jouer` affiche sous le jeu le résultat du serveur. L'écran des scores du jeu y montre ensuite la table du serveur (option `loadScoreTables`, route `GET /api/me/score-tables`), lue une fois la partie rejouée : la table privée du monde et de la difficulté, 15 parties non classées allées jusqu'à leur fin, au nom du pseudo, sans saisie du nom ni rien en localStorage ; après une partie classée du Limbes, le top 15 en ligne de la difficulté. Une table illisible laisse celle de l'exe. La version navigateur seule et le .exe gardent leurs tables locales. La partie d'essai s'arrête à sa première fin et montre le score du serveur. La coop du site reste locale et n'envoie rien. Un journal envoyé pendant un rejeu saturé ou au-delà de la limite de débit est renvoyé, trois fois au plus. Limite connue : une page quittée en pleine partie perd son journal.

## Hébergement V2

Un seul serveur pour ce site, le portfolio et les autres projets à venir. Tout est servi sous un même domaine, **`brickblaster.fr`** (`/` pour le site, `/api` pour l'API), ce qui permet le cookie `SameSite=Strict` sans CORS.

- **VPS** avec Docker Compose.
- **Caddy** en reverse proxy : HTTPS automatique, et il sert lui-même les fronts statiques. Aucun Node ne tourne pour un front.
- **Un seul MySQL** pour tous les projets, une base par projet.
- **Cloudflare** devant le serveur : DNS, anti-DDoS, cache des assets du jeu, IP du serveur masquée.
- **Sauvegardes** : un dump MySQL chaque nuit sur le VPS, avec rotation, chiffré avec `age` et copié hors du serveur chez Backblaze B2 (région UE), gardé 30 jours. Un échec déclenche une alerte par healthchecks.io.

Le serveur est commun à plusieurs projets : son choix, son coût et sa configuration (Caddy global, MySQL partagé, sauvegardes, durcissement, procédure) vivent dans un **dépôt d'infrastructure séparé**. Ce dépôt-ci ne fournit que ce qui est propre à Brick Blaster, dans `deploy/` : les images de `apps/web` et `apps/api`, le bloc Caddy du site et le fragment docker-compose que l'infra inclut.

`deploy/` est fait, mode d'emploi dans [`deploy/README.md`](../deploy/README.md). L'image de l'API (Node LTS slim, utilisateur non root) ne porte que `dist/`, les migrations et les dépendances de production. Le site n'a pas d'image qui tourne : son build exporte `dist/` dans un dossier du serveur, que Caddy sert lui-même. Un volume aurait demandé de lancer un conteneur à chaque déploiement, rien que pour copier des fichiers. Aucune image ne contient le pack d'Eclipse ni aucun secret : `.dockerignore` n'admet que les sources ; le pack est copié à la main sur le serveur, servi par Caddy et monté en lecture seule dans l'API (`GAME_DATA_DIR`) ; les images sont construites sur le serveur et jamais publiées. Derrière Cloudflare, Caddy retrouve l'adresse du visiteur (`CF-Connecting-IP`, cru seulement depuis les plages de Cloudflare) et la passe seule dans `X-Forwarded-For` : un en-tête forgé ne trompe pas la limite par IP de l'API. En production, les emails partent d'une adresse no-reply du domaine du site, authentifié dans Brevo (SPF et DKIM), jamais d'une adresse personnelle.

## Lancement

État des étapes du lancement, au 11/12/2026 : toutes faites, le site est ouvert.

1. Recette locale de bout en bout : faite.
2. Version `develop` → `main`, tag `v2.0.0` : faite.
3. Domaine et DNS : fait. `brickblaster.fr` servi par Cloudflare (enregistrements en nuage gris jusqu'au déploiement), DNSSEC réactivé via Cloudflare, `contact@brickblaster.fr` (Zimbra d'OVH) en service.
4. VPS : fait. VPS OVH durci ; Docker, Caddy et MySQL partagé ; sauvegardes. Tout cela vit dans le dépôt d'infrastructure séparé.
5. Premier déploiement de Brick Blaster sur le VPS : fait le 10/12/2026. Site et API servis en HTTPS sur `brickblaster.fr` (certificat Let's Encrypt), depuis `develop` ; API branchée sur les réseaux `web` et `db` de l'infra ; `docker-buildx` installé pour les builds. Taille des journaux contrôlée le 11/12/2026 ([`deploy/README.md`](../deploy/README.md) § Logs) : environ 1,5 Mo par jour, rotation sous 30 jours.
6. Brevo : fait le 11/12/2026. Domaine authentifié (code, DKIM, DMARC `p=none`), clé d'API restreinte aux e-mails transactionnels et `MAIL_FROM` no-reply sur le serveur. Essai réel en production le 11/12/2026 : inscription, confirmation et réinitialisation du mot de passe fonctionnent. Brevo refuse de couper son suivi sur cette offre (liens réécrits vers un domaine Brevo) : suivi anonyme et consentement par contact activés dans le compte, et l'API envoie chaque destinataire avec `contactPixelTrackingConsent: false`, donc sans suivi individuel des ouvertures ni des clics. Le renvoi des liens par Brevo reste : Brevo, sous-traitant, détient déjà tout l'e-mail. Contrôlé sur un vrai e-mail de réinitialisation : les journaux Brevo n'en gardent que des ouvertures anonymisées, sans destinataire ni lien cliqué. Le sous-domaine de liens `link.brickblaster.fr` est authentifié (trois CNAME en DNS seul) mais pas encore appliqué : demande faite au support, purement cosmétique.
7. Réglages Cloudflare : faits le 10/12/2026. SSL Full (strict), Always Use HTTPS, TLS 1.2 minimum ; Web Analytics, Zaraz, Rocket Loader et Email Address Obfuscation désactivés ; enregistrements A, AAAA et `www` en nuage orange (`www` redirigé vers `brickblaster.fr`), ceux du mail en nuage gris. Cloudflare ne pose aucun cookie. Le certificat se renouvelle par HTTP-01 à travers Cloudflare (le chemin `/.well-known/acme-challenge/` atteint Caddy) : à confirmer au premier renouvellement, vers le 08/02/2027 (expiration le 10/03/2027).
8. Liste « Before opening » de [`deploy/README.md`](../deploy/README.md) : faite le 11/12/2026. Backblaze y est, et dans la politique de confidentialité ; les DPA des quatre sous-traitants sont archivés hors du dépôt.
9. Hébergement du .exe et `DOWNLOAD_URL` : fait le 10/12/2026. L'installeur Windows (assets d'origine, non signé) est publié dans la release GitHub `v2.0.0` sous le nom `BrickBlasterRemastered-Setup.exe` ; `DOWNLOAD_URL` pointe sur `releases/latest/download/BrickBlasterRemastered-Setup.exe`, qui suit les prochaines releases si le fichier garde ce nom. La politique de confidentialité dit que ce lien mène à GitHub. Le bouton du profil s'active au prochain déploiement de `develop`.
10. Recette en production : faite le 11/12/2026 sur `brickblaster.fr`. HTTPS, redirection de `www`, en-têtes de sécurité, aucune requête tierce et seul le cookie `__Host-sid` ; partie d'essai, inscription avec un vrai e-mail, compte, parties solo et classée rejouées par le serveur, réglages, installeur Windows, suppression du compte, pages légales, affichage mobile. Trois corrections déployées : rapports d'erreur réseau de Cloudflare dans la politique de confidentialité (#111), lien « Se connecter » du classement pour les visiteurs (#112), étoiles de la fenêtre « Limbes classé » (#113).
11. Ouverture : faite le 11/12/2026. `develop` versé dans `main` (#120), tag `v2.0.1` sur `main` sans release GitHub (la release `v2.0.0` reste la dernière, avec l'installeur : le jeu n'a pas changé depuis), clone du VPS passé sur `main` puis redéployé : la production suit désormais `main`. Contrôle final sur `brickblaster.fr` : HTTPS, en-têtes de sécurité, redirections de `www` et de HTTP, API, pages légales, lien de l'installeur et une partie jouée.

## Assets

- **Pack d'origine** : graphismes, sons, musiques, règles et niveaux du jeu de 1999, dans `assets/`, généré par `tools/extract/` à partir de `original/`. Aujourd'hui, ni `assets/`, ni `original/`, ni `game/` ne sont versionnés (`.gitignore`). Décision du 02/12/2026 : les assets d'Eclipse et le .exe peuvent être versionnés et publiés.
- **.exe** : toujours les assets d'origine, intacts.
- **Site** : ses propres assets libres, versionnés : fonds et murs (`tools/backgrounds/`), police en jeu (`tools/font/`), illustrations des niveaux (`apps/web/src/assets/art`), musiques listées dans `CREDITS.md`. Il ne charge pas les images du menu d'origine, qu'il n'affiche jamais.
- **Dette de fin de projet**, encore d'origine sur le site : les bruitages (17 sons libres prêts sur la branche `feat/free-sounds`, poussée, sans PR, non branchée) ; les sprites de la raquette et des monstres (essai procédural rejeté le 05/12/2026, assets sur mesure plus tard, sur une branche isolée). Aucune autre recréation d'asset avant la fin du projet.

## Variables d'environnement et secrets

- **V1** : aucun secret. Rien à configurer.
- Tout ce qui est dans le front (y compris `VITE_*`) est public : **jamais de secret côté front**.
- **V2** : les secrets (accès MySQL, clé Brevo) vivent uniquement sur le serveur, dans des fichiers d'environnement non versionnés lus par `apps/api`. La session ne repose sur aucun jeton signé : son identifiant aléatoire est vérifié en base. La triche se combat en faisant rejouer la partie par le serveur (replay déterministe), pas avec un secret.

## Obligations légales

| Sujet | Conclusion | Justification |
|---|---|---|
| Accessibilité | **Aucune obligation**, bonne pratique | Particulier, ni secteur public, ni grande entreprise (RGAA), ni service aux consommateurs (European Accessibility Act). On visera tout de même des menus utilisables au clavier et des contrastes lisibles. |
| RGPD | **Ne s'applique pas en V1** | Aucune donnée personnelle ne quitte la machine. Le nom des meilleurs scores reste dans le navigateur. |
| RGPD en V2 | **S'applique** | Comptes (email, pseudo, mot de passe haché), parties et stats, journaux techniques de l'API (sans adresse IP) gardés 30 jours au plus. Pas de condition d'âge à l'inscription (base légale : le contrat, posé par les conditions d'utilisation). Compte supprimé par le joueur, ou d'office après 3 ans sans activité ; sauvegardes gardées 30 jours. Droit d'accès et de portabilité sur demande. Sous-traitants : OVHcloud (France), Brevo (France, UE), Cloudflare (États-Unis, transfert hors UE encadré par le Data Privacy Framework), Backblaze (sauvegardes chiffrées, région UE). healthchecks.io ne reçoit aucune donnée personnelle. La politique de confidentialité cite Backblaze. Les deux cookies, celui de session et celui de la partie d'essai, sont strictement nécessaires : pas de bandeau tant qu'aucun traceur non exempté n'est ajouté. Audit `/conform-cnil` passé le 22/11/2026, voir ci-dessous. |

Pages légales faites (`apps/web/src/pages/legal/`) : mentions légales et politique de confidentialité, écrites d'après ce que fait le code. Éditeur particulier non professionnel, anonyme (LCEN, art. 6, III, 2) : seul l'hébergeur, OVH SAS, est nommé. Deux cookies strictement nécessaires (`__Host-sid`, `__Host-trial`), pas de bandeau. L'adresse de contact (`contact@brickblaster.fr`) et la durée des sauvegardes (30 jours, à régler dans le dépôt d'infra) sont dans `legalInfo.ts`. Conditions d'utilisation faites aussi (`Terms.tsx`) : elles fondent la base légale « contrat », fixent les règles de conduite (pseudo, triche) et les sanctions possibles (pseudo remplacé, score retiré, compte supprimé), appliquées à la main tant que l'interface d'administration n'existe pas.

Audit `/conform-cnil` du 22/11/2026 : [`audits/audit-cnil.md`](audits/audit-cnil.md). Ses deux points bloquants dans le code sont corrigés : les conditions d'utilisation (ci-dessus) et la suppression des comptes inactifs depuis 3 ans (`apps/api/src/cleanup.ts`). La rotation des journaux de l'API (`deploy/compose.yaml`) borne leur durée à 30 jours. Aucun message d'erreur MySQL, qui peut recopier un email ou un pseudo, n'atteint plus les journaux (F14, `apps/api/src/logRedaction.ts`). Brevo n'a plus de suivi individuel des ouvertures ni des clics (D4, 11/12/2026). Restent avant l'ouverture les points hors du code : Cloudflare (mode SSL et ajouts au site), sauvegardes réellement purgées à 30 jours dans l'UE, boîte de contact en service, DPA des sous-traitants, Backblaze compris ; liste dans [`deploy/README.md`](../deploy/README.md), § Before opening. Restent aussi, non bloquants : les compléments de la politique de confidentialité, la procédure d'accès et de portabilité, et la mention sous « mot de passe oublié ».

Ces conclusions aident au cadrage. Elles ne remplacent pas l'avis d'un juriste.

## Pistes V2 et au-delà

La dette technique et le contenu de la prochaine version du site sont suivis dans [`backlog.md`](backlog.md).

- Mode duel, avec les couleurs du joueur 2 de l'original pour ses balles, capsules et vies (`packages/game/src/render/skin.ts`).
- Choix du skin par le joueur, intégré au site web (dette de la V2) : couleurs du joueur 1 ou du joueur 2 de l'original, affichage seul. La table existe (`packages/game/src/render/skin.ts`, analyse §3.5), aucun réglage ni menu ne la propose encore.
- Éditeur de niveaux.
- Interface d'administration du site.
- Avatars personnels (V2.0, avec la messagerie et l'administration) : le joueur envoie sa propre image, modérée par l'administration. Donnée personnelle (RGPD) et fichiers à stocker sur le serveur ; modèle esquissé dans [`merise.md`](merise.md), § 8.
- Bruitages, raquette et monstres libres pour le site : dette de fin de projet (voir § Assets).
- Passage éventuel du .exe à Tauri, si un livrable léger devient utile.
