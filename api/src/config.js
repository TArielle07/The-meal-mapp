//Réglages partagés par toute l'api
import { fileURLToPath } from 'node:url';

//Dossier api/uploads qui est calculé à partir de CE fichier
export const DOSSIER_UPLOADS = fileURLToPath(new URL('../uploads', import.meta.url));