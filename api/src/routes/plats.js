// Routes des plats : /api/plats
import { Router } from 'express';
import { listerPlats, obtenirPlat } from '../services/platsService.js';
import { idUrl } from '../utils/validation.js';

const router = Router();

// GET /api/plats       les plats offerts (publique)
router.get('/', async (req, res) => {
    res.json(await listerPlats());
});

// GET /api/plats/:id        un plat avec ses ingrédients par personne (publique)
router.get('/:id', async (req, res) => {
    res.json(await obtenirPlat(idUrl(req.params.id, 'Plat introuvable.')));
});


export default router;
