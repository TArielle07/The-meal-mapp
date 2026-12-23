// Point d'entrée du client : crée l'app Vue, branche le routeur, monte dans #app
import { createApp } from 'vue';
import App from './App.vue';
import router from './router/index.js';

// Polices hébergées avec le site (npm @fontsource) : pas besoin de Google Fonts
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/parisienne/400.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import './assets/style.css';

createApp(App).use(router).mount('#app');