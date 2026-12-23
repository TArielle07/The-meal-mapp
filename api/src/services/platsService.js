//Plats offerts et ingrédients
import pool from '../db.js';
import ErreurHttp from '../utils/ErreurHttp.js';

export async function listerPlats(){
//seulement les recettes publiques (celles que tout le monde voit)
    const [plats] = await pool.execute(
        `SELECT p.id, p.nom, p.description, p.categorie, p.image_url,
            (SELECT COUNT(*) FROM recettes r WHERE r.plat_id = p.id AND r.visibilite = 'publique') AS nb_recettes
        FROM plats p ORDER BY p.categorie, p.nom`);
    return plats;
}

export async function obtenirPlat(platId){
    const [lignes] = await pool.execute('SELECT id, nom, description, categorie, image_url FROM plats WHERE id = ?', [platId]);
    if (lignes.length === 0) throw new ErreurHttp(404, 'Plat introuvable');
    const plat = lignes[0];
    const [ingredients] = await pool.execute(
        `SELECT i.id, i.nom, i.unite, i.prix_unitaire, pi.quantite_par_personne
        FROM plat_ingredients pi JOIN ingredients i ON i.id = pi.ingredient_id
        WHERE pi.plat_id = ? ORDER BY i.nom`, [platId]);
    plat.ingredients = ingredients;

    // Coût approximatif pour une personne 
    plat.cout_par_personne = Math.round(
        ingredients.reduce((s, i) => s + i.quantite_par_personne * i.prix_unitaire, 0) * 100) / 100;
    return plat;
}

export async function listerIngredients(q){
    if (q !== undefined && typeof q !== 'string') {
        throw new ErreurHttp(422, 'Certaines données sont invalides.', { q: 'Doit être du texte.' });
    }
    const recherche = (q ?? '').trim();
    const [ingredients] = await pool.execute(
        `SELECT id, nom, unite, prix_unitaire, rayon FROM ingredients
        WHERE nom LIKE ? ORDER BY rayon, nom`, [`%${recherche}%`]);
    return ingredients;
    }