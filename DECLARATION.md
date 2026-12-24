# Déclaration d'utilisation d'outils d'IA
 
**Projet :** The Meal Mapp — Programmation Web II (420-248-AH), Collège Ahuntsic
**Équipe :** Arielle Talabert et Gaelle Baman
 
L'énoncé permet l'utilisation d'outils d'IA à condition de la déclarer. Ce fichier indique les outils utilisés, ce pour quoi ils ont servi, les parties du projet où leur apport est important et, pour être transparentes, **les notions utilisées dans le code qui n'ont pas été vues (ou pas en profondeur) en classe**, avec la raison de leur présence. Nous restons responsables de tout ce que nous remettons.
 
---
 
## 1. Outils utilisés
 
| Outil | Pour quoi | Par qui |
|---|---|---|
| Claude (Anthropic) | Planification : cas d'utilisation, architecture, découpage du travail, guide d'implémentation du projet | Arielle |
| Claude (Anthropic) | Guide étape par étape pour la base commune (C7 à C12) et la Partie B (B1 à B12) : code de référence de chaque fichier, explications, tests de l'API et des écrans, corrections | Gaelle |
| Claude (Anthropic) | Aide au débogage : erreurs d'import, fusions Git en conflit, fichiers mal nommés ou mal placés, lignes coupées en copiant le PDF du guide | Gaelle |
| Claude (Anthropic) | Conversion du logo noir sur blanc en versions crème sur fond transparent (`client/public/`) | Gaelle |
| Claude (Anthropic) | Guide étape par étape pour ma part de la base commune (C1 à C6) et la Partie A (A1 à A11) : code de référence de chaque fichier, explications, plans de travail par séance | Arielle |
| Claude (Anthropic) | Aide au débogage et vérification finale du projet complet (voir section 4.3) | Arielle |
| Claude (Anthropic) | Direction visuelle : palette « figue », aperçus du site, en-tête avec le logo centré, traduction FR/EN | Arielle |
| GitHub Copilot | Correction de code dans VS Code, surtout dans les composants Vue | Arielle |
| Gemini (Google) | Finition du logo : à partir de mon dessin fait sur Canva, Gemini a unifié le logo (traits fins réguliers, style cohérent) | Arielle |
 
**Image externe :** la photo de figues de l'accueil vient de **Pinterest** (publication de @designed_by_darya). Elle n'a pas été créée par nous et n'est utilisée que dans le cadre de ce travail scolaire.
 
---
 
## Comment nous avons travaillé
 
