<script setup>
// Inscription : les erreurs de validation de l'API (422) s'affichent sous chaque champ
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { inscrire, lireErreur } from '../api.js';
import { ouvrirSession } from '../session.js';
import { t } from '../i18n/index.js';
import MessageErreur from '../components/MessageErreur.vue';

const router = useRouter();
const form = ref({ nom: '', courriel: '', motDePasse: '' });
const erreur = ref(null);
const envoi = ref(false);

async function soumettre() {
  erreur.value = null;
  envoi.value = true;
  try {
    ouvrirSession(await inscrire(form.value)); // connecté tout de suite après l'inscription
    router.push('/planifier');
  } catch (e) {
    erreur.value = lireErreur(e);
  } finally {
    envoi.value = false;
  }
}
</script>

<template>
  <section class="page etroite">
    <h1>{{ t('inscription.titre') }}</h1>
    <MessageErreur :erreur="erreur" />
    <form class="carte" @submit.prevent="soumettre" novalidate>
      <div class="champ">
        <label for="nom">{{ t('champ.nom') }}</label>
        <input id="nom" v-model.trim="form.nom" autocomplete="name">
        <p v-if="erreur?.champs.nom" class="erreur-champ">{{ erreur.champs.nom }}</p>
      </div>
      <div class="champ">
        <label for="courriel">{{ t('champ.courriel') }}</label>
        <input id="courriel" v-model.trim="form.courriel" type="email" autocomplete="email">
        <p v-if="erreur?.champs.courriel" class="erreur-champ">{{ erreur.champs.courriel }}</p>
      </div>
      <div class="champ">
        <label for="mdp">{{ t('champ.motDePasseNouveau') }}</label>
        <input id="mdp" v-model="form.motDePasse" type="password" autocomplete="new-password">
        <p v-if="erreur?.champs.motDePasse" class="erreur-champ">{{ erreur.champs.motDePasse }}</p>
      </div>
      <button class="btn" :disabled="envoi">{{ t('inscription.bouton') }}</button>
    </form>
  </section>
</template>

<style scoped>
.etroite { max-width: 460px; }
</style>