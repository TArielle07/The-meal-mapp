<script setup>
//PARTIE A - Toutes mes listes (brouillons et finales)
import { ref, onMounted } from 'vue';
import { getListes, supprimerListe, lireErreur } from '../api.js';
import { enDollars, enDate } from '../utils/format.js';
import MessageErreur from '../components/MessageErreur.vue';
import { t } from '../i18n/index.js';

const listes = ref([]);
const erreur = ref(null);

async function charger(){
    try {
        listes.value = await getListes();
    } catch (e) {
        erreur.value = lireErreur(e);
    }
}
onMounted(charger);

async function supprimer(l){
    if (!confirm(t('listes.confirmer', { date: enDate(l.semaine_debut) }))) return;
    try {
        await supprimerListe(l.id);
        await charger();
    } catch (e) {
        erreur.value = lireErreur(e);
    }
}
</script>

<template>
  <section class="page">
    <div class="titre">
      <h1>{{ t('listes.titre') }}</h1>
      <RouterLink to="/planifier" class="btn">
        {{ t('listes.nouvelle') }}
      </RouterLink>
    </div>

    <MessageErreur :erreur="erreur" />

    <p v-if="listes.length === 0" class="vide">
      {{ t('listes.vide') }}
    </p>

    <table v-else>
      <thead>
        <tr>
          <th>{{ t('listes.col.semaine') }}</th>
          <th>{{ t('listes.col.plats') }}</th>
          <th class="nombre">{{ t('listes.col.total') }}</th>
          <th class="nombre">{{ t('listes.col.budget') }}</th>
          <th>{{ t('listes.col.statut') }}</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="l in listes" :key="l.id">
          <td>
            <RouterLink :to="{ name: 'liste', params: { id: l.id } }">
              {{ enDate(l.semaine_debut) }}
            </RouterLink>
          </td>
          <td>{{ l.nb_plats }}</td>
          <td class="nombre">{{ enDollars(l.total) }}</td>
          <td class="nombre">{{ enDollars(l.budget) }}</td>
          <td>
            <span class="etiquette" :class="{ privee: l.statut === 'finale' }">
              {{ l.statut === 'finale' ? t('liste.finalisee') : t('liste.brouillon') }}
            </span>
          </td>
          <td>
            <button class="btn petit danger" @click="supprimer(l)">
              {{ t('listes.supprimer') }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
    .titre { display: flex; 
        flex-wrap: wrap; 
        justify-content: space-between; 
        align-items: center; 
        gap: 12px;
    }
</style>