//Partie A : Regles d'affaires des listes d'epiceries
//génération de la liste, totaux, budget, finalisation, dépenses

import pool from '../db.js';
import ErreurHttp from '../utils/ErreurHttp.js';
import {
exigerObjet, entier, nombre, booleen, date, choix, lancerSiErreurs
} from '../utils/validation.js';

//Outil de calcul
//On arrondi les qtes
const arrondi2 = (n) => Math.round(n * 100) / 100;
export function arrondirQuantite(quantite, unite){
if (unite === 'kg' || unite === 'L') return Math.ceil(quantite * 10 - 1e-9) / 10;
return Math.ceil(quantite - 1e-9);
}

export function lundiDeLaSemaine(aaaammjj){
    const [a, m, j] = aaaammjj.split('-').map(Number);
    const d = new Date(Date.UTC(a, m - 1, j));
    const jour = d.getUTCDay(); 
    d.setUTCDate(d.getUTCDate() - ((jour + 6) % 7));
    return d.toISOString().slice(0, 10);
}

//Les totaux d'une liste
export function calculerTotaux(articles, budget){
    let totalComplet = 0;
    let economieMaison = 0;
    for (const a of articles){
        const sousTotal = a.quantite * a.prix_unitaire;
        totalComplet += sousTotal;
        if (a.deja_maison) economieMaison += sousTotal;
    }
    const totalAPayer = totalComplet - economieMaison;
    return{
        total_complet: arrondi2(totalComplet),
        economie_maison: arrondi2(economieMaison),
        total_a_payer: arrondi2(totalAPayer),
        budget,
        reste: arrondi2(budget - totalAPayer),
        depasse: totalAPayer > budget + 0.001
    };
}

//404 si la liste n'existe pas, 403 si elle appartient à quelqu'un d'autre
async function chargerListeProprietaire(listeId, utilisateurId){
    const [lignes] = await pool.execute('SELECT * FROM listes WHERE id = ?', [listeId]);
    if (lignes.length === 0) throw new ErreurHttp(404, 'Liste introuvable');
    const liste = lignes[0];
    if (liste.utilisateur_id !== utilisateurId){
        throw new ErreurHttp(403, "Cette liste appartient à un autre utilisateur");
    }
    return liste;
    }
    // 409 une liste finalisée ne peut plus changer
    function exigerBrouillon(liste){
    if (liste.statut === 'finale'){
    throw new ErreurHttp(409, 'Cette liste est finalisée : elle ne peut plus être modifiée');
    }
}

//Lecture
export async function obtenirListe(listeId, utilisateurId){
    const liste = await chargerListeProprietaire(listeId, utilisateurId);
    const [plats] = await pool.execute(
        `SELECT p.id, p.nom FROM liste_plats lp JOIN plats p ON p.id = lp.plat_id
        WHERE lp.liste_id = ? ORDER BY p.nom`, [listeId]);
    const [articles] = await pool.execute(
        `SELECT a.id, a.ingredient_id, i.nom, i.unite, i.rayon, a.quantite, a.prix_unitaire,
                a.deja_maison, a.ajoute_par_utilisateur
        FROM liste_articles a JOIN ingredients i ON i.id = a.ingredient_id
        WHERE a.liste_id = ? ORDER BY i.rayon, i.nom`, [listeId]);
    for (const a of articles){
        a.deja_maison = a.deja_maison === 1; 
        a.ajoute_par_utilisateur = a.ajoute_par_utilisateur === 1;
        a.sous_total = arrondi2(a.quantite * a.prix_unitaire);
    }
    return{
        id: liste.id,
        semaine_debut: liste.semaine_debut,
        budget: liste.budget,
        nb_personnes: liste.nb_personnes,
        statut: liste.statut,
        total_final: liste.total_final,
        plats,
        articles,
        totaux: calculerTotaux(articles, liste.budget)
    };
}

export async function listerListes(utilisateurId){
    const [listes] = await pool.execute(
        `SELECT l.id, l.semaine_debut, l.budget, l.nb_personnes, l.statut,
                COALESCE(l.total_final,
                    (SELECT ROUND(SUM(a.quantite * a.prix_unitaire), 2) FROM liste_articles a
                    WHERE a.liste_id = l.id AND a.deja_maison = FALSE)) AS total,
                (SELECT COUNT(*) FROM liste_plats lp WHERE lp.liste_id = l.id) AS nb_plats
        FROM listes l WHERE l.utilisateur_id = ?
    ORDER BY l.semaine_debut DESC, l.id DESC`, [utilisateurId]);
    for (const l of listes) l.total = l.total ?? 0;
    return listes;
}










