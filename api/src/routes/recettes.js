// PARTIE B — Routes des recettes : /api/recettes
import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { authentifier, authentifierOptionnel } from '../middleware/authentifier.js';
import { idUrl } from '../utils/validation.js';
import { methodeNonPermise } from '../utils/methodeNonPermise.js';
import * as recettes from '../services/recettesService.js';
import ErreurHttp from '../utils/ErreurHttp.js';
import { DOSSIER_UPLOADS } from '../config.js';

const router = Router();
const idRecette = (req) => idUrl(req.params.id, 'Recette introuvable.');

// ---------- Téléversement des médias avec multer ----------
const TYPES_PERMIS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'];
const televerser = multer({
  storage: multer.diskStorage({
    destination: DOSSIER_UPLOADS,
    // Nom unique et sûr : on ne garde jamais le nom choisi par l'utilisateur
    filename: (req, fichier, cb) => {
      const extension = path.extname(fichier.originalname).toLowerCase();
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${extension}`);
    }
  }),
  limits: { fileSize: 20 * 1024 * 1024 },   // 20 Mo
  fileFilter: (req, fichier, cb) => {
    if (TYPES_PERMIS.includes(fichier.mimetype)) cb(null, true);
    else cb(new ErreurHttp(422, 'Certaines données sont invalides.',
      { fichier: 'Formats acceptés : JPG, PNG, WebP, GIF, MP4, WebM.' }));
  }
});

// Vérifie que l'utilisateur est l'auteur AVANT d'écrire le fichier sur le disque
async function exigerAuteur(req, res, next) {
  await recettes.chargerRecetteAuteur(idRecette(req), req.utilisateur.id);
  next();
}

// ---------- /api/recettes ----------
router.route('/')
  // GET /api/recettes?plat=1&q=poulet (public : un visiteur voit les recettes publiques)
  .get(authentifierOptionnel, async (req, res) => {
    res.json(await recettes.listerRecettes(req.query, req.utilisateur?.id ?? null));
  })
  // POST /api/recettes → nouvelle recette, ou nouvelle version avec { parent_id } (protégé)
  .post(authentifier, async (req, res) => {
    const recette = await recettes.creerRecette(req.utilisateur.id, req.body);
    res.status(201).location(`/api/recettes/${recette.id}`).json(recette);
  })
  .all(methodeNonPermise('GET, POST'));

// ---------- /api/recettes/:id ----------
router.route('/:id')
  // GET /api/recettes/:id (public)
  .get(authentifierOptionnel, async (req, res) => {
    res.json(await recettes.obtenirRecette(idRecette(req), req.utilisateur?.id ?? null));
  })
  // PUT /api/recettes/:id (auteur seulement → 403)
  .put(authentifier, async (req, res) => {
    res.json(await recettes.modifierRecette(idRecette(req), req.utilisateur.id, req.body));
  })
  // DELETE /api/recettes/:id (auteur seulement → 403)
  .delete(authentifier, async (req, res) => {
    await recettes.supprimerRecette(idRecette(req), req.utilisateur.id);
    res.status(204).end();
  })
  .all(methodeNonPermise('GET, PUT, DELETE'));

// ---------- Likes et favoris (protégés) : PUT = ajouter, DELETE = retirer ----------
router.route('/:id/like')
  .put(authentifier, async (req, res) => {
    res.json(await recettes.changerLike(idRecette(req), req.utilisateur.id, true));
  })
  .delete(authentifier, async (req, res) => {
    res.json(await recettes.changerLike(idRecette(req), req.utilisateur.id, false));
  })
  .all(methodeNonPermise('PUT, DELETE'));

router.route('/:id/favori')
  .put(authentifier, async (req, res) => {
    res.json(await recettes.changerFavori(idRecette(req), req.utilisateur.id, true));
  })
  .delete(authentifier, async (req, res) => {
    res.json(await recettes.changerFavori(idRecette(req), req.utilisateur.id, false));
  })
  .all(methodeNonPermise('PUT, DELETE'));

// ---------- Commentaires d'une recette ----------
router.route('/:id/commentaires')
  // GET /api/recettes/:id/commentaires (public)
  .get(authentifierOptionnel, async (req, res) => {
    res.json(await recettes.listerCommentaires(idRecette(req), req.utilisateur?.id ?? null));
  })
  // POST /api/recettes/:id/commentaires { texte } → 201 (protégé)
  .post(authentifier, async (req, res) => {
    const commentaire = await recettes.ajouterCommentaire(idRecette(req), req.utilisateur.id, req.body);
    res.status(201).location(`/api/commentaires/${commentaire.id}`).json(commentaire);
  })
  .all(methodeNonPermise('GET, POST'));

// ---------- Médias d'une recette ----------
// POST /api/recettes/:id/medias (formulaire multipart, champ « fichier ») → 201
// Ordre : 401 (authentifier) → 404/403 (exigerAuteur) → 422 (multer) → enregistrement
router.route('/:id/medias')
  .post(authentifier, exigerAuteur, televerser.single('fichier'), async (req, res) => {
    const media = await recettes.ajouterMedia(idRecette(req), req.file);
    res.status(201).json(media);
  })
  .all(methodeNonPermise('POST'));

export default router;