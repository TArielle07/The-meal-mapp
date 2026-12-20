<script setup>
// En-tête : logo au centre ; à gauche la navigation et la langue ; à droite le compte.
// Il S'ADAPTE à l'utilisateur connecté (exigence du prof).
import { useRouter } from 'vue-router';
import { session, fermerSession } from '../session.js';
import { t, langue, changerLangue } from '../i18n/index.js';

const router = useRouter();

function deconnexion() {
  fermerSession();
  router.push({ name: 'accueil' });
}
</script>

<template>
  <header class="entete">
    <nav class="gauche" :aria-label="t('nav.principale')">
      <RouterLink to="/recettes">{{ t('nav.recettes') }}</RouterLink>
      <template v-if="session.utilisateur">
        <RouterLink to="/planifier">{{ t('nav.planifier') }}</RouterLink>
        <RouterLink to="/listes">{{ t('nav.listes') }}</RouterLink>
        <RouterLink to="/depenses">{{ t('nav.depenses') }}</RouterLink>
      </template>
      <div class="langue" role="group" :aria-label="t('nav.langue')">
        <button :class="{ actif: langue.code === 'fr' }" :aria-pressed="langue.code === 'fr'" lang="fr" @click="changerLangue('fr')">FR</button>
        <span>|</span>
        <button :class="{ actif: langue.code === 'en' }" :aria-pressed="langue.code === 'en'" lang="en" @click="changerLangue('en')">EN</button>
      </div>
    </nav>

    <RouterLink to="/" class="marque" :aria-label="t('nav.accueil')">
      <img src="/logo-entete.png" alt="The Meal Mapp" class="logo">
    </RouterLink>

    <nav class="droite" :aria-label="t('nav.compte')">
      <template v-if="session.utilisateur">
        <RouterLink to="/profil">{{ session.utilisateur.nom }}</RouterLink>
        <button class="lien" @click="deconnexion">{{ t('nav.deconnexion') }}</button>
      </template>
      <template v-else>
        <RouterLink to="/connexion">{{ t('nav.connexion') }}</RouterLink>
        <RouterLink to="/inscription" class="btn petit">{{ t('nav.inscription') }}</RouterLink>
      </template>
    </nav>
  </header>
</template>

<style scoped>
/* 3 colonnes : gauche | logo | droite. Les côtés ont la même largeur : le logo reste parfaitement centré */
.entete { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 24px;
  padding: 14px 32px; background: var(--prune); border-bottom: 1px solid var(--or); position: sticky; top: 0; z-index: 10; }
.marque { display: block; line-height: 0; justify-self: center; }
.logo { height: 140px; width: auto; } /* le logo complet : carte + nom en cursive */
nav { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 26px; }
.droite { justify-content: flex-end; }
nav a:not(.btn), .lien, .langue button { color: var(--creme); text-decoration: none; background: none; border: 0; padding: 0; cursor: pointer;
  font: 500 12px var(--sans); letter-spacing: .16em; text-transform: uppercase; }
nav a.router-link-active:not(.btn) { color: var(--or); }
.lien { opacity: .75; }
.langue { display: flex; align-items: center; gap: 8px; color: var(--or); font-size: 12px; }
.langue button { opacity: .55; }
.langue button.actif { opacity: 1; color: var(--or); }
nav .btn { background: var(--creme); color: var(--prune); border-color: var(--creme); }

/* Mobile : le logo en haut, les deux menus en dessous */
@media (max-width: 860px) {
  .entete { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); padding: 12px 16px; }
  .logo { height: 104px; }
  .marque { grid-column: 1 / -1; grid-row: 1; }
  .gauche { gap: 8px 16px; }
}
</style>