# Backlog

Dette technique et contenu de la prochaine version du site. État vérifié le 11/12/2026, après l'ouverture. Une session et une branche par point. Effort : S (moins d'une session), M (une session), L (plusieurs).

## Prochaine version du site

L'ordre compte : l'administration passe d'abord, car le chat, les photos et le profil social en dépendent.

1. **Profil administrateur et modération** (L). Rôle admin et interface : bannir, retirer un score, renommer, modérer. Aujourd'hui, les sanctions des conditions d'utilisation s'appliquent à la main.
2. **Chat global** (L, après 1). Signalement et modération. Les messages sont des données personnelles : durée de conservation à fixer, politique de confidentialité à compléter.
3. **Photo de profil personnelle** (L, après 1). Image envoyée par le joueur, modérée avant d'être publiée. Fichiers stockés sur le serveur, données personnelles. Modèle esquissé dans [`merise.md`](merise.md), § 8.
4. **Téléchargement masqué une fois fait** (M). La tuile « Télécharger » du profil (`apps/web/src/pages/profile/Profile.tsx`) disparaît après un premier téléchargement ; le lien reste dans les réglages du compte. Savoir qu'un joueur a téléchargé ajoute une donnée au compte : politique à suivre.
5. **Site en anglais** (fait le 11/12/2026). Commutateur FR/EN, langue gardée sur le compte, emails dans la langue du compte, pages légales en anglais (la version française fait foi). Le jeu du site suit la langue (`MountOptions.language`, textes dans `packages/game/src/data/englishTexts.ts`) ; le .exe reste en français, `blaster.cfg` intact.
6. **Nouveaux niveaux du Limbes** (M par lot). Le niveau 50 (ALAIN) n'est jamais modifié. À décider : s'il reste le dernier niveau, et si les scores classés d'avant restent comparables.
7. **Mode classé mensuel avec récompenses** (L, éventuel). Badges et icônes, affichés par le profil social (point 8).
8. **Profil social** (L, après 1). Dans la modale profil : amis à ajouter, compteur de gemmes que les autres joueurs attribuent, badges et récompenses gagnées. Gemmes données bornées (par exemple une par joueur et par jour) contre les abus. Amis et gemmes sont des données personnelles : politique à suivre.
9. **Défi entre amis** (L, après 8). Défi asynchrone : même graine, même niveau, chacun joue quand il veut, le serveur rejoue les deux parties et désigne le gagnant. Le duel en temps réel en réseau reste exclu.

## Dette technique

- **Assets du site**, encore d'origine ou provisoires :
  - bruitages : 17 sons libres sur la branche `feat/free-sounds` (poussée, sans PR, non branchée) (M) ;
  - sprites de la raquette et des monstres : essai procédural rejeté le 05/12/2026, assets sur mesure plus tard, sur une branche isolée (L) ;
  - avatars définitifs : les 10 de la galerie (`apps/web/src/components/Avatar.tsx`) sont des dessins provisoires (M).
- **Choix du skin par le joueur** (M). `ACTIVE_SKIN` est fixé dans `packages/game/src/render/skin.ts` ; aucun réglage ni menu ne le propose.
- **Partie perdue en quittant la page** (S–M). Une page quittée en pleine partie n'envoie pas son journal.
- **Balle enfermée** (M). Niveau 9 d'arcade, 2 parties automatiques sur 117 (analyse § 8) : à reproduire dans l'original avant toute correction.
- **RGPD** :
  - procédure interne d'export JSON d'un compte, promise par la politique de confidentialité (accès, portabilité) : ni script ni requête documentée (S) ;
  - email absent du profil : `email` n'est pas dans la réponse de `GET /api/me` (audit E2) (S) ;
  - mineurs et condition d'âge (audit B3) : à voir avec un juriste, pas du code.
- **Exploitation** :
  - sous-domaine de liens Brevo `link.brickblaster.fr` : authentifié, pas appliqué, demande au support en cours, cosmétique ;
  - certificat HTTPS : premier renouvellement vers le 08/02/2027 à confirmer, rappel programmé au 15/02/2027.
- **Ménage** (S) : `apps/web/src/pages/Placeholder.tsx` n'est plus utilisé ; `cadrage.md` annonce 9 avatars, le code en a 10.

## Pistes, hors prochaine version

- Mode duel de l'original, à deux sur le même écran, en local.
- Éditeur de niveaux.
- **Version portable du .exe** (M), suggérée par un joueur le 13/12/2026. Un `.zip` à décompresser, en plus de l'installateur, avec scores et réglages dans un dossier à côté de l'exécutable. La version installée garde ses données dans `AppData\Roaming` : une mise à jour ou une désinstallation vide le dossier du jeu. Les scores locaux restent hors du classement du site.
- **Copie de l'installateur** (S), même retour. electron-builder en laisse une dans `AppData\Local` pour des mises à jour automatiques que le .exe n'utilise pas : la supprimer en fin d'installation.
- Passage du .exe à Tauri, si un installeur léger devient utile.
