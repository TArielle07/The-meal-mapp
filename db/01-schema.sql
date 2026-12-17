SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS meal_mapp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE meal_mapp;
-- On supprime dans l'ordre inverse des dépendances (enfants avant parents)
DROP TABLE IF EXISTS liste_articles;
DROP TABLE IF EXISTS liste_plats;
DROP TABLE IF EXISTS listes;
DROP TABLE IF EXISTS commentaires;
DROP TABLE IF EXISTS recette_favoris;
DROP TABLE IF EXISTS recette_likes;
DROP TABLE IF EXISTS recette_medias;
DROP TABLE IF EXISTS recette_ingredients;
DROP TABLE IF EXISTS recettes;
DROP TABLE IF EXISTS plat_ingredients;
DROP TABLE IF EXISTS plats;
DROP TABLE IF EXISTS ingredients;
DROP TABLE IF EXISTS utilisateurs;
-- ---------------------------------------------------------------------
-- COMMUN
-- ---------------------------------------------------------------------
CREATE TABLE utilisateurs (
 id INT AUTO_INCREMENT PRIMARY KEY,
 nom VARCHAR(80) NOT NULL,
 courriel VARCHAR(190) NOT NULL UNIQUE,
 mot_de_passe_hache VARCHAR(255) NOT NULL,
 cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- -----------------------------

-- PARTIE A : plats, ingrédients, listes d'épicerie
-- ---------------------------------------------------------------------
CREATE TABLE ingredients (
 id INT AUTO_INCREMENT PRIMARY KEY,
 nom VARCHAR(100) NOT NULL UNIQUE,
 unite VARCHAR(20) NOT NULL, -- 'kg', 'L', 'unité', 'paquet'
 prix_unitaire DECIMAL(8,2) NOT NULL, -- prix pour UNE unité (ex. 1 kg)
 rayon VARCHAR(40) NOT NULL -- 'Fruits et légumes', 'Viandes'…
);
CREATE TABLE plats (
 id INT AUTO_INCREMENT PRIMARY KEY,
 nom VARCHAR(100) NOT NULL UNIQUE,
 description VARCHAR(255) NOT NULL,
 categorie VARCHAR(40) NOT NULL,
 image_url VARCHAR(255) NULL
);
-- Ingrédients nécessaires pour UNE portion (une personne) d'un plat
CREATE TABLE plat_ingredients (
 plat_id INT NOT NULL,
 ingredient_id INT NOT NULL,
 quantite_par_personne DECIMAL(8,3) NOT NULL,
 PRIMARY KEY (plat_id, ingredient_id),
 FOREIGN KEY (plat_id) REFERENCES plats(id) ON DELETE CASCADE,
 FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
);
-- Une liste d'épicerie = la planification d'une semaine
CREATE TABLE listes (
 id INT AUTO_INCREMENT PRIMARY KEY,
 utilisateur_id INT NOT NULL,
 semaine_debut DATE NOT NULL, -- le lundi de la semaine
 budget DECIMAL(8,2) NOT NULL,
 nb_personnes INT NOT NULL,
 statut ENUM('brouillon','finale') NOT NULL DEFAULT 'brouillon',
 total_final DECIMAL(8,2) NULL, -- figé au moment de finaliser
 cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);
CREATE TABLE liste_plats (
 liste_id INT NOT NULL,
 plat_id INT NOT NULL,
 PRIMARY KEY (liste_id, plat_id),
 FOREIGN KEY (liste_id) REFERENCES listes(id) ON DELETE CASCADE,
 FOREIGN KEY (plat_id) REFERENCES plats(id)
);
CREATE TABLE liste_articles (
 id INT AUTO_INCREMENT PRIMARY KEY,
 liste_id INT NOT NULL,
 ingredient_id INT NOT NULL,
 quantite DECIMAL(8,3) NOT NULL,
 prix_unitaire DECIMAL(8,2) NOT NULL, -- copié au moment de la création (le prix peut changer)
 deja_maison BOOLEAN NOT NULL DEFAULT FALSE, -- coché = pas compté dans le total
 ajoute_par_utilisateur BOOLEAN NOT NULL DEFAULT FALSE,
 UNIQUE (liste_id, ingredient_id),
 FOREIGN KEY (liste_id) REFERENCES listes(id) ON DELETE CASCADE,
 FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
);
-- ---------------------------------------------------------------------
-- PARTIE B : recettes et communauté
-- ---------------------------------------------------------------------
CREATE TABLE recettes (
 id INT AUTO_INCREMENT PRIMARY KEY,
 plat_id INT NOT NULL,
 auteur_id INT NULL, -- NULL = recette officielle du site
 parent_id INT NULL, -- la recette d'origine si c'est une version
 titre VARCHAR(150) NOT NULL,
 description VARCHAR(500) NOT NULL,
 instructions TEXT NOT NULL,
 portions INT NOT NULL,
 temps_minutes INT NOT NULL,
 visibilite ENUM('publique','privee') NOT NULL DEFAULT 'publique',
 image_url VARCHAR(255) NULL,
 cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 modifie_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY (plat_id) REFERENCES plats(id),
 FOREIGN KEY (auteur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
 FOREIGN KEY (parent_id) REFERENCES recettes(id) ON DELETE SET NULL
);
CREATE TABLE recette_ingredients (
 id INT AUTO_INCREMENT PRIMARY KEY,
 recette_id INT NOT NULL,
 texte VARCHAR(150) NOT NULL, -- ex. « 500 g de bœuf haché »
 FOREIGN KEY (recette_id) REFERENCES recettes(id) ON DELETE CASCADE
);
CREATE TABLE recette_medias (
 id INT AUTO_INCREMENT PRIMARY KEY,
 recette_id INT NOT NULL,
 type ENUM('image','video') NOT NULL,
 fichier VARCHAR(255) NOT NULL, -- nom du fichier dans api/uploads/
 cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (recette_id) REFERENCES recettes(id) ON DELETE CASCADE
);
CREATE TABLE recette_likes (
 utilisateur_id INT NOT NULL,
 recette_id INT NOT NULL,
 PRIMARY KEY (utilisateur_id, recette_id),
 FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
 FOREIGN KEY (recette_id) REFERENCES recettes(id) ON DELETE CASCADE
);
CREATE TABLE recette_favoris (
 utilisateur_id INT NOT NULL,
 recette_id INT NOT NULL,
 PRIMARY KEY (utilisateur_id, recette_id),
 FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
 FOREIGN KEY (recette_id) REFERENCES recettes(id) ON DELETE CASCADE
);
CREATE TABLE commentaires (
 id INT AUTO_INCREMENT PRIMARY KEY,
 recette_id INT NOT NULL,
 utilisateur_id INT NOT NULL,
 texte VARCHAR(1000) NOT NULL,
 cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 modifie_le DATETIME NULL,
 FOREIGN KEY (recette_id) REFERENCES recettes(id) ON DELETE CASCADE,
 FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);   