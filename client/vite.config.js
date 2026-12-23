// Configuration de Vite (le serveur de développement du client Vue)
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [vue()],
    server: {
        port: 5173,
        // Proxy : le navigateur parle seulement à Vite (port 5173),
        // et Vite relaie /api et /uploads vers Express (port 3000). Pas besoin de CORS.
        proxy: {
            '/api': 'http://localhost:3000',
            '/uploads': 'http://localhost:3000'
        }
    }
});