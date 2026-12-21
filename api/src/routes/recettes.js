// PARTIE B — Routes des recettes : /api/recettes
import { Router } from 'express';
import { authentifier, authentifierOptionnel } from '../middleware/authentifier.js';
import { idUrl } from '../utils/validation.js';
import * as recettes from '../services/recettesService.js';

const router = Router();
const idRecette = (req) => idUrl(req.params.id, 'Recette introuvable.');

// ---------- Lecture (publique : un visiteur peut voir les recettes publiques) ----------

// GET /api/recettes?plat=1&q=poulet
router.get('/', authentifierOptionnel, async (req, res) => {
  res.json(await recettes.listerRecettes(req.query, req.utilisateur?.id ?? null));
});

// GET /api/recettes/:id
router.get('/:id', authentifierOptionnel, async (req, res) => {
  res.json(await recettes.obtenirRecette(idRecette(req), req.utilisateur?.id ?? null));
});

// ---------- Écriture (protégée) ----------

// POST /api/recettes → nouvelle recette, ou nouvelle version avec { parent_id }
router.post('/', authentifier, async (req, res) => {
  res.status(201).json(await recettes.creerRecette(req.utilisateur.id, req.body));
});

// PUT /api/recettes/:id (auteur seulement → 403)
router.put('/:id', authentifier, async (req, res) => {
  res.json(await recettes.modifierRecette(idRecette(req), req.utilisateur.id, req.body));
});

// DELETE /api/recettes/:id (auteur seulement → 403)
router.delete('/:id', authentifier, async (req, res) => {
  await recettes.supprimerRecette(idRecette(req), req.utilisateur.id);
  res.status(204).end();
});

export default router;