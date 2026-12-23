//Routes des ingrédients : /api/ingredients
import { Router } from 'express';
import { listerIngredients } from '../services/platsService.js';

const router = Router();

// GET /api/ingredients?q=oign    recherche d'ingrédients (publique)
router.get('/', async (req, res) => {
    res.json(await listerIngredients(req.query.q));
});


export default router;