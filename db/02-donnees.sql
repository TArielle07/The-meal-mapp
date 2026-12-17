-- =====================================================================
-- The Meal Mapp — 02-donnees.sql
-- Données de départ : à lancer APRÈS 01-schema.sql.
-- Comptes de démonstration (mot de passe : mealmapp2026)
-- alex@mealmapp.ca et sam@mealmapp.ca
-- Les prix sont des estimations pour une épicerie de Montréal (2026).
-- =====================================================================
SET NAMES utf8mb4;
USE meal_mapp;

-- ---------------------------------------------------------------------
-- Utilisateurs
-- ---------------------------------------------------------------------
INSERT INTO utilisateurs (id, nom, courriel, mot_de_passe_hache) VALUES
(1, 'Alex Tremblay', 'alex@mealmapp.ca', '$2b$10$bKZzqf8uNrQGd7KDYophMucE4qHWXB9n5hsr6QeltXp9/aEHfj/PG'),
(2, 'Sam Gagnon', 'sam@mealmapp.ca', '$2b$10$r.6lfiErqqKaGjyPcnbJEeEl252p1NuivII0ipmVAZsk6kVsG7mS2');

-- ---------------------------------------------------------------------
-- PARTIE A : ingrédients (prix pour UNE unité)
-- ---------------------------------------------------------------------
INSERT INTO ingredients (id, nom, unite, prix_unitaire, rayon) VALUES
(1, 'Spaghetti (900 g)', 'paquet', 2.79, 'Épicerie'),
(2, 'Bœuf haché mi-maigre', 'kg', 11.00, 'Viandes'),
(3, 'Sauce tomate (680 ml)', 'boîte', 2.49, 'Épicerie'),
(4, 'Oignon', 'unité', 0.60, 'Fruits et légumes'),
(5, 'Ail (tête)', 'unité', 0.75, 'Fruits et légumes'),
(6, 'Poitrine de poulet', 'kg', 17.60, 'Viandes'),
(7, 'Lait de coco (400 ml)', 'boîte', 2.29, 'Épicerie'),
(8, 'Pâte de cari', 'pot', 4.49, 'Épicerie'),
(9, 'Riz basmati', 'kg', 4.50, 'Épicerie'),
(10, 'Tortillas (paquet de 10)', 'paquet', 3.99, 'Boulangerie'),
(11, 'Laitue romaine', 'unité', 2.99, 'Fruits et légumes'),
(12, 'Tomate', 'unité', 0.90, 'Fruits et légumes'),
(13, 'Cheddar râpé', 'kg', 18.00, 'Produits laitiers'),
(14, 'Crème sure (500 ml)', 'contenant', 2.99, 'Produits laitiers'),
(15, 'Pommes de terre', 'kg', 2.20, 'Fruits et légumes'),
(16, 'Maïs en crème (398 ml)', 'boîte', 1.79, 'Épicerie'),
(17, 'Beurre', 'kg', 11.50, 'Produits laitiers'),
(18, 'Lait 2 %', 'L', 2.85, 'Produits laitiers'),
(19, 'Filet de saumon', 'kg', 26.00, 'Poissons'),
(20, 'Brocoli', 'unité', 2.99, 'Fruits et légumes'),
(21, 'Haricots rouges (540 ml)', 'boîte', 1.69, 'Épicerie'),
(22, 'Poivron', 'unité', 1.50, 'Fruits et légumes'),
(23, 'Assaisonnement à chili', 'sachet', 1.49, 'Épicerie'),
(24, 'Œufs (douzaine)', 'douzaine', 4.79, 'Produits laitiers'),
(25, 'Champignons (227 g)', 'contenant', 2.49, 'Fruits et légumes'),
(26, 'Bouillon de poulet (900 ml)', 'contenant', 2.79, 'Épicerie'),
(27, 'Nouilles aux œufs (375 g)', 'paquet', 2.49, 'Épicerie'),
(28, 'Carotte', 'kg', 2.40, 'Fruits et légumes'),
(29, 'Céleri', 'unité', 2.99, 'Fruits et légumes'),
(30, 'Parmesan râpé', 'kg', 32.00, 'Produits laitiers'),
(31, 'Croûtons', 'sachet', 2.99, 'Boulangerie'),
(32, 'Vinaigrette César', 'bouteille', 4.49, 'Épicerie'),
(33, 'Pâte à pizza (boule)', 'unité', 3.49, 'Boulangerie'),
(34, 'Mozzarella', 'kg', 16.00, 'Produits laitiers'),
(35, 'Pepperoni (125 g)', 'paquet', 3.99, 'Viandes'),
(36, 'Huile d''olive', 'L', 12.00, 'Épicerie'),
(37, 'Citron', 'unité', 0.89, 'Fruits et légumes'),
(38, 'Pain tranché', 'unité', 3.49, 'Boulangerie'),
(39, 'Pommes', 'kg', 4.40, 'Fruits et légumes'),
(40, 'Yogourt nature (750 g)', 'contenant', 3.99, 'Produits laitiers');