- Nous avons suivi un **chemin** : le guide du projet, produit avec Claude, qui donne l'ordre des étapes et, pour chaque fichier, un **code de référence** expliqué.
- **Nous avons écrit (tapé) nous-mêmes presque tout le code**, fichier par fichier, en suivant ce guide, avec **un commit par étape** : l'historique Git montre ce travail régulier des deux membres.
- **Les passages qui utilisent des notions que nous n'avons pas vues en classe** (listées à la section 3 et aux sections 4.5) ont été **copiés-collés** directement du guide, parce que nous ne savions pas encore les écrire seules. Nous les avons ensuite fait expliquer pour les comprendre.
- Après chaque étape, nous avons **testé** nous-mêmes (Postman ou Thunder Client pour l'API, le navigateur et la console F12 pour les écrans, phpMyAdmin pour la base), puis corrigé les erreurs (voir 2.1 et 4.1).
- Nous avons aussi **adapté** le code par endroits (par exemple les réponses 405 avec `Allow`, l'en-tête `Location`, le bouton « Ajouter ma méthode » caché sur ses propres recettes) et fait nous-mêmes les choix du produit et du design.
 
---
 
## 2. Section de Gaelle : base commune et Partie B (recettes et communauté)
 
### 2.1 Ce que j'ai fait moi-même
 
**Gestion de ma partie et intégration**
- J'ai mené ma partie du début à la fin : choisir l'ordre des étapes, demander le code étape par étape, le comprendre, le placer au bon endroit dans le projet, faire chaque **commit** et chaque **push**.
- J'ai installé et configuré l'environnement : XAMPP et phpMyAdmin (import et réimport des scripts SQL), Node.js, le fichier `.env` (secret JWT), l'API et le client Vite dans deux terminaux, et Thunder Client pour tester les routes.
- J'ai intégré mon travail avec celui d'Arielle : **résolution de fusions Git en conflit**, déplacement de fichiers vers les bons dossiers, correction de noms de fichiers.
- J'ai fait le lien avec Arielle : je l'ai avertie des fichiers à corriger dans sa partie et des changements qui touchaient la base de données.
 
**Vérification de la conformité au cours**
- J'ai demandé que le code soit comparé avec **les notes du cours**, pour ne pas remettre du code éloigné de ce qu'on a vu. Cette vérification a mené à trois corrections pour suivre la façon de faire du cours : le coût **12** pour bcrypt, l'en-tête **`Location`** sur les réponses 201, et les réponses **405 avec l'en-tête `Allow`** (`router.route().all()`).
- J'ai demandé la liste complète des notions non vues en classe (la section 3 de ce fichier), pour être transparente et pour savoir quoi étudier avant la démo.
 
**Tests et bogues trouvés**
 
J'ai testé l'application comme une vraie utilisatrice, dans mon navigateur, et j'ai trouvé des bogues que les tests automatiques n'avaient pas vus :
- **un problème de logique** : le bouton « Ajouter ma méthode » apparaissait sur mes propres recettes, ce qui créait une copie de ma copie (« Ma version : Ma version : … ») ;
- **une erreur d'affichage** : l'étiquette « Version de… » s'affichait sur une recette originale, et pas seulement sur les copies ;
- **des erreurs qui empêchaient l'application de démarrer** : un fichier sans extension (`listesServices`), un fichier mal nommé (`media.js` au lieu de `medias.js`), une majuscule différente (`MethodeNonPermise.js`), du code incomplet dans `recettes.js`, et une ligne coupée dans `PlanView.vue` lors de la copie du guide ;
- **une route non branchée** dans `app.js` (« Route introuvable » en créant une recette).
 
Pour chaque erreur, j'ai lu le message (terminal, VS Code, navigateur), trouvé le fichier en cause et appliqué la correction.
 
**Idées et décisions sur le produit**
- Comparer nos prix avec de **vrais prix d'épicerie au Québec** (Statistique Canada) : étudiée, gardée comme amélioration future.
- Permettre des **recettes libres** qui n'appartiennent à aucun des 10 plats, et ajouter **une image ou une vidéo à chaque étape** d'une recette.
- J'ai choisi de terminer d'abord tout ce qui est obligatoire avant d'ajouter des fonctionnalités facultatives, à cause de la date de remise.
- J'ai ajouté **les fichiers du logo** au site (versions crème sur fond transparent dans `client/public/`). Le logo a été dessiné par Arielle sur Canva, puis unifié avec Gemini.
 
### 2.2 Ce que j'ai appris (mes acquis)
 
- **Concevoir une API REST** : séparer les routes (courtes) et les services (règles d'affaires), choisir la bonne méthode (GET, POST, PUT, DELETE) et le bon code de réponse (200, 201, 204, 400, 401, 403, 404, 405, 409, 422).
- **Sécuriser une application** : hacher les mots de passe (bcrypt), protéger les routes avec un jeton, ne jamais faire confiance à l'interface (l'API refuse avec 403 même si le bouton est caché), protéger contre l'injection SQL (requêtes préparées) et le XSS (`{{ }}` plutôt que `v-html`), cacher l'existence d'une recette privée (404).
- **Relier une interface Vue à une API** : `ref`, `computed`, `watch`, `v-model`, `v-if`, `v-for`, props et événements, composants réutilisables, routeur avec paramètres, et affichage des erreurs de l'API sous chaque champ.
- **Travailler en équipe avec Git** : toujours faire `git pull` avant de travailler, résoudre un conflit, utiliser `git mv`, comprendre pourquoi Windows ignore les majuscules alors qu'elles comptent ailleurs, ajouter les fichiers un par un plutôt que `git add .`.
- **Déboguer** : lire un message d'erreur (`ERR_MODULE_NOT_FOUND`, `ReferenceError`, erreur de compilation de Vite), remonter au fichier et à la ligne, vérifier les chemins et les noms de fichiers, et tester une route directement dans le navigateur pour isoler le problème.
- **Utiliser l'IA de façon responsable** : demander des explications plutôt que seulement du code, vérifier la conformité avec le cours, tester moi-même le résultat, et tout déclarer.
 
### 2.3 Ce que Claude a fourni
 
Pour chaque étape, Claude a fourni le **code de référence** du fichier (ou les lignes exactes à remplacer), **testé avant de me l'envoyer** (requêtes HTTP réelles contre une base MariaDB chargée avec nos scripts, puis tests des écrans dans un vrai navigateur), et me l'a expliqué ligne par ligne. **J'ai tapé moi-même** le code en le suivant ; j'ai copié-collé directement les passages qui utilisent des notions non vues en classe (section 3). Les fichiers de ma partie :
 
| Commits | Fichiers |
|---|---|
| C7, C8 | `db/01-schema.sql`, `db/02-donnees.sql` (version recollée et testée du guide) |
| C9, C10 | `api/src/middleware/authentifier.js`, `api/src/services/authService.js`, `api/src/routes/auth.js` |
| C11, C12 | `client/src/assets/style.css`, `App.vue`, `EnTete.vue`, `MessageErreur.vue`, `CartePlat.vue`, `i18n/commun.js`, `AccueilView.vue`, `ConnexionView.vue`, `InscriptionView.vue`, `IntrouvableView.vue` |
| B1 à B6 | `api/src/services/recettesService.js`, `api/src/routes/recettes.js`, `moi.js`, `commentaires.js`, `medias.js`, `api/src/utils/methodeNonPermise.js` |
| B7 à B12 | `client/src/i18n/partieB.js`, `CarteRecette.vue`, `RecettesView.vue`, `RecetteView.vue`, `RecetteFormView.vue`, `ProfilView.vue` |
 
### 2.4 Les parties les plus complexes
 
Ce sont les parties où l'apport de Claude a été le plus important (souvent des notions non vues en classe, donc copiées du code de référence). Je les ai fait expliquer pour pouvoir les présenter :
 
| Partie | Pourquoi c'est complexe |
|---|---|
| **La règle de visibilité partout** | Une recette privée ne doit apparaître nulle part pour les autres : ni dans la liste, ni à son adresse, ni dans les favoris (si elle devient privée après coup), ni dans ses commentaires, ni comme source d'une version. Il fallait penser à chaque chemin d'accès, et répondre 404 plutôt que 403 pour ne pas révéler qu'elle existe. |
| **« Ajouter ma méthode » (les versions)** | Copier une recette (texte et ingrédients), la rendre privée, la relier à l'originale par `parent_id`, compter les versions publiques, et garder la version si l'originale est supprimée (`ON DELETE SET NULL`). |
| **Les transactions** | Enregistrer une recette et ses ingrédients ensemble, ou rien du tout, avec une connexion dédiée qui est toujours rendue au pool, même en cas d'erreur. |
| **Le téléversement sécurisé** | Configurer multer, inventer un nom de fichier sûr, limiter les formats et la taille, vérifier l'auteur **avant** d'écrire sur le disque, et effacer le vrai fichier lors d'une suppression. |
| **L'ordre des vérifications** | Respecter partout l'ordre 401 → 422 → 404 → 403 du cours, dans chaque service. |
| **Un seul formulaire pour créer et modifier** | Charger ou non la recette selon l'adresse, passer en mode modification après la création (pour pouvoir ajouter des photos), et renvoyer ailleurs une personne qui n'est pas l'autrice. |
| **Les écrans qui se réutilisent** | Vue réutilise le même composant quand on passe d'une recette à une autre : sans `watch`, l'écran restait figé sur l'ancienne recette. |
| **Les tests automatiques** | Installer une base MariaDB de test, lancer l'API et le client, puis simuler une utilisatrice dans un navigateur (connexion, clics, téléversement) pour vérifier chaque étape avant de me l'envoyer. |
| **Le nettoyage du guide** | Les fichiers copiés du PDF avaient des lignes coupées (⏎) qui empêchaient le SQL et le code de fonctionner : Claude les a recollées et testées. |
 
### 2.5 Ce que je peux expliquer à la démo
 
La règle de visibilité (publique, ou privée et à moi), l'ordre des vérifications (401 → 422 → 404 → 403), pourquoi une recette privée donne **404 et non 403**, « Ajouter ma méthode » (copie privée liée par `parent_id`), la transaction à la création, les likes idempotents (PUT et DELETE), le téléversement avec multer et pourquoi l'auteur est vérifié avant, et les composants Vue réutilisés (`CarteRecette`, `MessageErreur`).
 
---
 
## 3. Notions utilisées qui n'ont pas été vues (ou pas en profondeur) en classe
 
Pour être transparentes, voici tout ce dont nous ne sommes pas certaines que ce soit vu en classe, avec la raison de son utilisation. Nous avons comparé avec les notes du cours (API avec Node.js et Express, Authentification, Vue).
 
### 3.1 Base de données depuis Node.js
 
| Notion | Où | Pertinence et importance |
|---|---|---|
| **`mysql2/promise`** : `pool`, `pool.execute()` | Tous les services de l'API | L'API du cours garde ses données dans un tableau en mémoire, mais l'énoncé exige une vraie base SQL. Il fallait donc une librairie pour parler à MySQL depuis Node. Le **pool** réutilise un petit nombre de connexions au lieu d'en ouvrir une à chaque requête : c'est plus rapide et le serveur MySQL n'est pas surchargé. |
| **Requêtes préparées** (les `?` dans le SQL) | Toutes les requêtes | Même idée que les requêtes préparées vues en PHP : les valeurs envoyées par l'utilisateur ne sont jamais collées dans le texte SQL. C'est **la protection contre l'injection SQL**, essentielle dès qu'on reçoit des données d'un formulaire. |
| **Transactions** (`getConnection`, `beginTransaction`, `commit`, `rollback`, `release`) | `creerRecette`, `modifierRecette` | Une recette est enregistrée dans deux tables (`recettes` et `recette_ingredients`). Si une insertion échoue au milieu, `rollback` annule tout : on n'a jamais une recette à moitié créée. `release()` dans le `finally` rend la connexion au pool, même en cas d'erreur. |
| **`INSERT IGNORE`** | Likes et favoris | Avec la clé primaire double `(utilisateur_id, recette_id)`, un deuxième like identique est ignoré au lieu de causer une erreur. La règle « un seul like par personne » est garantie par la base de données elle-même. |
| **`ON DELETE CASCADE` / `ON DELETE SET NULL`** | `01-schema.sql` | Supprimer une recette supprime automatiquement ses ingrédients, médias, likes, favoris et commentaires : il n'y a jamais de données orphelines. `SET NULL` garde une version même si la recette d'origine est supprimée. |
| **`LEFT JOIN`**, **sous-requêtes dans le `SELECT`** | `SELECT_RECETTE` | Le `LEFT JOIN` garde les recettes officielles, qui n'ont pas d'auteur (`auteur_id` vaut `NULL`). Les sous-requêtes calculent le nombre de likes et la première image de chaque recette en une seule requête. |
| **`ENUM`**, **`DEFAULT CURRENT_TIMESTAMP ON UPDATE`** | `01-schema.sql` | `ENUM('publique','privee')` empêche la base d'accepter une autre valeur. Les dates de création et de modification se remplissent toutes seules. |
 
### 3.2 Authentification
 
| Notion | Où | Pertinence et importance |
|---|---|---|
| **JWT** (`jsonwebtoken` : `jwt.sign`, `jwt.verify`, `sub`, `expiresIn`) | `authService.js`, `authentifier.js` | Le cours annonce JWT mais se concentre sur les jetons opaques. Un JWT est **signé** avec `JWT_SECRET` : le serveur vérifie qu'il est authentique et non expiré (8 h) sans le garder en mémoire, et sans perdre toutes les sessions à chaque redémarrage de l'API. L'énoncé parle d'un « secret de signature », ce qui va dans ce sens. Le secret est dans `.env`, jamais dans le code. |
| **`authentifierOptionnel`** | Routes GET des recettes | Variante du middleware vu en classe : un visiteur peut lire les recettes publiques, mais si quelqu'un est connecté, l'API le reconnaît pour lui montrer ses recettes privées et savoir s'il a déjà aimé une recette. |
| **Même message 401 pour un courriel inconnu et un mauvais mot de passe** | `connecter` | Avec deux messages différents, un pirate pourrait découvrir quels courriels ont un compte sur le site. |
 
### 3.3 Téléversement de fichiers
 
| Notion | Où | Pertinence et importance |
|---|---|---|
| **multer** (`diskStorage`, `fileFilter`, `limits`, `single('fichier')`) | `routes/recettes.js` | Le cours n'envoie que du JSON, mais un fichier ne peut pas être envoyé en JSON. multer lit les formulaires **multipart**, enregistre le fichier dans `uploads/`, refuse les formats non permis et les fichiers de plus de 20 Mo (422). Indispensable pour les photos et vidéos de recettes. |
| **Nom de fichier inventé** (`crypto.randomBytes`, `path.extname`) | `routes/recettes.js` | On ne garde jamais le nom choisi par l'utilisateur : un nom comme `../../serveur.js` pourrait écraser un fichier de l'API. |
| **Vérifier l'auteur AVANT multer** (`exigerAuteur`) | `routes/recettes.js` | multer écrit le fichier sur le disque. En vérifiant l'auteur d'abord, un fichier refusé (401, 403, 404) n'est jamais écrit : personne ne peut remplir le disque du serveur. |
| **`fs/promises` : `unlink`** | `supprimerFichier` | Supprimer un média efface la ligne dans la base **et** le vrai fichier, pour ne pas laisser de fichiers orphelins. |
| **`express.static`** | `app.js` | Sert les fichiers de `uploads/` comme de simples images à l'adresse `/uploads/<nom>`. |
| **`FormData`** | `api.js` (client) | Le format utilisé par le navigateur pour envoyer un fichier : c'est ce que multer lit côté API. |
 
### 3.4 Conception de l'API
 
| Notion | Où | Pertinence et importance |
|---|---|---|
| **404 au lieu de 403 pour une recette privée** | `chargerRecetteVisible` | Un 403 dirait « elle existe, mais tu n'as pas le droit », ce qui révèle qu'elle existe. Le 404 ne révèle rien. C'est une protection de la vie privée des utilisateurs. |
| **PUT et DELETE idempotents pour les likes** | `/recettes/:id/like` | Répéter la même requête donne le même résultat : un double-clic ou une requête renvoyée par le réseau ne brise rien. Un POST qui « bascule » le like le retirerait par erreur. |
| **`Promise.all`** | `ProfilView.vue` | Les deux requêtes du profil (mes recettes et mes favoris) partent en même temps au lieu de l'une après l'autre : la page charge plus vite. |
 
### 3.5 Vue et le navigateur
 
| Notion | Où | Pertinence et importance |
|---|---|---|
| **`reactive()`** | `session.js`, `i18n/index.js` (fichiers d'Arielle) | Le cours utilise `ref`. `reactive` rend un objet entier réactif : quand on se connecte ou qu'on change de langue, l'en-tête et tous les textes se mettent à jour seuls. |
| **`watch` avec `immediate: true`** | `RecetteView.vue`, `RecetteFormView.vue` | Charge la recette à l'ouverture **et** quand l'id de l'adresse change (lien « Version de… ») : Vue réutilise alors le même composant, qui resterait sinon figé sur l'ancienne recette. |
| **`props: true` et `:id(\\d+)` dans le routeur** | Routes des recettes | L'id de l'adresse devient une prop du composant, et l'adresse `/recettes/abc` n'est même pas acceptée. |
| **`v-html` et `:deep()`** | `AccueilView.vue` | Affiche le gras (`<strong>`) des 4 étapes de l'accueil. Utilisé **seulement pour nos propres textes**, jamais pour un texte écrit par un utilisateur, qui pourrait sinon contenir du code malveillant (XSS). Les commentaires et recettes sont toujours affichés avec `{{ }}`. |
| **Traduction maison FR/EN** (`t()`, `commun.js`, `partieA.js`, `partieB.js`) | Tout le client | Aucune librairie : chaque texte est une clé avec sa version française et anglaise. Rend le site bilingue, ce qui est utile au Québec. |
| **`document.getElementById`** | `RecetteFormView.vue` | Vide le champ « Choisir un fichier » après un téléversement (un champ de fichier ne peut pas être vidé avec `v-model`). |
| **Attributs d'accessibilité** (`aria-label`, `aria-pressed`, `role="alert"`, `role="tab"`) | Plusieurs vues | Les lecteurs d'écran annoncent les boutons et les messages d'erreur correctement. |
| **CSS** : variables (`--prune`…), `grid` avec `auto-fill` et `minmax`, `clamp()`, `object-fit: cover`, `position: sticky` | `style.css` et les composants | Une palette modifiable en un seul endroit, une grille de cartes qui s'adapte à toutes les tailles d'écran (cellulaire inclus), des photos recadrées sans être déformées. |
| **Dossier `public/` et proxy de Vite** | `vite.config.js`, `client/public/` | Le proxy envoie `/api` et `/uploads` vers l'API (port 3000) pendant le développement ; `public/` sert les logos. |
 
### 3.6 Git
 
| Notion | Pertinence et importance |
|---|---|
| **Résolution de conflits de fusion**, `git mv`, sensibilité aux majuscules | Travailler à deux sur le même dépôt a causé des conflits. Sous Windows, changer seulement une majuscule dans un nom de fichier n'est pas vu par Git, alors que ça briserait l'API sur Mac ou Linux. |
 
---
 
## 4. Section d'Arielle : base commune (C1 à C6) et Partie A (planification, listes, dépenses)
 
### 4.1 Ce que j'ai fait moi-même
 
**Le projet et le produit**
- J'ai décrit, avec Gaelle, le fonctionnement complet du site (plats de la semaine, budget, nombre de personnes, liste générée, ingrédients déjà à la maison, avertissement de budget, liste finale par semaine, dépenses par semaine et par mois, partie recettes) : c'est à partir de cette description que les cas d'utilisation et le guide ont été produits.
- J'ai choisi la direction visuelle : l'esthétique **figue** (prune foncé, olive, crème), un site plus foncé et « luxueux », le logo complet au centre de l'en-tête, la photo en fond sous un voile prune, et le site **bilingue FR/EN**.
- J'ai **dessiné le logo sur Canva** (la carte pliée, la fourchette et le nom en cursive). Gemini l'a ensuite unifié : traits fins réguliers et style cohérent. J'ai aussi choisi le nom et le slogan.
 
**Organisation et Git**
- J'ai créé le dépôt GitHub et invité Gaelle et le prof, puis réparti le travail (Partie A pour moi, Partie B pour Gaelle) et le calendrier.
- J'ai réorganisé le dépôt quand les dossiers `api/` et `client/` étaient au mauvais endroit (`git mv`), corrigé les noms de fichiers et le `.gitignore` (la ligne `.env` était collée à un commentaire : nos secrets auraient été envoyés sur GitHub).
- J'ai tapé le code fichier par fichier, avec **un commit par étape**.
 
**Tests et débogage**
- J'ai testé l'API avec **Postman** (codes 200, 201, 401, 403, 404, 409, 422) et les écrans dans **Chrome**, avec la console (F12) et phpMyAdmin pour vérifier que les données restent dans la base.
- J'ai réglé les problèmes rencontrés en lisant les messages d'erreur : un autre serveur (Dex) occupait le port 3000 (« Cannot POST »), la base n'était pas importée (« Unknown database »), le corps JSON n'arrivait pas (Postman pas en *raw → JSON*), une ligne coupée en copiant le guide dans `PlanView.vue`, le filtre par catégorie perdu en recopiant.
- J'ai fait vérifier le projet complet avant la remise et appliqué les corrections (noms de fichiers, route des recettes dans `app.js`, logos dans `client/public/`).
 
### 4.2 Ce que j'ai appris (mes acquis)
 
- **Monter une API Express de A à Z** : `app.js` et `serveur.js`, le pool MySQL, les routeurs, l'ordre des middlewares (JSON, routes, 404, gestion des erreurs), les variables d'environnement (`.env`).
- **Mettre des règles d'affaires dans un service** : le calcul de la liste et du budget est dans `listesService.js`, et les routes restent courtes.
- **Valider côté serveur** et renvoyer les erreurs **par champ** (422), avec un format d'erreur unique `{ erreur, erreurs }`.
- **Relier Vue à l'API** : un seul module `api.js`, le jeton ajouté automatiquement, les erreurs de l'API affichées sous chaque champ, les écrans protégés par le routeur.
- **Déboguer méthodiquement** : lire l'erreur, éliminer les causes une par une (le bon serveur ? la base importée ? le bon `Content-Type` ?), ajouter un `console.log` temporaire pour voir ce que reçoit le serveur.
- **Travailler en équipe avec Git** : `git pull` avant de commencer, `git mv`, pourquoi `.env` et `node_modules` ne vont jamais sur GitHub.
 
### 4.3 Ce que Claude a fourni
 
Le guide du projet contient le **code de référence** de chaque fichier de ma partie, testé avant de me l'envoyer (requêtes HTTP réelles contre une base MariaDB chargée avec nos scripts, puis tests des écrans dans un vrai navigateur), avec une explication de ce qu'il faut comprendre pour la démo. **J'ai tapé moi-même** presque tout ce code en suivant le guide, avec mes propres commentaires par endroits ; j'ai copié-collé les passages qui utilisent des notions non vues en classe (section 4.5). Claude m'a aussi préparé des **plans de travail par séance** (une soirée, une journée en deux séances), m'a aidée à **déboguer** à partir de mes messages d'erreur, et a fait la **vérification finale** du projet complet, qui a trouvé les erreurs empêchant l'API de démarrer et le client de se compiler.
 
Les fichiers de ma partie :
 
| Commits | Fichiers |
|---|---|
| C1 à C4 | `.gitignore`, `api/package.json`, `.env.example`, `api/src/serveur.js`, `app.js`, `db.js`, `config.js`, `utils/ErreurHttp.js`, `utils/validation.js`, `middleware/erreurs.js` |
| C5, C6 | `client/package.json`, `vite.config.js`, `index.html`, `src/main.js`, `router/index.js`, `api.js`, `session.js`, `utils/format.js`, `i18n/index.js` |
| A1 à A6 | `api/src/services/platsService.js`, `services/listesService.js`, `routes/plats.js`, `ingredients.js`, `listes.js`, `depenses.js` |
| A7 à A11 | `client/src/i18n/partieA.js`, `components/BarreBudget.vue`, `views/PlanView.vue`, `ListeView.vue`, `MesListesView.vue`, `DepensesView.vue` |
 
### 4.4 Les parties les plus complexes
 
Ce sont les parties où l'apport du guide a été le plus important :
 
| Partie | Pourquoi c'est complexe |
|---|---|
| **Le calcul de la liste** (`creerListe`) | Additionner les quantités d'un même ingrédient présent dans plusieurs plats (avec une `Map`), multiplier par le nombre de personnes, arrondir à ce qu'on achète vraiment (au dixième pour les kg et les litres, à l'unité pour le reste), puis tout enregistrer dans une **transaction**. |
| **Les totaux et le budget** (`calculerTotaux`) | Une fonction pure qui calcule le total complet, l'économie (« déjà à la maison »), le total à payer, le reste et le dépassement. Finaliser une liste qui dépasse donne **409** « Budget dépassé de X $ », et `total_final` est enregistré pour l'historique. |
| **Les dépenses** | Regrouper les listes finalisées par semaine et par mois en SQL (`DATE_FORMAT`, `GROUP BY`, `SUM`). |
| **L'ordre des vérifications** | 401 (jeton) → 422 (données) → 404 (la liste existe ?) → 403 (est-ce la mienne ?) → 409 (déjà finalisée ?), dans chaque fonction du service. |
| **La gestion des erreurs** | Un seul gestionnaire transforme toute erreur en JSON : `ErreurHttp` (code choisi), JSON illisible (400), fichier refusé (422), et 500 avec un message générique (le détail reste dans le terminal). |
| **L'écran Ma liste** | Chaque action renvoie la liste à jour depuis l'API (aucun calcul de prix côté client), articles regroupés par rayon, liste finalisée en lecture seule. Un bogue a été trouvé en testant : avec `step="5"`, le navigateur bloquait l'envoi du budget sans rien dire (corrigé avec `step="any"` et `novalidate`). |
| **La traduction FR/EN** | Un petit moteur sans librairie (`t()`) et un dictionnaire par partie, pour que Gaelle et moi ne modifiions jamais le même fichier. |
 
### 4.5 Notions de ma partie qui n'ont pas été vues en classe
 
Celles qui ne sont pas déjà dans la section 3 (vérifiées avec les notes des cours 12 et 13 du site du prof) :
 
| Notion | Où | Pertinence et importance |
|---|---|---|
| **Traduction FR/EN** | `i18n/index.js`, `partieA.js` | Pas vue dans ce cours, mais **je n'étais pas perdue** : nous avons vu la **localisation dans le cours de programmation iOS (Swift / SwiftUI)**. Le principe est le même : chaque texte a une clé, et un dictionnaire par langue donne sa traduction. Le choix de langue est gardé dans `localStorage`. |
| **`Intl.NumberFormat`, `toLocaleDateString`** | `utils/format.js` | Affiche les dollars et les dates selon la langue choisie (35,63 $ en français, $35.63 en anglais), sans écrire le formatage à la main. |
| **Intercepteurs Axios** | `api.js` | Le cours utilise `axios.create()`. Un intercepteur ajoute le jeton à **chaque** requête (pas besoin de le répéter partout) ; un autre renvoie à la connexion si l'API répond 401 (jeton expiré). |
| **`router.beforeEach` et `meta`** | `router/index.js` | Les gardes de navigation ont été mentionnées en classe, mais pas `beforeEach`. Les pages marquées `meta: { connexion: true }` renvoient à la connexion, en se souvenant de la page demandée (`?retour=`). |
| **Chargement des écrans à la demande** (`() => import(...)`) | `router/index.js` | En classe, les écrans étaient importés en haut du routeur. Ici, chaque écran n'est téléchargé que lorsqu'on visite sa page : le premier chargement est plus léger. |
| **`Map` et `Math.ceil`** | `listesService.js` | La `Map` regroupe les ingrédients identiques de plusieurs plats ; `Math.ceil` arrondit vers le haut (on ne peut pas acheter 0,37 d'une boîte). |
| **Transaction dans `creerListe`** | `listesService.js` | La liste, ses plats et ses articles sont créés ensemble ou pas du tout (même principe que pour les recettes, section 3.1). |
| **`DATE_FORMAT`, `GROUP BY`, `SUM`** | `listesService.depenses` | Calculer les totaux par mois directement en SQL. |
| **Calcul du lundi de la semaine** | `lundiDeLaSemaine`, `lundiProchain` | Une liste correspond à une semaine : toute date choisie est ramenée au lundi. |
| **`step="any"` et `novalidate`** | `PlanView.vue`, `ListeView.vue` | Laissent l'API valider les données. Sans eux, la validation du navigateur bloquait certains budgets sans message. |
| **Polices installées avec npm** (`@fontsource`) | `main.js` | Les polices sont hébergées avec le site au lieu de dépendre de Google Fonts. |
| **CSS de l'en-tête et de l'accueil** : `grid-template-columns: 1fr auto 1fr`, `linear-gradient` par-dessus une image | `EnTete.vue`, `AccueilView.vue` | Garde le logo parfaitement centré, et assombrit la photo pour que le texte crème reste lisible. |
| **`node --watch` et `dotenv`** | `api/package.json`, `serveur.js` | Le serveur redémarre seul à chaque sauvegarde ; les secrets sont lus depuis `.env`. |
 
### 4.6 Ce que je peux expliquer à la démo
 
Le calcul de la liste (regroupement, nombre de personnes, arrondis), les totaux et l'économie « déjà à la maison », pourquoi finaliser au-dessus du budget donne **409**, l'ordre des vérifications (401 → 422 → 404 → 403 → 409), pourquoi les prix ne sont jamais calculés côté client, la transaction à la création d'une liste, les dépenses par semaine et par mois, la structure de l'API (`app.js`, routes, services, gestion des erreurs), `api.js` et le jeton, la garde du routeur, et la traduction FR/EN.
 
---
 
## 5. Prompts principaux
 
**Gaelle :**
- « Peux-tu m'aider à faire ma partie étape par étape ? » (avec le guide du projet et la page de l'énoncé)
- Pour chaque étape : « On continue » ; le code est fourni, testé et expliqué.
- « Je veux m'assurer que tu me donnes du code que j'ai vu en classe » (avec le site du cours) : comparaison avec les notes et ajustements.
- Corrections après mes tests : « Pourquoi il peut rajouter la méthode d'une recette que lui-même a créée ? », « Pourquoi créer la recette donne route introuvable ? », etc.
- Débogage : captures d'écran des erreurs du terminal, de VS Code et du navigateur.
- « Est-ce possible de comparer les prix avec de vraies épiceries du Québec ? »
- « Je veux que tu déclares tout ce dont tu doutes qu'on ait vu en classe, et que tu expliques leur pertinence et l'importance de leur utilisation » (ce fichier).
 
**Arielle :**
- « Voici comment on veut que le site fonctionne […]. Je veux la liste des cas d'utilisation, puis un PDF avec l'architecture et toutes les étapes pour faire le projet selon ce que demande la prof, séparé en deux parties, du dépôt jusqu'au README. »
- « Le CSS : on veut une esthétique figue », puis « plus foncé, des couleurs pleines, un site luxueux », « le logo au centre en cursive », « l'image de figue en fond avec un voile prune ».
- « Le bouton FR | EN : vraie traduction. »
- « Prépare-moi un PDF pour ce que je peux faire ce soir », « … de 13 h à 15 h », « … pour finir ma partie aujourd'hui en deux temps ».
- Débogage : « Cannot GET /api », « Cannot POST /api/auth/connexion », « Le corps de la requête doit être un objet JSON », « Unknown database ».
- « Voici le zip, dis-moi si tout est correct : on se connecte, on crée des recettes, on modifie, et cela doit rester dans la BD. »
- « Mets dans la déclaration tout ce qu'on n'a pas vu en classe » (avec le site du cours pour vérifier).
- Copilot : corrections ponctuelles dans les composants Vue.
- Gemini (à partir de mon dessin Canva) : « Unifie ce logo de The Meal Mapp : une carte pliée avec une fourchette, des traits fins réguliers, le nom en cursive. »