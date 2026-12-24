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
  LEFT JOIN plats p ON p.id = r.plat_id          -- LEFT : garde les recettes libres (sans plat)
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
  if (avecPlat) {
    // null = recette libre (aucun plat) ; rien ou '' = l'utilisateur n'a rien choisi
    if (corps.plat_id === null) donnees.plat_id = null;
    else if (corps.plat_id === undefined || corps.plat_id === '') erreurs.plat_id = 'Choisissez un plat ou « Recette libre ».';
    else donnees.plat_id = entier(erreurs, 'plat_id', corps.plat_id);
  }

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

  if (filtres.plat === 'libre') {
    sql += ' AND r.plat_id IS NULL';                     // ?plat=libre → les recettes libres
  } else if (filtres.plat !== undefined) {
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

// ---------- Création : nouvelle recette OU nouvelle version ----------
// Nouvelle version : corps = { parent_id } → copie de la recette, privée, à modifier ensuite
// Nouvelle recette : corps = { plat_id, titre, description, instructions, portions,
//                              temps_minutes, visibilite, ingredients: [] }
export async function creerRecette(utilisateurId, corps) {
  exigerObjet(corps);
  let donnees;
  let parentId = null;

  if (corps.parent_id !== undefined) {
    const erreurs = {};
    parentId = entier(erreurs, 'parent_id', corps.parent_id);
    lancerSiErreurs(erreurs);
    const parent = await chargerRecetteVisible(parentId, utilisateurId);
    const [ingr] = await pool.execute(
      'SELECT texte FROM recette_ingredients WHERE recette_id = ? ORDER BY id', [parentId]);
    donnees = {
      plat_id: parent.plat_id,
      titre: `Ma version : ${parent.titre}`.slice(0, 150),
      description: parent.description,
      instructions: parent.instructions,
      portions: parent.portions,
      temps_minutes: parent.temps_minutes,
      visibilite: 'privee',            // privée tant que l'auteur ne décide pas de la publier
      ingredients: ingr.map((i) => i.texte)
    };
  } else {
    donnees = validerRecette(corps, { avecPlat: true });
    const [plats] = donnees.plat_id === null
      ? [[{ id: null }]]                                   // recette libre : rien à vérifier
      : await pool.execute('SELECT id FROM plats WHERE id = ?', [donnees.plat_id]);
    if (plats.length === 0) {
      throw new ErreurHttp(422, 'Certaines données sont invalides.', { plat_id: 'Ce plat n’existe pas.' });
    }
  }

  // Transaction : la recette ET ses ingrédients sont enregistrés ensemble, ou rien du tout
  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();
    const [res] = await connexion.execute(
      `INSERT INTO recettes (plat_id, auteur_id, parent_id, titre, description, instructions, portions, temps_minutes, visibilite)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [donnees.plat_id, utilisateurId, parentId, donnees.titre, donnees.description,
        donnees.instructions, donnees.portions, donnees.temps_minutes, donnees.visibilite]);
    for (const t of donnees.ingredients) {
      await connexion.execute('INSERT INTO recette_ingredients (recette_id, texte) VALUES (?, ?)', [res.insertId, t]);
    }
    await connexion.commit();
    return obtenirRecette(res.insertId, utilisateurId);
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
}

// ---------- Modification et suppression (AUTEUR seulement) ----------
export async function modifierRecette(recetteId, utilisateurId, corps) {
  const donnees = validerRecette(corps, { avecPlat: false });   // 422 d'abord (ordre du prof)
  await chargerRecetteAuteur(recetteId, utilisateurId);          // puis 404, puis 403

  const connexion = await pool.getConnection();
  try {
    await connexion.beginTransaction();
    await connexion.execute(
      `UPDATE recettes SET titre = ?, description = ?, instructions = ?, portions = ?,
              temps_minutes = ?, visibilite = ? WHERE id = ?`,
      [donnees.titre, donnees.description, donnees.instructions, donnees.portions,
        donnees.temps_minutes, donnees.visibilite, recetteId]);
    // Les ingrédients sont remplacés en entier (PUT = remplacer)
    await connexion.execute('DELETE FROM recette_ingredients WHERE recette_id = ?', [recetteId]);
    for (const t of donnees.ingredients) {
      await connexion.execute('INSERT INTO recette_ingredients (recette_id, texte) VALUES (?, ?)', [recetteId, t]);
    }
    await connexion.commit();
  } catch (err) {
    await connexion.rollback();
    throw err;
  } finally {
    connexion.release();
  }
  return obtenirRecette(recetteId, utilisateurId);
}

export async function supprimerRecette(recetteId, utilisateurId) {
  await chargerRecetteAuteur(recetteId, utilisateurId);
  const [medias] = await pool.execute('SELECT fichier FROM recette_medias WHERE recette_id = ?', [recetteId]);
  await pool.execute('DELETE FROM recettes WHERE id = ?', [recetteId]);   // CASCADE : ingrédients, médias, likes…
  for (const m of medias) await supprimerFichier(m.fichier);
}

// Supprime un fichier téléversé du dossier uploads (sans erreur s'il est déjà absent)
async function supprimerFichier(nom) {
  try {
    await fs.unlink(path.join(DOSSIER_UPLOADS, nom));
  } catch {
    // déjà absent : rien à faire
  }
}

// ---------- Likes et favoris (PUT = ajouter, DELETE = retirer : idempotents) ----------
export async function changerLike(recetteId, utilisateurId, aime) {
  await chargerRecetteVisible(recetteId, utilisateurId);
  if (aime) {
    // INSERT IGNORE : si le like existe déjà, MySQL ne fait rien (pas d'erreur de doublon)
    await pool.execute(
      'INSERT IGNORE INTO recette_likes (utilisateur_id, recette_id) VALUES (?, ?)', [utilisateurId, recetteId]);
  } else {
    await pool.execute(
      'DELETE FROM recette_likes WHERE utilisateur_id = ? AND recette_id = ?', [utilisateurId, recetteId]);
  }
  const [[{ n }]] = await pool.execute('SELECT COUNT(*) AS n FROM recette_likes WHERE recette_id = ?', [recetteId]);
  return { aime, nb_likes: n };
}

export async function changerFavori(recetteId, utilisateurId, favori) {
  await chargerRecetteVisible(recetteId, utilisateurId);
  if (favori) {
    await pool.execute(
      'INSERT IGNORE INTO recette_favoris (utilisateur_id, recette_id) VALUES (?, ?)', [utilisateurId, recetteId]);
  } else {
    await pool.execute(
      'DELETE FROM recette_favoris WHERE utilisateur_id = ? AND recette_id = ?', [utilisateurId, recetteId]);
  }
  return { favori };
}

// ---------- Profil ----------
// Mes recettes et versions (publiques ET privées)
export async function mesRecettes(utilisateurId) {
  const [recettes] = await pool.execute(
    `${SELECT_RECETTE} WHERE r.auteur_id = ? ORDER BY r.cree_le DESC, r.id DESC`, [utilisateurId]);
  return recettes;
}

// Mes favoris : seulement ceux que je peux encore voir (une recette devenue privée disparaît)
export async function mesFavoris(utilisateurId) {
  const [recettes] = await pool.execute(
    `${SELECT_RECETTE} JOIN recette_favoris f ON f.recette_id = r.id
     WHERE f.utilisateur_id = ? AND ${VISIBLE} ORDER BY r.titre`, [utilisateurId, utilisateurId]);
  return recettes;
}

// ---------- Commentaires ----------
// Les plus récents d'abord. On ne voit les commentaires que d'une recette qu'on peut voir.
export async function listerCommentaires(recetteId, utilisateurId) {
  await chargerRecetteVisible(recetteId, utilisateurId);
  const [commentaires] = await pool.execute(
    `SELECT c.id, c.texte, c.cree_le, c.modifie_le, c.utilisateur_id, u.nom AS auteur_nom
     FROM commentaires c JOIN utilisateurs u ON u.id = c.utilisateur_id
     WHERE c.recette_id = ? ORDER BY c.cree_le DESC, c.id DESC`, [recetteId]);
  return commentaires;
}

export async function ajouterCommentaire(recetteId, utilisateurId, corps) {
  exigerObjet(corps);
  const erreurs = {};
  const t = texte(erreurs, 'texte', corps.texte, { min: 2, max: 1000 });
  lancerSiErreurs(erreurs);                              // 422 d'abord
  await chargerRecetteVisible(recetteId, utilisateurId); // puis 404
  const [res] = await pool.execute(
    'INSERT INTO commentaires (recette_id, utilisateur_id, texte) VALUES (?, ?, ?)', [recetteId, utilisateurId, t]);
  return chargerCommentaire(res.insertId);
}

async function chargerCommentaire(id) {
  const [lignes] = await pool.execute(
    `SELECT c.id, c.recette_id, c.texte, c.cree_le, c.modifie_le, c.utilisateur_id, u.nom AS auteur_nom
     FROM commentaires c JOIN utilisateurs u ON u.id = c.utilisateur_id WHERE c.id = ?`, [id]);
  if (lignes.length === 0) throw new ErreurHttp(404, 'Commentaire introuvable.');
  return lignes[0];
}

// 404 puis 403 : seul l'auteur du commentaire peut le modifier ou le supprimer
async function chargerCommentaireAuteur(id, utilisateurId) {
  const c = await chargerCommentaire(id);
  // Si la recette est devenue privée et n'est pas à moi, son commentaire est « introuvable »
  try {
    await chargerRecetteVisible(c.recette_id, utilisateurId);
  } catch {
    throw new ErreurHttp(404, 'Commentaire introuvable.');
  }
  if (c.utilisateur_id !== utilisateurId) {
    throw new ErreurHttp(403, 'Seul l’auteur du commentaire peut le modifier ou le supprimer.');
  }
  return c;
}

export async function modifierCommentaire(id, utilisateurId, corps) {
  exigerObjet(corps);
  const erreurs = {};
  const t = texte(erreurs, 'texte', corps.texte, { min: 2, max: 1000 });
  lancerSiErreurs(erreurs);
  await chargerCommentaireAuteur(id, utilisateurId);
  await pool.execute('UPDATE commentaires SET texte = ?, modifie_le = NOW() WHERE id = ?', [t, id]);
  return chargerCommentaire(id);
}

export async function supprimerCommentaire(id, utilisateurId) {
  await chargerCommentaireAuteur(id, utilisateurId);
  await pool.execute('DELETE FROM commentaires WHERE id = ?', [id]);
}

// ---------- Médias (images et vidéos) ----------
// fichier : l'objet fourni par multer (req.file). L'auteur a déjà été vérifié AVANT le téléversement.
export async function ajouterMedia(recetteId, fichier) {
  if (!fichier) {
    throw new ErreurHttp(422, 'Certaines données sont invalides.', { fichier: 'Choisissez une image ou une vidéo.' });
  }
  const type = fichier.mimetype.startsWith('video/') ? 'video' : 'image';
  const [res] = await pool.execute(
    'INSERT INTO recette_medias (recette_id, type, fichier) VALUES (?, ?, ?)', [recetteId, type, fichier.filename]);
  return { id: res.insertId, type, fichier: fichier.filename };
}

// 404 si le média n'existe pas, puis 403 si je ne suis pas l'auteur de SA recette
export async function supprimerMedia(mediaId, utilisateurId) {
  const [lignes] = await pool.execute('SELECT id, recette_id, fichier FROM recette_medias WHERE id = ?', [mediaId]);
  if (lignes.length === 0) throw new ErreurHttp(404, 'Média introuvable.');
  await chargerRecetteAuteur(lignes[0].recette_id, utilisateurId);
  await pool.execute('DELETE FROM recette_medias WHERE id = ?', [mediaId]);
  await supprimerFichier(lignes[0].fichier);   // la ligne en BD ET le vrai fichier
}