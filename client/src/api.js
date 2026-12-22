// TOUS les appels à l'API sont ici
import axios from 'axios';
import { session, fermerSession } from './session.js';
import router from './router/index.js';
import { langue, t } from './i18n/index.js';

const api = axios.create({ baseURL: '/api', timeout: 10000 });

// Avant chaque requête : on ajoute le jeton s'il y en a un
api.interceptors.request.use((config) => {
    if (session.jeton) config.headers.Authorization = `Bearer ${session.jeton}`;
    return config;
});

// Après chaque réponse en erreur : 401 = session expirée → on déconnecte et on va à la connexion
api.interceptors.response.use(
    (reponse) => reponse,
    (erreur) => {
        if (erreur.response?.status === 401 && session.jeton) {
            fermerSession();
            router.push({ name: 'connexion', query: { retour: router.currentRoute.value.fullPath, expiree: '1' } });
        }
        return Promise.reject(erreur);
    }
);



export function lireErreur(erreur){
    if (!erreur.response) return { statut: 0, message: t('erreur.reseau'), champs: {} };
    const statut = erreur.response.status;
    const donnees = erreur.response.data ?? {};
    if (langue.code === 'fr') {
        return { statut, message: donnees.erreur ?? t('erreur.reseau'), champs: donnees.erreurs ?? {} };
    }
    const champs = Object.fromEntries(Object.keys(donnees.erreurs ?? {}).map((champ) => [champ, t('erreur.champ')]));
    const budget = statut === 409 && donnees.erreur?.startsWith('Budget');
    const cle = budget ? 'erreur.409.budget' : `erreur.${statut}`;
    return { statut, message: t(cle) === cle ? t('erreur.500') : t(cle), champs };
}

const donnees = (promesse) => promesse.then((r) => r.data);

//Comptes
export const inscrire = (infos) => donnees(api.post('/auth/inscription', infos));
export const connecter = (infos) => donnees(api.post('/auth/connexion', infos));

//PARTIE A : plats, ingrédients, listes, dépenses
export const getPlats = () => donnees(api.get('/plats'));
export const getPlat = (id) => donnees(api.get(`/plats/${id}`));
export const chercherIngredients = (q) => donnees(api.get('/ingredients', { params: { q } }));
export const getListes = () => donnees(api.get('/listes'));
export const getListe = (id) => donnees(api.get(`/listes/${id}`));
export const creerListe = (plan) => donnees(api.post('/listes', plan));
export const modifierListe = (id, { budget, statut }) => donnees(api.put(`/listes/${id}`, { budget, statut }));
export const supprimerListe = (id) => donnees(api.delete(`/listes/${id}`));
export const ajouterArticle = (id, ingredient_id, quantite) =>
    donnees(api.post(`/listes/${id}/articles`, { ingredient_id, quantite }));
export const modifierArticle = (id, articleId, { quantite, deja_maison }) =>
    donnees(api.put(`/listes/${id}/articles/${articleId}`, { quantite, deja_maison }));
export const retirerArticle = (id, articleId) => donnees(api.delete(`/listes/${id}/articles/${articleId}`));
export const getDepenses = () => donnees(api.get('/depenses'));


//PARTIE B : recettes et communauté
export const getRecettes = (filtres = {}) => donnees(api.get('/recettes', { params: filtres }));
export const getRecette = (id) => donnees(api.get(`/recettes/${id}`));
export const creerRecette = (recette) => donnees(api.post('/recettes', recette));
export const creerVersion = (parentId) => donnees(api.post('/recettes', { parent_id: parentId }));
export const modifierRecette = (id, recette) => donnees(api.put(`/recettes/${id}`, recette));
export const supprimerRecette = (id) => donnees(api.delete(`/recettes/${id}`));
export const aimer = (id, oui) => donnees(oui ? api.put(`/recettes/${id}/like`) : api.delete(`/recettes/${id}/like`));
export const enregistrer = (id, oui) => donnees(oui ? api.put(`/recettes/${id}/favori`) : api.delete(`/recettes/${id}/favori`));
export const getCommentaires = (id) => donnees(api.get(`/recettes/${id}/commentaires`));
export const commenter = (id, texte) => donnees(api.post(`/recettes/${id}/commentaires`, { texte }));
export const modifierCommentaire = (id, texte) => donnees(api.put(`/commentaires/${id}`, { texte }));
export const supprimerCommentaire = (id) => donnees(api.delete(`/commentaires/${id}`));
export function televerserMedia(recetteId, fichier) {
    const formulaire = new FormData(); 
    formulaire.append('fichier', fichier);
    return donnees(api.post(`/recettes/${recetteId}/medias`, formulaire, { timeout: 60000 }));
}
export const supprimerMedia = (id) => donnees(api.delete(`/medias/${id}`));
export const getMesRecettes = () => donnees(api.get('/moi/recettes'));
export const getMesFavoris = () => donnees(api.get('/moi/favoris'));
