// =====================================================================
// PARTIE B — Règles d'affaires des recettes et de la communauté
// (visibilité, versions, auteur, likes, favoris, commentaires, médias)
// =====================================================================
import fs from 'node:fs/promises';
import path from 'node:path';
import pool from '../db.js';
import { DOSSIER_UPLOADS } from '../config.js';
import ErreurHttp from '../utils/ErreurHttp.js';
import { exigerObjet, texte, entier, choix, lancerSiErreurs } from '../utils/validation.js';

// Les colonnes communes d'une recette dans une liste (avec le nom du plat et de l'auteur)
const SELECT_RECETTE = `
  SELECT r.id, r.plat_id, p.nom AS plat_nom, r.auteur_id, u.nom AS auteur_nom, r.parent_id,
         r.titre, r.description, r.portions, r.temps_minutes, r.visibilite, r.cree_le,
         (SELECT COUNT(*) FROM recette_likes l WHERE l.recette_id = r.id) AS nb_likes,
         (SELECT m.fichier FROM recette_medias m WHERE m.recette_id = r.id AND m.type = 'image'
          ORDER BY m.id LIMIT 1) AS image
  FROM recettes r
  JOIN plats p ON p.id = r.plat_id
  LEFT JOIN utilisateurs u ON u.id = r.auteur_id`;

// Une recette est visible si elle est publique, OU si c'est la mienne
const VISIBLE = `(r.visibilite = 'publique' OR r.auteur_id = ?)`;

// ---------- Vérifications communes ----------

// 404 si la recette n'existe pas OU si elle est privée et pas à moi.
// (On répond 404 et non 403 pour ne pas révéler qu'une recette privée existe.)
async function chargerRecetteVisible(recetteId, utilisateurId) {
  const [lignes] = await pool.execute('SELECT * FROM recettes WHERE id = ?', [recetteId]);
  const r = lignes[0];
  if (!r || (r.visibilite === 'privee' && r.auteur_id !== utilisateurId)) {
    throw new ErreurHttp(404, 'Recette introuvable.');
  }
  return r;
}

// Pour modifier ou supprimer : il faut être l'AUTEUR → sinon 403
export async function chargerRecetteAuteur(recetteId, utilisateurId) {
  const r = await chargerRecetteVisible(recetteId, utilisateurId);
  if (r.auteur_id !== utilisateurId) {
    const message = r.auteur_id === null
      ? 'Les recettes officielles ne peuvent pas être modifiées. Créez plutôt votre version.'
      : 'Seul l’auteur peut modifier cette recette.';
    throw new ErreurHttp(403, message);
  }
  return r;
}

// Valide les champs d'une recette (création ou modification)
function validerRecette(corps, { avecPlat }) {
  exigerObjet(corps);
  const erreurs = {};
  const donnees = {
    titre: texte(erreurs, 'titre', corps.titre, { min: 3, max: 150 }),
    description: texte(erreurs, 'description', corps.description, { min: 3, max: 500 }),
    instructions: texte(erreurs, 'instructions', corps.instructions, { min: 10, max: 10000 }),
    portions: entier(erreurs, 'portions', corps.portions, { min: 1, max: 50 }),
    temps_minutes: entier(erreurs, 'temps_minutes', corps.temps_minutes, { min: 1, max: 1440 }),
    visibilite: choix(erreurs, 'visibilite', corps.visibilite, ['publique', 'privee'])
  };
  if (avecPlat) donnees.plat_id = entier(erreurs, 'plat_id', corps.plat_id);

  if (!Array.isArray(corps.ingredients) || corps.ingredients.length === 0) {
    erreurs.ingredients = 'Ajoutez au moins un ingrédient.';
  } else if (corps.ingredients.length > 40
    || !corps.ingredients.every((t) => typeof t === 'string' && t.trim().length > 0 && t.trim().length <= 150)) {
    erreurs.ingredients = 'Chaque ingrédient est un texte de 1 à 150 caractères (40 au maximum).';
  } else {
    donnees.ingredients = corps.ingredients.map((t) => t.trim());
  }
  lancerSiErreurs(erreurs);
  return donnees;
}

// ---------- Lecture ----------

// filtres : { plat, q }   — utilisateurId peut être null (visiteur)
export async function listerRecettes(filtres, utilisateurId) {
  const erreurs = {};
  let sql = `${SELECT_RECETTE} WHERE ${VISIBLE}`;
  const params = [utilisateurId ?? 0];

  if (filtres.plat !== undefined) {
    const platId = entier(erreurs, 'plat', filtres.plat);
    sql += ' AND r.plat_id = ?';
    params.push(platId);
  }
  if (filtres.q !== undefined) {
    if (typeof filtres.q !== 'string') erreurs.q = 'Doit être du texte.';
    sql += ' AND (r.titre LIKE ? OR r.description LIKE ?)';
    params.push(`%${filtres.q}%`, `%${filtres.q}%`);
  }
  lancerSiErreurs(erreurs);

  // Les recettes officielles d'abord, puis les plus aimées
  sql += ' ORDER BY (r.auteur_id IS NULL) DESC, nb_likes DESC, r.id';
  const [recettes] = await pool.execute(sql, params);
  return recettes;
}

export async function obtenirRecette(recetteId, utilisateurId) {
  await chargerRecetteVisible(recetteId, utilisateurId);
  const [lignes] = await pool.execute(`${SELECT_RECETTE} WHERE r.id = ?`, [recetteId]);
  const recette = lignes[0];
  const [[{ instructions }]] = await pool.execute('SELECT instructions FROM recettes WHERE id = ?', [recetteId]);
  recette.instructions = instructions;

  const [ingredients] = await pool.execute(
    'SELECT texte FROM recette_ingredients WHERE recette_id = ? ORDER BY id', [recetteId]);
  recette.ingredients = ingredients.map((i) => i.texte);

  const [medias] = await pool.execute(
    'SELECT id, type, fichier FROM recette_medias WHERE recette_id = ? ORDER BY id', [recetteId]);
  recette.medias = medias;

  // La recette d'origine (si c'est une version) et le nombre de versions publiques
  recette.parent = null;
  if (recette.parent_id) {
    const [p] = await pool.execute('SELECT id, titre FROM recettes WHERE id = ?', [recette.parent_id]);
    recette.parent = p[0] ?? null;
  }
  const [[{ n }]] = await pool.execute(
    "SELECT COUNT(*) AS n FROM recettes WHERE parent_id = ? AND visibilite = 'publique'", [recetteId]);
  recette.nb_versions = n;

  // Ce que l'utilisateur connecté a déjà fait
  recette.aime = false;
  recette.favori = false;
  recette.est_auteur = utilisateurId !== null && recette.auteur_id === utilisateurId;
  if (utilisateurId) {
    const [l] = await pool.execute(
      'SELECT 1 FROM recette_likes WHERE utilisateur_id = ? AND recette_id = ?', [utilisateurId, recetteId]);
    const [f] = await pool.execute(
      'SELECT 1 FROM recette_favoris WHERE utilisateur_id = ? AND recette_id = ?', [utilisateurId, recetteId]);
    recette.aime = l.length > 0;
    recette.favori = f.length > 0;
  }
  return recette;
}