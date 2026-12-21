// Routes des comptes : /api/auth
import { Router } from 'express';
import { authentifier } from '../middleware/authentifier.js';
import { inscrire, connecter, moi } from '../services/authService.js';

const router = Router();

// POST /api/auth/inscription { nom, courriel, motDePasse } → 201 { jeton, utilisateur }
router.post('/inscription', async (req, res) => {
  res.status(201).json(await inscrire(req.body));
});

// POST /api/auth/connexion { courriel, motDePasse } → 200 { jeton, utilisateur }
router.post('/connexion', async (req, res) => {
  res.json(await connecter(req.body));
});

// GET /api/auth/moi (protégée) → l'utilisateur du jeton
router.get('/moi', authentifier, async (req, res) => {
  res.json(await moi(req.utilisateur.id));
});

export default router;