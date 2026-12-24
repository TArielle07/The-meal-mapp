import express from 'express';
import cors from 'cors';
import { DOSSIER_UPLOADS } from './config.js';
import { routeIntrouvable, gestionErreurs } from './middleware/erreurs.js';
import routesAuth from './routes/auth.js';
import routesPlats from './routes/plats.js';
import routesIngredients from './routes/ingredients.js';
import routesListes from './routes/listes.js';
import routesDepenses from './routes/depenses.js';
import routesRecettes from './routes/recettes.js';
import routesCommentaires from './routes/commentaires.js';
import routesMedias from './routes/medias.js';
import routesMoi from './routes/moi.js';

const app = express();

app.use(cors());
app.use(express.json());

//Pour les images + videos
app.use('/uploads', express.static(DOSSIER_UPLOADS));

app.use('/api/auth', routesAuth);
app.use('/api/recettes', routesRecettes);
app.use('/api/plats', routesPlats);
app.use('/api/ingredients', routesIngredients); 
app.use('/api/listes', routesListes); 
app.use('/api/depenses', routesDepenses);
app.use('/api/recettes', routesRecettes);
app.use('/api/commentaires', routesCommentaires);
app.use('/api/medias', routesMedias);
app.use('/api/moi', routesMoi);

// À la fin : 404 puis gestion des erreurs
app.use(routeIntrouvable);
app.use(gestionErreurs);


export default app;