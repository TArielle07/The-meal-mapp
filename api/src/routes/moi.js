// PARTIE B — Le profil de l'utilisateur connecté : /api/moi
import { Router } from 'express';
import { authentifier } from '../middleware/authentifier.js';
import { methodeNonPermise } from '../utils/methodeNonPermise.js';
import { mesRecettes, mesFavoris } from '../services/recettesService.js';

const router = Router();
router.use(authentifier); // toutes les routes de ce fichier sont protégées

// GET /api/moi/recettes → les recettes et versions que j'ai créées (publiques et privées)
router.route('/recettes')
  .get(async (req, res) => {
    res.json(await mesRecettes(req.utilisateur.id));
  })
  .all(methodeNonPermise('GET'));

// GET /api/moi/favoris → les recettes enregistrées dans mon profil
router.route('/favoris')
  .get(async (req, res) => {
    res.json(await mesFavoris(req.utilisateur.id));
  })
  .all(methodeNonPermise('GET'));

export default router;