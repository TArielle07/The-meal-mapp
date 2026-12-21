import 'dotenv/config';
import app from './app.js';

const PORT = process.env.PORT || 2000;

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET manquant : copiez .env.example en .env et remplissez-le.');
    process.exit(1);
}
app.listen(PORT, () => {
    console.log(`API The Meal Mapp : http://localhost:${PORT}/api`);
});