-- ---------------------------------------------------------------------
-- PARTIE A : plats offerts
-- ---------------------------------------------------------------------
INSERT INTO plats (id, nom, description, categorie) VALUES
(1, 'Spaghetti bolognaise', 'Pâtes et sauce à la viande mijotée.', 'Pâtes'),
(2, 'Poulet au cari', 'Poulet dans une sauce crémeuse au lait de coco.', 'Volaille'),
(3, 'Tacos au bœuf', 'Tortillas garnies de bœuf épicé et de crudités.', 'Bœuf'),
(4, 'Pâté chinois', 'Le classique québécois : steak, blé d''Inde, patates.', 'Bœuf'),
(5, 'Saumon, riz et brocoli', 'Saumon au four, riz basmati et brocoli vapeur.', 'Poisson'),
(6, 'Chili végétarien', 'Haricots, légumes et épices, sans viande.', 'Végétarien'),
(7, 'Omelette aux légumes', 'Rapide, nourrissante et économique.', 'Végétarien'),
(8, 'Soupe poulet et nouilles', 'Réconfortante, parfaite pour les jours froids.', 'Soupe'),
(9, 'Salade César au poulet', 'Laitue romaine, poulet grillé et parmesan.', 'Salade'),
(10, 'Pizza maison', 'Pâte, sauce, mozzarella et garnitures au choix.', 'Pizza');

-- Quantité pour UNE personne (dans l'unité de l'ingrédient)
INSERT INTO plat_ingredients (plat_id, ingredient_id, quantite_par_personne) VALUES
(1, 1, 0.250), (1, 2, 0.125), (1, 3, 0.250), (1, 4, 0.250), (1, 5, 0.100), (1, 30, 0.010),
(2, 6, 0.150), (2, 7, 0.250), (2, 8, 0.100), (2, 9, 0.080), (2, 4, 0.250),
(3, 10, 0.300), (3, 2, 0.120), (3, 11, 0.200), (3, 12, 0.500), (3, 13, 0.030), (3, 14, 0.150),
(4, 2, 0.120), (4, 15, 0.250), (4, 16, 0.350), (4, 17, 0.010), (4, 18, 0.030), (4, 4, 0.200),
(5, 19, 0.150), (5, 9, 0.080), (5, 20, 0.300), (5, 37, 0.250), (5, 17, 0.010),
(6, 21, 0.500), (6, 3, 0.250), (6, 22, 0.500), (6, 4, 0.250), (6, 23, 0.250), (6, 13, 0.020),
(7, 24, 0.250), (7, 25, 0.250), (7, 22, 0.250), (7, 13, 0.020), (7, 18, 0.020),
(8, 6, 0.100), (8, 26, 0.500), (8, 27, 0.200), (8, 28, 0.080), (8, 29, 0.150), (8, 4, 0.200),
(9, 11, 0.500), (9, 6, 0.100), (9, 30, 0.010), (9, 31, 0.250), (9, 32, 0.150), (9, 37, 0.150),
(10, 33, 0.350), (10, 3, 0.150), (10, 34, 0.060), (10, 35, 0.250), (10, 25, 0.200), (10, 22, 0.250);