export async function creerListe(utilisateurId, corps){
    exigerObjet(corps);
    const erreurs = {};
    const semaine = date(erreurs, 'semaine_debut', corps.semaine_debut);
    const budget = nombre(erreurs, 'budget', corps.budget, { min: 1, max: 10000 });
    const nbPersonnes = entier(erreurs, 'nb_personnes', corps.nb_personnes, { min: 1, max: 20 });

    let platIds = [];
    if (!Array.isArray(corps.plats) || corps.plats.length === 0) {
        erreurs.plats = 'Choisissez au moins un plat.';
    }else if (!corps.plats.every((p) => Number.isInteger(p) && p > 0)) {
        erreurs.plats = 'Les plats doivent être des identifiants entiers';
    }else {
        platIds = [...new Set(corps.plats)];//no doublons
        if (platIds.length > 21) erreurs.plats = 'Au plus 21 plats par semaine';
    }
    lancerSiErreurs(erreurs);

    //Tous les plats demandés existent-ils ?
    const marques = platIds.map(() => '?').join(',');
    const [platsTrouves] = await pool.execute(`SELECT id FROM plats WHERE id IN (${marques})`, platIds);
    if (platsTrouves.length !== platIds.length) {
        throw new ErreurHttp(422, 'Certaines données sont invalides', { plats: 'Un des plats choisis n’existe pas' });
    }

    // Les ingrédients de tous les plats, pour UNE personne
    const [besoins] = await pool.execute(
        `SELECT pi.ingredient_id, pi.quantite_par_personne, i.unite, i.prix_unitaire
        FROM plat_ingredients pi JOIN ingredients i ON i.id = pi.ingredient_id
        WHERE pi.plat_id IN (${marques})`, platIds);

    // On additionne par ingrédient ( ex: 2 plats avec des oignons = 1 seule ligne « oignons »)
    const parIngredient = new Map();
    for (const b of besoins){
        const deja = parIngredient.get(b.ingredient_id);
        if (deja) deja.quantite += b.quantite_par_personne;
        else parIngredient.set(b.ingredient_id, { quantite: b.quantite_par_personne, unite: b.unite, prix: b.prix_unitaire });
    }

    // Transaction : la liste, ses plats et ses articles sont créés ensemble, ou pas du tout
    const connexion = await pool.getConnection();
    try {
        await connexion.beginTransaction();
        const [res] = await connexion.execute(
            'INSERT INTO listes (utilisateur_id, semaine_debut, budget, nb_personnes) VALUES (?, ?, ?, ?)',
            [utilisateurId, lundiDeLaSemaine(semaine), budget, nbPersonnes]);
        const listeId = res.insertId;
        for (const platId of platIds){
            await connexion.execute('INSERT INTO liste_plats (liste_id, plat_id) VALUES (?, ?)', [listeId, platId]);
        }
        for (const [ingredientId, b] of parIngredient){
            const quantite = arrondirQuantite(b.quantite * nbPersonnes, b.unite);
            await connexion.execute(
                'INSERT INTO liste_articles (liste_id, ingredient_id, quantite, prix_unitaire) VALUES (?, ?, ?, ?)',
                [listeId, ingredientId, quantite, b.prix]);
        }
        await connexion.commit();
        return obtenirListe(listeId, utilisateurId);
    } catch (err){
        await connexion.rollback();
        throw err;
    } finally{
        connexion.release();
    }
}




//Modification dde la liste
export async function modifierListe(listeId, utilisateurId, corps){
    exigerObjet(corps);
    const erreurs = {};
    const budget = nombre(erreurs, 'budget', corps.budget, { min: 1, max: 10000 });
    const statut = choix(erreurs, 'statut', corps.statut, ['brouillon', 'finale']);
    lancerSiErreurs(erreurs);

    const liste = await chargerListeProprietaire(listeId, utilisateurId);
    exigerBrouillon(liste);

    if (statut === 'finale'){
        // On recalcule avec le NOUVEAU budget
        const actuelle = await obtenirListe(listeId, utilisateurId);
        const totaux = calculerTotaux(actuelle.articles, budget);
        if (totaux.depasse){
            throw new ErreurHttp(409,
                `Budget dépassé de ${(-totaux.reste).toFixed(2)} $ : retirez des articles ou augmentez votre budget`);
        }
        await pool.execute('UPDATE listes SET budget = ?, statut = ?, total_final = ? WHERE id = ?',
            [budget, 'finale', totaux.total_a_payer, listeId]);
    } else {
        await pool.execute('UPDATE listes SET budget = ? WHERE id = ?', [budget, listeId]);
    }
    return obtenirListe(listeId, utilisateurId);
}

