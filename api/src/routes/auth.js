// Routes des comptes : /api/auth
import { Router } from 'express';
import { authentifier } from '../middleware/authentifier.js';
import { methodeNonPermise } from '../utils/methodeNonPermise.js';
import { inscrire, connecter, moi } from '../services/authService.js';

const router = Router();

// POST /api/auth/inscription { nom, courriel, motDePasse } → 201 { jeton, utilisateur }
router.route('/inscription')
  .post(async (req, res) => {
    res.status(201).location('/api/auth/moi').json(await inscrire(req.body));
  })
  .all(methodeNonPermise('POST'));

// POST /api/auth/connexion { courriel, motDePasse } → 200 { jeton, utilisateur }
router.route('/connexion')
  .post(async (req, res) => {
    res.json(await connecter(req.body));
  })
  .all(methodeNonPermise('POST'));

// GET /api/auth/moi (protégée) → l'utilisateur du jeton
router.route('/moi')
  .get(authentifier, async (req, res) => {
    res.json(await moi(req.utilisateur.id));
  })
  .all(methodeNonPermise('GET'));

export default router;