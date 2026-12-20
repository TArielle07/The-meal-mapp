// Règles d'affaires des comptes : inscription, connexion, jeton JWT
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import ErreurHttp from '../utils/ErreurHttp.js';
import { exigerObjet, texte, lancerSiErreurs } from '../utils/validation.js';

const COURRIEL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Crée un jeton signé avec JWT_SECRET : l'id dans « sub », le nom pour l'affichage
function creerJeton(utilisateur) {
  return jwt.sign(
    { nom: utilisateur.nom },
    process.env.JWT_SECRET,
    { subject: String(utilisateur.id), expiresIn: process.env.JWT_DUREE || '8h' }
  );
}

export async function inscrire(corps) {
  exigerObjet(corps);
  const erreurs = {};
  const nom = texte(erreurs, 'nom', corps.nom, { min: 2, max: 80 });
  const courriel = texte(erreurs, 'courriel', corps.courriel, { max: 190 });
  const motDePasse = typeof corps.motDePasse === 'string' ? corps.motDePasse : '';
  if (courriel && !COURRIEL.test(courriel)) erreurs.courriel = 'Courriel invalide.';
  if (motDePasse.length < 8) erreurs.motDePasse = 'Au moins 8 caractères.';
  lancerSiErreurs(erreurs);

  const courrielMin = courriel.toLowerCase();
  const [existants] = await pool.execute('SELECT id FROM utilisateurs WHERE courriel = ?', [courrielMin]);
  if (existants.length > 0) {
    // 409 : la donnée est valide, mais l'état actuel (courriel déjà pris) l'empêche
    throw new ErreurHttp(409, 'Ce courriel est déjà utilisé.');
  }

  // bcrypt : on ne stocke JAMAIS le mot de passe, seulement son empreinte
  const hache = await bcrypt.hash(motDePasse, 10);
  const [resultat] = await pool.execute(
    'INSERT INTO utilisateurs (nom, courriel, mot_de_passe_hache) VALUES (?, ?, ?)',
    [nom, courrielMin, hache]
  );
  const utilisateur = { id: resultat.insertId, nom, courriel: courrielMin };
  return { jeton: creerJeton(utilisateur), utilisateur };
}

export async function connecter(corps) {
  exigerObjet(corps);
  const erreurs = {};
  const courriel = texte(erreurs, 'courriel', corps.courriel, { max: 190 });
  const motDePasse = texte(erreurs, 'motDePasse', corps.motDePasse, { max: 200 });
  lancerSiErreurs(erreurs);

  const [lignes] = await pool.execute(
    'SELECT id, nom, courriel, mot_de_passe_hache FROM utilisateurs WHERE courriel = ?',
    [courriel.toLowerCase()]
  );
  const u = lignes[0];
  // Même message si le courriel n'existe pas ou si le mot de passe est faux
  if (!u || !(await bcrypt.compare(motDePasse, u.mot_de_passe_hache))) {
    throw new ErreurHttp(401, 'Courriel ou mot de passe incorrect.');
  }
  const utilisateur = { id: u.id, nom: u.nom, courriel: u.courriel };
  return { jeton: creerJeton(utilisateur), utilisateur };
}

export async function moi(utilisateurId) {
  const [lignes] = await pool.execute('SELECT id, nom, courriel FROM utilisateurs WHERE id = ?', [utilisateurId]);
  if (lignes.length === 0) throw new ErreurHttp(401, 'Compte introuvable. Reconnectez-vous.');
  return lignes[0];
}