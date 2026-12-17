<script setup>
// Un plat, sélectionnable. RÉUTILISÉ : page d'accueil et page « Planifier ».
import { t } from '../i18n/index.js';

defineProps({
  plat: { type: Object, required: true },
  choisi: { type: Boolean, default: false },
  selectionnable: { type: Boolean, default: false }
});
defineEmits(['basculer']);
</script>

<template>
  <article class="carte plat" :class="{ choisi }">
    <div class="vignette">{{ plat.nom.charAt(0) }}</div>
    <span class="etiquette">{{ plat.categorie }}</span>
    <h3>{{ plat.nom }}</h3>
    <p>{{ plat.description }}</p>
    <div class="actions">
      <RouterLink :to="{ name: 'recettes', query: { plat: plat.id } }">
        {{ t('plat.recettes', { n: plat.nb_recettes }) }}
      </RouterLink>
      <button v-if="selectionnable" type="button" class="btn petit" :class="{ secondaire: !choisi }"
        @click="$emit('basculer', plat.id)">
        {{ choisi ? t('plat.choisi') : t('plat.choisir') }}
      </button>
    </div>
  </article>
</template>

<style scoped>
.plat { display: flex; flex-direction: column; gap: 6px; }
.plat p { color: var(--gris); margin: 0; flex: 1; }
.plat.choisi { border-color: var(--vert); box-shadow: 0 0 0 2px var(--vert-clair); }
.vignette { height: 110px; border-radius: var(--rayon); display: grid; place-items: center; background: var(--prune-2);
  font: italic 500 58px var(--serif); color: var(--creme); }
.actions { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 6px; }
</style>