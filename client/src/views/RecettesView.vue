<script setup>
// PARTIE B — Les recettes (publiques pour un visiteur), filtrées par plat et par recherche.
// Le filtre est dans l'adresse (?plat=1&q=poulet) : on peut partager le lien.
import { ref, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getRecettes, getPlats, lireErreur } from '../api.js';
import { session } from '../session.js';
import CarteRecette from '../components/CarteRecette.vue';
import MessageErreur from '../components/MessageErreur.vue';
import { t } from '../i18n/index.js';

const route = useRoute();
const router = useRouter();
const recettes = ref([]);
const plats = ref([]);
const recherche = ref(route.query.q ?? '');
const erreur = ref(null);
const chargement = ref(true);

async function charger() {
  erreur.value = null;
  chargement.value = true;
  const filtres = {};
  if (route.query.plat) filtres.plat = route.query.plat;
  if (route.query.q) filtres.q = route.query.q;
  try {
    recettes.value = await getRecettes(filtres);
  } catch (e) {
    erreur.value = lireErreur(e);
  } finally {
    chargement.value = false;
  }
}

onMounted(async () => {
  plats.value = await getPlats().catch(() => []); // la liste des plats est facultative
  charger();
});

// Quand l'adresse change (?plat=…, ?q=…, bouton Précédent), on recharge
watch(() => route.query, () => {
  if (route.name !== 'recettes') return;     // on quitte la page : rien à faire
  recherche.value = route.query.q ?? '';
  charger();
});

function filtrerPlat(event) {
  router.push({ query: { ...route.query, plat: event.target.value || undefined } });
}
function chercher() {
  router.push({ query: { ...route.query, q: recherche.value.trim() || undefined } });
}
</script>

<template>
  <section class="page">
    <div class="titre">
      <h1>{{ t('recettes.titre') }}</h1>
      <RouterLink v-if="session.utilisateur" :to="{ path: '/recettes/nouvelle', query: { plat: route.query.plat } }" class="btn">
        {{ t('recettes.ajouter') }}
      </RouterLink>
    </div>
    <p v-if="!session.utilisateur" class="sous-titre">
      <RouterLink to="/connexion">{{ t('recettes.connectez') }}</RouterLink> {{ t('recettes.pourInteragir') }}
    </p>

    <div class="filtres carte">
      <div>
        <label for="plat">{{ t('recettes.plat') }}</label>
        <select id="plat" :value="route.query.plat ?? ''" @change="filtrerPlat">
          <option value="">{{ t('recettes.tousPlats') }}</option>
          <option value="libre">{{ t('recettes.libres') }}</option>
          <option v-for="p in plats" :key="p.id" :value="String(p.id)">{{ p.nom }}</option>
        </select>
      </div>
      <form @submit.prevent="chercher">
        <label for="q">{{ t('recettes.rechercher') }}</label>
        <input id="q" v-model="recherche" type="search" :placeholder="t('recettes.exemple')">
      </form>
    </div>

    <MessageErreur :erreur="erreur" />
    <p v-if="!chargement && recettes.length === 0 && !erreur" class="vide">{{ t('recettes.vide') }}</p>
    <div class="grille">
      <CarteRecette v-for="r in recettes" :key="r.id" :recette="r" />
    </div>
  </section>
</template>

<style scoped>
.titre { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
.filtres { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin: 12px 0 20px; }
</style>