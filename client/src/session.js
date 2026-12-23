// L'utilisateur connecté, partagé par TOUTE l'application.
// reactive() : quand session.utilisateur change, l'en-tête et les pages se mettent à jour.
// Le jeton est gardé dans localStorage pour rester connecté après un rafraîchissement.
import { reactive } from 'vue';

const CLE = 'mealmapp-session';

function lire() {
    try {
        return JSON.parse(localStorage.getItem(CLE)) ?? { jeton: null, utilisateur: null };
    } catch {
        return { jeton: null, utilisateur: null };
    }
}

export const session = reactive(lire());

export function ouvrirSession({ jeton, utilisateur }) {
    session.jeton = jeton;
    session.utilisateur = utilisateur;
    localStorage.setItem(CLE, JSON.stringify({ jeton, utilisateur }));
}

export function fermerSession() {
    session.jeton = null;
    session.utilisateur = null;
    localStorage.removeItem(CLE);
}

export const estConnecte = () => session.jeton !== null;