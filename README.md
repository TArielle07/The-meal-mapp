# The Meal Mapp
 
> *Lust for food, love for cooking, light on the wallet.*
 
Application web pour planifier les repas de la semaine **sans dépasser son budget**.
L'utilisateur choisit ses plats, son budget et le nombre de personnes de la maisonnée ;
l'application génère la liste d'épicerie, recalcule le prix quand il coche ce qu'il a déjà,
l'avertit s'il dépasse son budget et garde l'historique de ses dépenses par semaine et par mois.
La partie **recettes** permet de lire, aimer, enregistrer et commenter des recettes, et de créer
**sa propre version** d'une recette (privée ou publique, avec images et vidéos).
 
Projet intégrateur — Programmation Web II (420-248-AH), Cégep Ahuntsic, automne 2026.
 
## Équipe
 
| Membre | Partie |
|---|---|
| Arielle Talabert | Partie A — Plats, ingrédients, listes, budget, dépenses |
| Gaelle Baman | Partie B — Recettes (recettes, likes, favoris, commentaires, versions, médias) |
 
La base commune a été partagée : Arielle a fait le dépôt et les squelettes de l'API et du client ; Gaelle a fait la base de données, l'authentification, le design et les écrans communs.
 
## Technologies
 
- **API** : Node.js, Express 5 (modules ES), mysql2, bcryptjs, jsonwebtoken (JWT), multer, dotenv, cors
- **Client** : Vue 3 (`<script setup>`), Vite, Vue Router, Axios ; polices Cormorant Garamond, Jost et Parisienne (@fontsource, hébergées avec le site)
- **BD** : MySQL / MariaDB (XAMPP)
 
## Installation
 
Prérequis : Node.js 20 ou plus, XAMPP (MySQL démarré).
 
```bash
# 1. Base de données (ou importer les 2 fichiers dans phpMyAdmin, dans l'ordre)
mysql -u root < db/01-schema.sql
mysql -u root < db/02-donnees.sql
 
# 2. API
cd api
npm install
cp .env.example .env        # puis remplir JWT_SECRET (et DB_PASSWORD si besoin)
npm run dev                 # http://localhost:3000/api
 
# 3. Client (dans un 2e terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```
 
**Images** : les logos (`logo-entete.png`, `logo-creme.png`, `icone-creme.png`) et la photo de l'accueil (`hero-figues.jpg`) sont dans `client/public/`.La photo de figues de l'accueil vient d'Unsplash (photo de Tetiana Padurets), utilisée selon la licence Unsplash, qui permet un usage gratuit. Elle a été recadrée et compressée pour le site.
 
## Comptes de démonstration
 
| Courriel | Mot de passe |
|---|---|
| alex@mealmapp.ca | mealmapp2026 |
| sam@mealmapp.ca | mealmapp2026 |
 
Alex a déjà 3 semaines finalisées (pour voir les dépenses) et une version privée d'une recette.
 
## Cas d'utilisation
 
**Partie A — Plats et ingrédients**
1. A1 Consulter les plats offerts (visiteur)
2. A2 Générer une liste d'épicerie (plats + budget + nb de personnes)
3. A3 Ajuster la liste : cocher « déjà à la maison », changer une quantité, ajouter / retirer un ingrédient
4. A4 Gérer le budget : avertissement si dépassé, augmenter le budget ou retirer des ingrédients
5. A5 Finaliser et gérer mes listes (enregistrée par semaine ; consulter, supprimer)
6. A6 Consulter mes dépenses par semaine et par mois
 
**Partie B — Recettes**
7. B7 Consulter et rechercher les recettes d'un plat (visiteur : publiques seulement)
8. B8 Aimer une recette et l'enregistrer dans mon profil
9. B9 Commenter une recette (modifier / supprimer : auteur du commentaire seulement)
10. B10 Créer ma version d'une recette : copie modifiable, privée ou publique, avec images et vidéos (modifier / supprimer : auteur seulement)
11. B11 créer une toute nouvelle recette
 
## Routes de l'API
 
Toutes les routes commencent par `/api`. 🔒 = jeton requis (`Authorization: Bearer <jeton>`).
 
