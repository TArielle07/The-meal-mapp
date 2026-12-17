<script setup>
// Connexion : après la connexion, on retourne à la page demandée (?retour=) ou à « Planifier »
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { connecter, lireErreur } from '../api.js';
import { ouvrirSession } from '../session.js';
import { t } from '../i18n/index.js';
import MessageErreur from '../components/MessageErreur.vue';

const route = useRoute();
const router = useRouter();
const courriel = ref('');
const motDePasse = ref('');
const erreur = ref(null);
const envoi = ref(false);

async function soumettre() {
  erreur.value = null;
  envoi.value = true;
  try {
    ouvrirSession(await connecter({ courriel: courriel.value, motDePasse: motDePasse.value }));
    // Retour à la page demandée avant la connexion, sinon « Planifier »
    router.push(route.query.retour || '/planifier');
  } catch (e) {
    erreur.value = lireErreur(e);
  } finally {
    envoi.value = false;
  }
}
</script>

<template>
  <section class="page etroite">
    <h1>{{ t('connexion.titre') }}</h1>
    <p v-if="route.query.expiree" class="sous-titre">{{ t('connexion.expiree') }}</p>
    <MessageErreur :erreur="erreur" />
    <form class="carte" @submit.prevent="soumettre" novalidate>
      <div class="champ">
        <label for="courriel">{{ t('champ.courriel') }}</label>
        <input id="courriel" v-model.trim="courriel" type="email" autocomplete="email">
        <p v-if="erreur?.champs.courriel" class="erreur-champ">{{ erreur.champs.courriel }}</p>
      </div>
      <div class="champ">
        <label for="mdp">{{ t('champ.motDePasse') }}</label>
        <input id="mdp" v-model="motDePasse" type="password" autocomplete="current-password">
        <p v-if="erreur?.champs.motDePasse" class="erreur-champ">{{ erreur.champs.motDePasse }}</p>
      </div>
      <button class="btn" :disabled="envoi">{{ t('connexion.bouton') }}</button>
      <p>{{ t('connexion.pasDeCompte') }} <RouterLink to="/inscription">{{ t('nav.inscription') }}</RouterLink></p>
    </form>
  </section>
</template>

<style scoped>
.etroite { max-width: 460px; }
</style>