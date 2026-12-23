// Traduction FR / EN, sans librairie.
// t('cle') renvoie le texte dans la langue choisie. Comme « langue » est RÉACTIVE,
// tous les écrans se re-dessinent automatiquement quand on change de langue.
import { reactive } from 'vue';
import commun from './commun.js';
import partieA from './partieA.js';
import partieB from './partieB.js';
const CLE = 'mealmapp-langue';
const lue = (() => { try { return localStorage.getItem(CLE); } catch { return null; } })();
export const langue = reactive({ code: lue === 'en' ? 'en' : 'fr' });
document.documentElement.lang = langue.code;
// Les 3 dictionnaires fusionnés : un fichier par partie = pas de conflit Git
const textes = {
fr: { ...commun.fr, ...partieA.fr, ...partieB.fr },
en: { ...commun.en, ...partieA.en, ...partieB.en }
};
// t('budget.depasse', { montant: '6,82 $' }) → remplace {montant} dans le texte
export function t(cle, valeurs = {}) {
let texte = textes[langue.code][cle] ?? textes.fr[cle] ?? cle; // si une traduction manque : le français, sinon la clé
for (const [nom, valeur] of Object.entries(valeurs)) texte = texte.replaceAll(`{${nom}}`, valeur);
return texte;
}
export function changerLangue(code) {
langue.code = code;
document.documentElement.lang = code; // <html lang="..."> pour les lecteurs d'écran
try { localStorage.setItem(CLE, code); } catch { /* navigateur sans stockage : tant pis */ }
}
// Pour Intl (dollars, dates) : fr-CA ou en-CA
export const locale = () => (langue.code === 'en' ? 'en-CA' : 'fr-CA');