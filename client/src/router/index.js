// Le routeur : chaque écran a son adresse. Exigence du prof : une page « introuvable ».
import { createRouter, createWebHistory } from 'vue-router';
import { estConnecte } from '../session.js';

const routes = [
    // ---------- Commun ----------
    { path: '/', name: 'accueil', component: () => import('../views/AccueilView.vue') },
    { path: '/connexion', name: 'connexion', component: () => import('../views/ConnexionView.vue') },
    { path: '/inscription', name: 'inscription', component: () => import('../views/InscriptionView.vue') },

    // ---------- PARTIE A : plats, listes, dépenses (connexion requise) ----------
    // { path: '/planifier', name: 'planifier', component: () => import('../views/PlanView.vue'), meta: { connexion: true } },
    // { path: '/listes', name: 'listes', component: () => import('../views/MesListesView.vue'), meta: { connexion: true } },
    // { path: '/listes/:id(\\d+)', name: 'liste', component: () => import('../views/ListeView.vue'), props: true, meta: { conn
    //exion: true } },
    // { path: '/depenses', name: 'depenses', component: () => import('../views/DepensesView.vue'), meta: { connexion: true } },

    // ---------- PARTIE B : recettes (lecture publique, écriture connectée) ----------
    // TEMPORAIRE : la page des recettes n'existe pas encore. Les écrans de la partie A font des liens vers « recettes » :
    // sans cette ligne, Vue Router plante (« No match for name: recettes »). Gaëlle la remplacera par la vraie ligne.
    { path: '/recettes', name: 'recettes', component: () => import('../views/IntrouvableView.vue') },
    // { path: '/recettes', name: 'recettes', component: () => import('../views/RecettesView.vue') },
    // { path: '/recettes/nouvelle', name: 'nouvelle-recette', component: () => import('../views/RecetteFormView.vue'), meta: {
    //connexion: true } },
    // { path: '/recettes/:id(\\d+)', name: 'recette', component: () => import('../views/RecetteView.vue'), props: true },
    // { path: '/recettes/:id(\\d+)/modifier', name: 'modifier-recette', component: () => import('../views/RecetteFormView.vue'
    //), props: true, meta: { connexion: true } },
    // { path: '/profil', name: 'profil', component: () => import('../views/ProfilView.vue'), meta: { connexion: true } },
    // ---------- Toute autre adresse ----------
    { path: '/:cheminInconnu(.*)*', name: 'introuvable', component: () => import('../views/IntrouvableView.vue') }
];

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior: () => ({ top: 0 })
});

// Garde: une page marquée meta.connexion exige d'être connecté.
// Sinon, page de connexion, avec l'adresse de retour.
router.beforeEach((to) =>{
    if (to.meta.connexion && !estConnecte()){
        return { name: 'connexion', query: { retour: to.fullPath } };
    }
});

export default router;