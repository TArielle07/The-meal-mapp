<script setup>
// PARTIE B — Mon profil : mes recettes (publiques et privées) + les recettes enregistrées
import { ref, onMounted } from 'vue';
import { getMesRecettes, getMesFavoris, lireErreur } from '../api.js';
import { session } from '../session.js';
import CarteRecette from '../components/CarteRecette.vue';
import MessageErreur from '../components/MessageErreur.vue';
import { t } from '../i18n/index.js';

const onglet = ref('recettes');        // 'recettes' ou 'favoris'
const mesRecettes = ref([]);
const favoris = ref([]);
const erreur = ref(null);
const chargement = ref(true);

onMounted(async () => {
  try {
    // Les deux requêtes partent EN MÊME TEMPS : on attend qu'elles soient finies toutes les deux
    [mesRecettes.value, favoris.value] = await Promise.all([getMesRecettes(), getMesFavoris()]);
  } catch (e) {
    erreur.value = lireErreur(e);
  } finally {
    chargement.value = false;
  }
});
</script>

<template>
  <section class="page">
    <h1>{{ t('profil.bonjour', { nom: session.utilisateur?.nom }) }}</h1>
    <MessageErreur :erreur="erreur" />

    <div class="onglets" role="tablist">
      <button role="tab" class="btn" :class="{ secondaire: onglet !== 'recettes' }" :aria-selected="onglet === 'recettes'"
        @click="onglet = 'recettes'">{{ t('profil.mesRecettes', { n: mesRecettes.length }) }}</button>
      <button role="tab" class="btn" :class="{ secondaire: onglet !== 'favoris' }" :aria-selected="onglet === 'favoris'"
        @click="onglet = 'favoris'">{{ t('profil.enregistrees', { n: favoris.length }) }}</button>
    </div>

    <template v-if="onglet === 'recettes'">
      <p v-if="!chargement && mesRecettes.length === 0" class="vide">
        {{ t('profil.aucune') }}
        <RouterLink to="/recettes/nouvelle">{{ t('profil.creer') }}</RouterLink>.
      </p>
      <div class="grille"><CarteRecette v-for="r in mesRecettes" :key="r.id" :recette="r" /></div>
    </template>
    <template v-else>
      <p v-if="!chargement && favoris.length === 0" class="vide">{{ t('profil.aucunFavori') }}</p>
      <div class="grille"><CarteRecette v-for="r in favoris" :key="r.id" :recette="r" /></div>
    </template>
  </section>
</template>

<style scoped>
.onglets { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
</style>