-- ---------------------------------------------------------------------
-- PARTIE A : listes déjà finalisées (pour l'historique des dépenses)
-- ---------------------------------------------------------------------
INSERT INTO listes (id, utilisateur_id, semaine_debut, budget, nb_personnes, statut) VALUES
(1, 1, '2026-11-23', 120.00, 3, 'finale'),
(2, 1, '2026-11-30', 120.00, 3, 'finale'),
(3, 1, '2026-12-07', 140.00, 4, 'finale');

INSERT INTO liste_plats (liste_id, plat_id) VALUES
(1, 1), (1, 4), (1, 7),
(2, 2), (2, 3), (2, 6), (2, 9),
(3, 5), (3, 8), (3, 10), (3, 1);

-- Les articles sont calculés à partir des plats, comme le fait l'API :
-- somme des quantités par personne × nb de personnes, arrondie vers le haut
-- (au dixième pour kg et L, à l'unité entière pour le reste).
INSERT INTO liste_articles (liste_id, ingredient_id, quantite, prix_unitaire)
SELECT l.id, i.id,
  CASE WHEN i.unite IN ('kg','L')
    THEN CEIL(SUM(pi.quantite_par_personne) * l.nb_personnes * 10) / 10
    ELSE CEIL(SUM(pi.quantite_par_personne) * l.nb_personnes) END,
  i.prix_unitaire
FROM listes l
JOIN liste_plats lp ON lp.liste_id = l.id
JOIN plat_ingredients pi ON pi.plat_id = lp.plat_id
JOIN ingredients i ON i.id = pi.ingredient_id
GROUP BY l.id, i.id;

-- Quelques ingrédients que l'utilisateur avait déjà
UPDATE liste_articles SET deja_maison = TRUE WHERE ingredient_id IN (4, 5, 17);

-- Le total figé = la somme des articles à acheter
UPDATE listes l SET total_final = (
  SELECT ROUND(SUM(a.quantite * a.prix_unitaire), 2)
  FROM liste_articles a WHERE a.liste_id = l.id AND a.deja_maison = FALSE
);

-- ---------------------------------------------------------------------
-- PARTIE B : recettes officielles (auteur_id NULL)
-- ---------------------------------------------------------------------
INSERT INTO recettes (id, plat_id, auteur_id, parent_id, titre, description, instructions, portions, temps_minutes, visibilite) VALUES
(1, 1, NULL, NULL, 'Spaghetti bolognaise classique', 'La sauce à la viande qui mijote tout l''après-midi.',
 '1. Faire revenir l''oignon et l''ail dans un peu d''huile.\n2. Ajouter le bœuf haché et le faire dorer.\n3. Verser la sauce tomate, saler, poivrer et laisser mijoter 30 minutes.\n4. Cuire les spaghettis selon le paquet.\n5. Servir avec du parmesan.',
 4, 45, 'publique'),
(2, 2, NULL, NULL, 'Poulet au cari et lait de coco', 'Doux, crémeux et prêt en 30 minutes.',
 '1. Couper le poulet en cubes.\n2. Faire dorer l''oignon, puis le poulet.\n3. Ajouter la pâte de cari et le lait de coco.\n4. Mijoter 15 minutes.\n5. Servir sur le riz basmati.',
 4, 30, 'publique'),
(3, 3, NULL, NULL, 'Tacos au bœuf épicé', 'Le souper du mardi préféré des enfants.',
 '1. Cuire le bœuf avec les épices.\n2. Couper la laitue et les tomates.\n3. Réchauffer les tortillas.\n4. Garnir de bœuf, crudités, fromage et crème sure.',
 4, 25, 'publique'),
(4, 4, NULL, NULL, 'Pâté chinois de grand-maman', 'Steak, blé d''Inde, patates : dans cet ordre!',
 '1. Cuire les pommes de terre et les réduire en purée avec le beurre et le lait.\n2. Cuire le bœuf avec l''oignon.\n3. Dans un plat : bœuf, maïs en crème, purée.\n4. Cuire 30 minutes à 190 °C.',
 6, 60, 'publique'),
(5, 5, NULL, NULL, 'Saumon au citron, riz et brocoli', 'Un repas santé sur une seule plaque.',
 '1. Préchauffer le four à 200 °C.\n2. Déposer le saumon avec du beurre et du citron.\n3. Cuire 15 minutes.\n4. Pendant ce temps, cuire le riz et le brocoli à la vapeur.',
 4, 30, 'publique'),
(6, 6, NULL, NULL, 'Chili végétarien aux haricots', 'Économique et encore meilleur le lendemain.',
 '1. Faire revenir l''oignon et les poivrons.\n2. Ajouter les haricots rincés, la sauce tomate et l''assaisonnement.\n3. Mijoter 25 minutes.\n4. Servir avec du cheddar.',
 6, 40, 'publique'),
(7, 7, NULL, NULL, 'Omelette aux champignons et poivrons', 'Le repas de la dernière minute.',
 '1. Battre les œufs avec le lait.\n2. Faire sauter les champignons et le poivron.\n3. Verser les œufs et cuire à feu moyen.\n4. Ajouter le fromage et plier.',
 2, 15, 'publique'),
(8, 8, NULL, NULL, 'Soupe poulet et nouilles maison', 'Comme celle de quand on est malade.',
 '1. Faire revenir l''oignon, la carotte et le céleri.\n2. Ajouter le bouillon et le poulet en cubes.\n3. Mijoter 20 minutes.\n4. Ajouter les nouilles et cuire 8 minutes.',
 6, 45, 'publique'),
(9, 9, NULL, NULL, 'Salade César au poulet grillé', 'Croquante et rassasiante.',
 '1. Griller le poulet et le trancher.\n2. Laver et couper la laitue.\n3. Mélanger avec la vinaigrette et le jus de citron.\n4. Garnir de poulet, croûtons et parmesan.',
 4, 20, 'publique'),
(10, 10, NULL, NULL, 'Pizza pepperoni et champignons', 'Le vendredi soir à la maison.',
 '1. Préchauffer le four à 230 °C.\n2. Abaisser la pâte.\n3. Étendre la sauce, puis la mozzarella et les garnitures.\n4. Cuire 12 à 15 minutes.',
 4, 30, 'publique');

-- Versions créées par les utilisateurs
INSERT INTO recettes (id, plat_id, auteur_id, parent_id, titre, description, instructions, portions, temps_minutes, visibilite) VALUES
(11, 1, 2, 1, 'Bolognaise de Sam (avec carottes)', 'Ma version avec des carottes et du vin rouge.',
 '1. Faire revenir l''oignon, l''ail et 2 carottes râpées.\n2. Ajouter le bœuf et le faire dorer.\n3. Déglacer avec un peu de vin rouge.\n4. Ajouter la sauce tomate et mijoter 1 heure.\n5. Servir sur les spaghettis.',
 4, 75, 'publique'),
(12, 4, 1, 4, 'Mon pâté chinois au porc', 'Version privée, encore en test.',
 '1. Remplacer le bœuf par du porc haché.\n2. Ajouter du paprika fumé.\n3. Le reste comme la recette de grand-maman.',
 6, 60, 'privee');

INSERT INTO recette_ingredients (recette_id, texte) VALUES
(1, '500 g de bœuf haché'), (1, '1 boîte de sauce tomate'), (1, '1 oignon'), (1, '2 gousses d''ail'), (1, '450 g de spaghettis'), (1, 'Parmesan râpé'),
(2, '600 g de poitrine de poulet'), (2, '1 boîte de lait de coco'), (2, '2 c. à soupe de pâte de cari'), (2, '1 oignon'), (2, '300 g de riz basmati'),
(3, '500 g de bœuf haché'), (3, '8 tortillas'), (3, '1 laitue romaine'), (3, '2 tomates'), (3, 'Cheddar râpé'), (3, 'Crème sure'),
(4, '700 g de bœuf haché'), (4, '1,5 kg de pommes de terre'), (4, '2 boîtes de maïs en crème'), (4, '1 oignon'), (4, 'Beurre et lait'),
(5, '600 g de saumon'), (5, '300 g de riz basmati'), (5, '1 brocoli'), (5, '1 citron'), (5, 'Beurre'),
(6, '3 boîtes de haricots rouges'), (6, '1 boîte de sauce tomate'), (6, '3 poivrons'), (6, '1 oignon'), (6, '1 sachet d''assaisonnement à chili'),
(7, '4 œufs'), (7, '1 contenant de champignons'), (7, '1 poivron'), (7, 'Fromage râpé'), (7, 'Un peu de lait'),
(8, '600 g de poulet'), (8, '2 contenants de bouillon de poulet'), (8, '1 paquet de nouilles aux œufs'), (8, '2 carottes'), (8, '2 branches de céleri'),
(9, '1 laitue romaine'), (9, '400 g de poulet'), (9, 'Croûtons'), (9, 'Vinaigrette César'), (9, 'Parmesan'), (9, '1/2 citron'),
(10, '1 boule de pâte à pizza'), (10, '1/2 boîte de sauce tomate'), (10, '250 g de mozzarella'), (10, '1 paquet de pepperoni'), (10, 'Champignons et poivron'),
(11, '500 g de bœuf haché'), (11, '2 carottes'), (11, '1 boîte de sauce tomate'), (11, '1 oignon'), (11, '125 ml de vin rouge'),
(12, '700 g de porc haché'), (12, '1,5 kg de pommes de terre'), (12, '2 boîtes de maïs en crème'), (12, 'Paprika fumé');

-- ---------------------------------------------------------------------
-- PARTIE B : interactions
-- ---------------------------------------------------------------------
INSERT INTO recette_likes (utilisateur_id, recette_id) VALUES (1, 1), (1, 11), (2, 1), (2, 4), (2, 9);

INSERT INTO recette_favoris (utilisateur_id, recette_id) VALUES (1, 11), (1, 5), (2, 4);

INSERT INTO commentaires (recette_id, utilisateur_id, texte) VALUES
(1, 2, 'Je rajoute toujours des carottes, voir ma version!'),
(1, 1, 'Simple et efficace, toute la famille a aimé.'),
(4, 2, 'Meilleur avec du maïs en grains ET en crème.');