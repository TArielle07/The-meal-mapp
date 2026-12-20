// Gestion centrale des erreurs : toutes les réponses d'erreur ont la même forme.
import multer from 'multer';
import ErreurHttp from '../utils/ErreurHttp.js';

export function routeIntrouvable(req, res){
    res.status(404).json({erreur: 'Route introuvable'});
}

export function gestionErreurs(err, req, res, next){
    if(err instanceof ErreurHttp){
        const corps = { erreur: err.message };
        if (err.erreurs) corps.erreurs = err.erreurs;
        return res.status(err.statut).json(corps);
    }

    if(err.type === 'entity.parse.failed'){
        return res.status(400).json({ erreur: 'Le corps de la requête doit être un objet JSON valide' });
    }

    if(err instanceof multer.MulterError){
        const message = err.code === 'LIMIT_FILE_SIZE' ? 'Fichier trop volumineux (20 Mo maximum)' : 'Téléversement invalide';
        return res.status(422).json({ erreur: message, erreurs: { fichier: message } });
    }

    console.error(err);
    res.status(500).json({ erreur: 'Erreur interne du serveur' });
}