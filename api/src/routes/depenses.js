//PARTIE A 
//Route des dépenses : /api/depenses (protégée)
import { Router } from 'express';
import { authentifier } from '../middleware/authentifier.js';
import { depenses } from '../services/listesService.js';

const router = Router();

// GET /api/depenses      { par_semaine, par_mois, total_general, moyenne_semaine }
router.get('/', authentifier, async (req, res) => {
    res.json(await depenses(req.utilisateur.id));
});


export default router;