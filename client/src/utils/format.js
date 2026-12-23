// Petits outils d'affichage partagés. Ils suivent la langue choisie (fr-CA ou en-CA).
import { locale } from '../i18n/index.js';

export const enDollars = (n) =>
new Intl.NumberFormat(locale(), { style: 'currency', currency: 'CAD' }).format(n ?? 0);

// '2026-12-14' → '14 décembre 2026' / 'December 14, 2026' (on ajoute l'heure pour éviter le décalage UTC)
export const enDate = (aaaammjj) =>
    new Date(`${aaaammjj}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' });

// '2026-12' → 'décembre 2026' / 'December 2026'
export const enMois = (aaaamm) =>
    new Date(`${aaaamm}-15T12:00:00`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' });

// Quantité lisible : 0,4 kg / 0.4 kg
export const enQuantite = (q, unite) => `${Number(q).toLocaleString(locale())} ${unite}`;

// Lundi de la semaine prochaine (pour préremplir le plan)
export function lundiProchain() {
    const d = new Date();
    d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}