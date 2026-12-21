//Une erreur connaît son code HTTP,
//Les services la lance et le middleware d'erreurs la transforme en réponse JSON
export default class ErreurHttp extends Error {
    constructor(statut, message, erreurs = null) {
        super(message);
        this.statut = statut;
        this.erreurs = erreurs; 
    }
}