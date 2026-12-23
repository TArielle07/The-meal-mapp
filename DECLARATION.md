# Déclaration d'utilisation d'outils d'IA

**Projet :** The Meal Mapp — Programmation Web II (420-248-AH), Collège Ahuntsic
**Équipe :** Arielle Talabert et Gaelle Baman

L'énoncé permet l'utilisation d'outils d'IA à condition de la déclarer. Ce fichier indique les outils utilisés, ce pour quoi ils ont servi, les parties du projet où leur apport est important et, pour être transparentes, **les notions utilisées dans le code qui n'ont pas été vues (ou pas en profondeur) en classe**, avec la raison de leur présence. Nous restons responsables de tout ce que nous remettons.

---

## 1. Outils utilisés

| Outil | Pour quoi | Par qui |
|---|---|---|
| Claude (Anthropic) | Planification : cas d'utilisation, architecture, découpage du travail, guide d'implémentation du projet | Arielle |
| Claude (Anthropic) | Code de la base commune (C7 à C12) et de toute la Partie B (B1 à B12) : écriture du code, explication de chaque fichier, tests automatiques de l'API et des écrans, corrections | Gaelle |
| Claude (Anthropic) | Aide au débogage : erreurs d'import, fusions Git en conflit, fichiers mal nommés ou mal placés, lignes coupées en copiant le PDF du guide | Gaelle |
| Claude (Anthropic) | Conversion du logo noir sur blanc en versions crème sur fond transparent (`client/public/`) | Gaelle |
| Gemini (Google) | Génération du logo *(et de la photo d'accueil si générée)* | Arielle |
| *(à compléter par Arielle)* | | Arielle |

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
- J'ai fourni **le logo** du site.

### 2.2 Ce que j'ai appris (mes acquis)

- **Concevoir une API REST** : séparer les routes (courtes) et les services (règles d'affaires), choisir la bonne méthode (GET, POST, PUT, DELETE) et le bon code de réponse (200, 201, 204, 400, 401, 403, 404, 405, 409, 422).
- **Sécuriser une application** : hacher les mots de passe (bcrypt), protéger les routes avec un jeton, ne jamais faire confiance à l'interface (l'API refuse avec 403 même si le bouton est caché), protéger contre l'injection SQL (requêtes préparées) et le XSS (`{{ }}` plutôt que `v-html`), cacher l'existence d'une recette privée (404).
- **Relier une interface Vue à une API** : `ref`, `computed`, `watch`, `v-model`, `v-if`, `v-for`, props et événements, composants réutilisables, routeur avec paramètres, et affichage des erreurs de l'API sous chaque champ.
- **Travailler en équipe avec Git** : toujours faire `git pull` avant de travailler, résoudre un conflit, utiliser `git mv`, comprendre pourquoi Windows ignore les majuscules alors qu'elles comptent ailleurs, ajouter les fichiers un par un plutôt que `git add .`.
- **Déboguer** : lire un message d'erreur (`ERR_MODULE_NOT_FOUND`, `ReferenceError`, erreur de compilation de Vite), remonter au fichier et à la ligne, vérifier les chemins et les noms de fichiers, et tester une route directement dans le navigateur pour isoler le problème.
- **Utiliser l'IA de façon responsable** : demander des explications plutôt que seulement du code, vérifier la conformité avec le cours, tester moi-même le résultat, et tout déclarer.

### 2.3 Ce que Claude a fait

Claude a écrit **la quasi-totalité du code de ma partie**, à partir du guide du projet. Pour chaque étape, Claude a fourni le fichier complet (ou les lignes exactes à remplacer), **l'a testé avant de me l'envoyer** (requêtes HTTP réelles contre une base MariaDB chargée avec nos scripts, puis tests des écrans dans un vrai navigateur, avec des captures d'écran), et me l'a expliqué ligne par ligne.

| Commits | Fichiers |
|---|---|
| C7, C8 | `db/01-schema.sql`, `db/02-donnees.sql` (version recollée et testée du guide) |
| C9, C10 | `api/src/middleware/authentifier.js`, `api/src/services/authService.js`, `api/src/routes/auth.js` |
| C11, C12 | `client/src/assets/style.css`, `App.vue`, `EnTete.vue`, `MessageErreur.vue`, `CartePlat.vue`, `i18n/commun.js`, `AccueilView.vue`, `ConnexionView.vue`, `InscriptionView.vue`, `IntrouvableView.vue` |
| B1 à B6 | `api/src/services/recettesService.js`, `api/src/routes/recettes.js`, `moi.js`, `commentaires.js`, `medias.js`, `api/src/utils/methodeNonPermise.js` |
| B7 à B12 | `client/src/i18n/partieB.js`, `CarteRecette.vue`, `RecettesView.vue`, `RecetteView.vue`, `RecetteFormView.vue`, `ProfilView.vue` |

### 2.4 Les parties les plus complexes, faites par Claude

Ce sont les parties où l'apport de Claude a été le plus important. Je les ai fait expliquer pour pouvoir les présenter :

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

## 4. Section d'Arielle : Partie A (planification, listes, dépenses)

*(À compléter par Arielle : ce que l'IA a fait, ce qu'elle a fait elle-même, ce qu'elle peut expliquer, et les notions non vues en classe dans sa partie.)*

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

**Arielle :** *(à compléter)*