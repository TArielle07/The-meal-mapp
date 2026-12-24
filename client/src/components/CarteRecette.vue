<script setup>
// PARTIE B — Une recette en résumé.
// RÉUTILISÉ : liste des recettes, profil (mes recettes, favoris).
import { t } from '../i18n/index.js';

defineProps({ recette: { type: Object, required: true } });
</script>

<template>
  <RouterLink :to="`/recettes/${recette.id}`" class="carte recette">
    <img v-if="recette.image" :src="`/uploads/${recette.image}`" :alt="recette.titre">
    <!-- Une recette libre n'a pas de plat : la lettre vient alors du titre -->
    <div v-else class="vignette">{{ (recette.plat_nom ?? recette.titre).charAt(0) }}</div>
    <div class="infos">
      <!-- Étiquette : Privée, Version de <auteur> (copie d'une autre recette), Par <auteur> (recette originale), ou Officielle -->
      <span class="etiquette" :class="{ privee: recette.visibilite === 'privee' }">
        {{ recette.visibilite === 'privee' ? t('recette.privee')
          : recette.parent_id ? t('recette.versionDe', { auteur: recette.auteur_nom })
          : recette.auteur_nom ? t('recette.par', { auteur: recette.auteur_nom })
          : t('recette.officielle') }}
      </span>
      <h3>{{ recette.titre }}</h3>
      <p>{{ recette.description }}</p>
      <small>
        {{ t('recette.infos', { temps: recette.temps_minutes, portions: recette.portions }) }} · ♥ {{ recette.nb_likes }}
      </small>
    </div>
  </RouterLink>
</template>

<style scoped>
.recette { display: flex; flex-direction: column; gap: 10px; color: inherit; text-decoration: none; padding: 0; overflow: hidden; }
.recette:hover { border-color: var(--vert); }
/* L'image et la vignette ont la même hauteur : toutes les cartes sont alignées */
img { width: 100%; height: 170px; object-fit: cover; display: block; }
.vignette { height: 170px; display: grid; place-items: center; background: var(--vert);
  font: italic 500 70px var(--serif); color: var(--creme); }
.infos { padding: 0 16px 16px; display: grid; gap: 4px; }
.infos p { margin: 0; color: var(--gris); }
small { color: var(--gris); }
</style>