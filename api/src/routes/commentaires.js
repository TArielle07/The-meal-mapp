// PARTIE B — Routes d'un commentaire : /api/commentaires (auteur seulement)
import { Router } from 'express';
import { authentifier } from '../middleware/authentifier.js';
import { idUrl } from '../utils/validation.js';
import { methodeNonPermise } from '../utils/methodeNonPermise.js';
import { modifierCommentaire, supprimerCommentaire } from '../services/recettesService.js';

const router = Router();
router.use(authentifier); // toutes les routes de ce fichier sont protégées
const idCommentaire = (req) => idUrl(req.params.id, 'Commentaire introuvable.');

router.route('/:id')
  // PUT /api/commentaires/:id { texte } → 200
  .put(async (req, res) => {
    res.json(await modifierCommentaire(idCommentaire(req), req.utilisateur.id, req.body));
  })
  // DELETE /api/commentaires/:id → 204
  .delete(async (req, res) => {
    await supprimerCommentaire(idCommentaire(req), req.utilisateur.id);
    res.status(204).end();
  })
  .all(methodeNonPermise('PUT, DELETE'));

export default router;