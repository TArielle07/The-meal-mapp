// on vérifie le jeton JWT envoyé dans l'en-tête Authorization: Bearer <jeton>
import jwt from 'jsonwebtoken';
import ErreurHttp from '../utils/ErreurHttp.js';

// Lit l'en-tête « Authorization: Bearer <jeton> » et renvoie le jeton (ou null)
function lireJeton(req) {
  const entete = req.get('Authorization') ?? '';
  const [type, jeton] = entete.split(' ');
  return type === 'Bearer' && jeton ? jeton : null;
}

// Route PROTÉGÉE : sans jeton valide → 401
export function authentifier(req, res, next) {
  const jeton = lireJeton(req);
  if (!jeton) {
    res.set('WWW-Authenticate', 'Bearer');
    throw new ErreurHttp(401, 'Vous devez être connecté.');
  }

  let contenu;
  try {
    // ici  jwt.verify vérifie la signature (avec JWT_SECRET) ET la date d'expiration
    contenu = jwt.verify(jeton, process.env.JWT_SECRET);
  } catch {
    res.set('WWW-Authenticate', 'Bearer');
    throw new ErreurHttp(401, 'Session invalide ou expirée. Reconnectez-vous.');
  }

  // sub = « subject » : l'id de l'utilisateur, mis dans le jeton à la connexion
  req.utilisateur = { id: Number(contenu.sub), nom: contenu.nom };
  next();
}

// Route PUBLIQUE qui veut savoir QUI regarde, si quelqu'un est connecté
// (ex. afficher « j'aime déjà cette recette »). Pas d'erreur sans jeton.
export function authentifierOptionnel(req, res, next) {
  const jeton = lireJeton(req);
  req.utilisateur = null;
  if (jeton) {
    try {
      const contenu = jwt.verify(jeton, process.env.JWT_SECRET);
      req.utilisateur = { id: Number(contenu.sub), nom: contenu.nom };
    } catch {
      // jeton expiré ou invalide = on fait comme si la personne n'était pas connectée
    }
  }
  next();
}