export async function supprimerListe(listeId, utilisateurId){
    await chargerListeProprietaire(listeId, utilisateurId);
    await pool.execute('DELETE FROM listes WHERE id = ?', [listeId]); 
}


//Les articles

export async function ajouterArticle(listeId, utilisateurId, corps){
    exigerObjet(corps);
    const erreurs = {};
    const ingredientId = entier(erreurs, 'ingredient_id', corps.ingredient_id);
    const quantite = nombre(erreurs, 'quantite', corps.quantite, { min: 0.1, max: 1000 });
    lancerSiErreurs(erreurs);

    const liste = await chargerListeProprietaire(listeId, utilisateurId);
    exigerBrouillon(liste);

    const [ingredients] = await pool.execute('SELECT id, prix_unitaire FROM ingredients WHERE id = ?', [ingredientId]);
    if (ingredients.length === 0){
        throw new ErreurHttp(422, 'Certaines données sont invalides.', { ingredient_id: 'Cet ingrédient n’existe pas' });
    }

    // Déjà dans la liste ? On augmente la quantité. Sinon on ajoute une ligne
    const [existants] = await pool.execute(
        'SELECT id, quantite FROM liste_articles WHERE liste_id = ? AND ingredient_id = ?', [listeId, ingredientId]);
    if (existants.length > 0){
        await pool.execute('UPDATE liste_articles SET quantite = ? WHERE id = ?',
            [arrondi2(existants[0].quantite + quantite), existants[0].id]);
    } else {
        await pool.execute(
            `INSERT INTO liste_articles (liste_id, ingredient_id, quantite, prix_unitaire, ajoute_par_utilisateur)
            VALUES (?, ?, ?, ?, TRUE)`, [listeId, ingredientId, quantite, ingredients[0].prix_unitaire]);
    }
    return obtenirListe(listeId, utilisateurId);
}


//404 si l'article n'est pas dans CETTE liste
async function chargerArticle(listeId, articleId) {
    const [lignes] = await pool.execute('SELECT id FROM liste_articles WHERE id = ? AND liste_id = ?', [articleId, listeId]);
    if (lignes.length === 0) throw new ErreurHttp(404, 'Article introuvable dans cette liste');
}

export async function modifierArticle(listeId, articleId, utilisateurId, corps) {
    exigerObjet(corps);
    const erreurs = {};
    const quantite = nombre(erreurs, 'quantite', corps.quantite, { min: 0.1, max: 1000 });
    const dejaMaison = booleen(erreurs, 'deja_maison', corps.deja_maison);
    lancerSiErreurs(erreurs);

    const liste = await chargerListeProprietaire(listeId, utilisateurId);
    await chargerArticle(listeId, articleId);
    exigerBrouillon(liste);

    await pool.execute('UPDATE liste_articles SET quantite = ?, deja_maison = ? WHERE id = ?',
        [quantite, dejaMaison, articleId]);
    return obtenirListe(listeId, utilisateurId);
}

export async function retirerArticle(listeId, articleId, utilisateurId) {
    const liste = await chargerListeProprietaire(listeId, utilisateurId);
    await chargerArticle(listeId, articleId);
    exigerBrouillon(liste);
    await pool.execute('DELETE FROM liste_articles WHERE id = ?', [articleId]);
    return obtenirListe(listeId, utilisateurId);
}

//Les dépenses hebdo et mensuelles
    export async function depenses(utilisateurId) {
    const [parSemaine] = await pool.execute(
        `SELECT id AS liste_id, semaine_debut, total_final AS total, budget
        FROM listes WHERE utilisateur_id = ? AND statut = 'finale'
        ORDER BY semaine_debut DESC`, [utilisateurId]);

    const [parMois] = await pool.execute(
        `SELECT DATE_FORMAT(semaine_debut, '%Y-%m') AS mois,
                ROUND(SUM(total_final), 2) AS total,
                COUNT(*) AS nb_semaines
    FROM listes WHERE utilisateur_id = ? AND statut = 'finale'
    GROUP BY mois ORDER BY mois DESC`, [utilisateurId]);

    const totalGeneral = arrondi2(parSemaine.reduce((s, l) => s + l.total, 0));
    return {
        par_semaine: parSemaine,
        par_mois: parMois,
        total_general: totalGeneral,
        moyenne_semaine: parSemaine.length ? arrondi2(totalGeneral / parSemaine.length) : 0
    };
}
