//Partie A - Toutes les routes sont protégées
import { Router } from 'express';
import { authentifier } from '../middleware/authentifier.js';
import { idUrl } from '../utils/validation.js';
import * as listes from '../services/listesService.js';

const router = Router();
router.use(authentifier);

const idListe = (req) => idUrl(req.params.id, 'Liste introuvable');
const idArticle = (req) => idUrl(req.params.articleId, 'Article introuvable dans cette liste');

// GET /api/listes 
router.get('/', async (req, res) => {
    res.json(await listes.listerListes(req.utilisateur.id));
});

// POST /api/listes 201 la liste générée
router.post('/', async (req, res) => {
    res.status(201).json(await listes.creerListe(req.utilisateur.id, req.body));
});

// GET /api/listes/:id     la liste, ses articles et ses totaux
router.get('/:id', async (req, res) => {
    res.json(await listes.obtenirListe(idListe(req), req.utilisateur.id));
});

// PUT /api/listes/:id { budget, statut }      changer le budget, ou finaliser
router.put('/:id', async (req, res) => {
    res.json(await listes.modifierListe(idListe(req), req.utilisateur.id, req.body));
});


// DELETE /api/listes/:id    204
router.delete('/:id', async (req, res) => {
    await listes.supprimerListe(idListe(req), req.utilisateur.id);
    res.status(204).end();
});

// POST /api/listes/:id/articles { ingredient_id, quantite }      ajouter un ingrédient de mon choix
router.post('/:id/articles', async (req, res) => {
    res.status(201).json(await listes.ajouterArticle(idListe(req), req.utilisateur.id, req.body));
});

// PUT /api/listes/:id/articles/:articleId { quantite, deja_maison }           cocher « déjà à la maison », changer la quantité
router.put('/:id/articles/:articleId', async (req, res) => {
    res.json(await listes.modifierArticle(idListe(req), idArticle(req), req.utilisateur.id, req.body));
});


// DELETE /api/listes/:id/articles/:articleId       retirer un ingrédient (renvoie la liste à jour)
router.delete('/:id/articles/:articleId', async (req, res) => {
    res.json(await listes.retirerArticle(idListe(req), idArticle(req), req.utilisateur.id));
});

export default router;