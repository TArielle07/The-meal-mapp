// PARTIE B — Route d'un média : /api/medias (auteur de la recette seulement)
import { Router } from 'express';
import { authentifier } from '../middleware/authentifier.js';
import { idUrl } from '../utils/validation.js';
import { methodeNonPermise } from '../utils/methodeNonPermise.js';
import { supprimerMedia } from '../services/recettesService.js';

const router = Router();

// DELETE /api/medias/:id → 204
router.route('/:id')
  .delete(authentifier, async (req, res) => {
    await supprimerMedia(idUrl(req.params.id, 'Média introuvable.'), req.utilisateur.id);
    res.status(204).end();
  })
  .all(methodeNonPermise('DELETE'));

export default router;