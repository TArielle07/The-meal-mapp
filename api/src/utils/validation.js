//Ceci est l'outil de validation, chaque fonction ajoute un message dans erreurs
//A la fin lancerSiErreurs(erreurs) va lancer un 422 avec toutes les erreurs par champ

import ErreurHttp from './ErreurHttp.js';

//Le body doit etre un objet JSON
export function exigerObjet(corps) {
    if(typeof corps !== 'object' || corps === null || Array.isArray(corps)){
        throw new ErreurHttp(400, 'Le corps de la requête doit être un objet JSON');
    }
    return corps;
}

export function texte(erreurs, champ, valeur, { min = 1, max = 255, requis = true } = {} ){
    if(valeur === undefined || valeur === null || valeur === ''){
        if(requis) erreurs[champ] = 'Ce champ est obligatoire';
        return null;
    }
    if(typeof valeur !== 'string'){
        erreurs[champ] = 'Doit etre du texte';
    }
    const v = valeur.trim();
    if(v.length < min) erreurs[champ] = `Au moins ${min} caractère(s)`;
    else if(v.length > max) erreurs[champ] = `Au plus ${max} caractères`;
    return v;
}

export function entier(erreurs, champ, valeur, { min = 1, max = 1000000 } = {}){
    const n = Number(valeur);
    if(valeur === undefined || valeur === null || valeur === '' || !Number.isInteger(n)){
        erreurs[champ] = 'Doit être un nombre entier';
            return null;
    }
    if(n < min || n > max) erreurs[champ] = `Doit être entre ${min} et ${max}`;
    return n;
}

export function nombre(erreurs, champ, valeur, { min = 0, max = 1000000 } = {}){
    const n = Number(valeur);
    if(valeur === undefined || valeur === null || valeur === '' || !Number.isFinite(n)){
        erreurs[champ] = 'Doit être un nombre';
        return null;
    }
    if(n < min || n > max) erreurs[champ] = `Doit être entre ${min} et ${max}`;
    return n;
}

export function booleen(erreurs, champ, valeur){
    if(typeof valeur !== 'boolean') {
        erreurs[champ] = 'Doit être true ou false';
        return null;
    }
    return valeur;
}

export function date(erreurs, champ, valeur){
    if(typeof valeur !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valeur)){
        erreurs[champ] = 'Date au format AAAA-MM-JJ';
        return null;
    }
    const [a, m, j] = valeur.split('-').map(Number);
    const d = new Date(Date.UTC(a, m - 1, j));
    if(d.getUTCFullYear() !== a || d.getUTCMonth() !== m - 1 || d.getUTCDate() !== j){
        erreurs[champ] = "Cette date n'existe pas";
        return null;
    }
    return valeur;
}

export function choix(erreurs, champ, valeur, valeursPermises){
    if(!valeursPermises.includes(valeur)){
        erreurs[champ] = `Valeurs permises : ${valeursPermises.join(', ')}`;
        return null;
    }
    return valeur;
}

export function idUrl(valeur, message = 'Ressource introuvable'){
    const n = Number(valeur);
    if(!Number.isInteger(n) || n < 1) throw new ErreurHttp(404, message);
    return n;
}

export function lancerSiErreurs(erreurs){
    if(Object.keys(erreurs).length > 0){
        throw new ErreurHttp(422, 'Certaines données sont invalides', erreurs);
    }
}