| Méthode | Route | Description |
|---|---|---|
| POST | /auth/inscription | Créer un compte (201) |
| POST | /auth/connexion | Se connecter → `{ jeton, utilisateur }` |
| GET 🔒 | /auth/moi | Utilisateur connecté |
| GET | /plats | Plats offerts |
| GET | /plats/:id | Un plat, ses ingrédients et son coût par personne |
| GET | /ingredients?q= | Rechercher un ingrédient |
| GET 🔒 | /listes | Mes listes |
| POST 🔒 | /listes | Générer une liste `{ semaine_debut, budget, nb_personnes, plats: [ids] }` |
| GET 🔒 | /listes/:id | Une liste, ses articles et ses totaux |
| PUT 🔒 | /listes/:id | Budget et statut `{ budget, statut }` (409 si on finalise en dépassant) |
| DELETE 🔒 | /listes/:id | Supprimer une liste |
| POST 🔒 | /listes/:id/articles | Ajouter un ingrédient `{ ingredient_id, quantite }` |
| PUT 🔒 | /listes/:id/articles/:articleId | `{ quantite, deja_maison }` |
| DELETE 🔒 | /listes/:id/articles/:articleId | Retirer un ingrédient |
| GET 🔒 | /depenses | Dépenses par semaine et par mois |
| GET | /recettes?plat=&q= | Recettes visibles |
| GET | /recettes/:id | Une recette (404 si privée et pas à moi) |
| POST 🔒 | /recettes | Nouvelle recette, ou ma version `{ parent_id }` |
| PUT 🔒 | /recettes/:id | Modifier (auteur seulement, sinon 403) |
| DELETE 🔒 | /recettes/:id | Supprimer (auteur seulement) |
| PUT / DELETE 🔒 | /recettes/:id/like | Aimer / ne plus aimer |
| PUT / DELETE 🔒 | /recettes/:id/favori | Enregistrer / retirer du profil |
| GET | /recettes/:id/commentaires | Commentaires |
| POST 🔒 | /recettes/:id/commentaires | Commenter `{ texte }` |
| PUT / DELETE 🔒 | /commentaires/:id | Modifier / supprimer (auteur seulement) |
| POST 🔒 | /recettes/:id/medias | Téléverser une image ou vidéo (champ `fichier`, 20 Mo max) |
| DELETE 🔒 | /medias/:id | Retirer un média (auteur seulement) |
| GET 🔒 | /moi/recettes | Mes recettes |
| GET 🔒 | /moi/favoris | Mes recettes enregistrées |
 
Réponses d'erreur : `{ "erreur": "message" }` ; validation (422) : `{ "erreur": "...", "erreurs": { "champ": "message" } }`.
Une méthode non prévue sur une route existante répond **405** avec l'en-tête `Allow`. Les créations répondent **201** avec l'en-tête `Location`.
 
Ordre des vérifications : 401 (jeton) → 422 (données) → 404 (ressource) → 403 (propriétaire ou auteur) → 409 (état).
 
## Écrans
 
Accueil (présentation) · Connexion · Inscription · Planifier · Ma liste · Mes listes · Dépenses ·
Recettes · Une recette · Formulaire de recette · Profil · Page introuvable
 
## Fonctionnalités distinctives
 
1. **Budget en direct** : le total se recalcule à chaque case cochée ; avertissement et blocage de la finalisation si le budget est dépassé ; historique des dépenses par semaine et par mois.
2. **Versions de recettes** : chaque utilisateur peut créer sa propre version d'une recette, la garder privée ou la publier, et y ajouter des photos et des vidéos.
 
En plus : interface bilingue FR / EN.
 
## Langues
 
Le site est bilingue **français / anglais** (bouton FR | EN de l'en-tête, choix mémorisé dans le navigateur).
Les textes sont dans `client/src/i18n/` : `commun.js`, `partieA.js`, `partieB.js`.
Les données (noms des plats, recettes) et les messages détaillés de l'API restent en français ;
en anglais, les erreurs de l'API sont affichées avec un message générique selon le code HTTP.
 
## Structure
 
```
mealmapp/
├── db/          01-schema.sql, 02-donnees.sql
├── api/         Express : src/routes, src/services, src/middleware, src/utils
└── client/      Vue : src/views, src/components, src/router, src/i18n, src/api.js
```
 
## Tests
 
- **API** : Postman / Thunder Client (codes 200, 201, 204, 401, 403, 404, 405, 409, 422).
- **Interface** : Chrome, console (F12).
- **Persistance** : phpMyAdmin (les listes, recettes, médias, commentaires, likes et favoris restent après un redémarrage de l'API).
 
## Utilisation de l'IA
 
Voir [DECLARATION.md](DECLARATION.md).
 