import express from 'express';
import cors from 'cors';
import { DOSSIER_UPLOADS } from './config.js';
import { routeIntrouvable, gestionErreurs } from './middleware/erreurs.js';
import routesAuth from './routes/auth.js';

const app = express();

app.use(cors());
app.use(express.json());

//Pour les images + videos
app.use('/uploads', express.static(DOSSIER_UPLOADS));

app.use('/api/auth', routesAuth);

// À la fin : 404 puis gestion des erreurs
app.use(routeIntrouvable);
app.use(gestionErreurs);


export default app;