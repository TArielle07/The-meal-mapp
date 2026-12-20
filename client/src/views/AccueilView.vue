<script setup>
// Page de présentation : ce que fait The Meal Mapp. Visible par tout le monde.
import { ref, onMounted } from 'vue';
import { getPlats, lireErreur } from '../api.js';
import { session } from '../session.js';
import { t } from '../i18n/index.js';
import CartePlat from '../components/CartePlat.vue';
import MessageErreur from '../components/MessageErreur.vue';

const plats = ref([]);
const erreur = ref(null);

onMounted(async () => {
  try {
    plats.value = await getPlats();
  } catch (e) {
    erreur.value = lireErreur(e);
  }
});
</script>

<template>
  <section class="accueil">
    <!-- Le logo en très grand, en filigrane derrière le texte -->
    <img src="/logo-creme.png" alt="" class="filigrane" aria-hidden="true">
    <div class="page intro">
      <div>
        <p class="surtitre">Lust for food · love for cooking · light on the wallet</p>
        <h1>{{ t('accueil.titre') }}</h1>
        <p>{{ t('accueil.texte') }}</p>
        <RouterLink v-if="session.utilisateur" to="/planifier" class="btn">{{ t('accueil.planifier') }}</RouterLink>
        <RouterLink v-else to="/inscription" class="btn">{{ t('accueil.inscription') }}</RouterLink>
        <RouterLink to="/recettes" class="btn secondaire">{{ t('accueil.recettes') }}</RouterLink>
      </div>
    </div>
  </section>

  <!-- Les 4 étapes, dans un bandeau olive -->
  <section class="bandeau">
    <ol class="page etapes">
      <!-- v-html : nos propres textes contiennent <strong> (jamais de texte venant d'un utilisateur ici) -->
      <li v-for="n in 4" :key="n"><span>0{{ n }}</span><p v-html="t(`accueil.etape${n}`)"></p></li>
    </ol>
  </section>

  <section class="page">
    <p class="surtitre">{{ t('accueil.carte') }}</p>
    <h2>{{ t('accueil.plats') }}</h2>
    <MessageErreur :erreur="erreur" />
    <div class="grille">
      <CartePlat v-for="p in plats" :key="p.id" :plat="p" />
    </div>
  </section>
</template>

<style scoped>
.accueil { position: relative; overflow: hidden; color: var(--creme);
  /* La photo de figues en fond, sous un voile prune : plus opaque à gauche (le texte), plus léger à droite */
  background:
    linear-gradient(90deg, rgba(47, 16, 32, .94) 0%, rgba(47, 16, 32, .86) 45%, rgba(47, 16, 32, .55) 100%),
    url('/hero-figues.jpg') center / cover no-repeat; }
/* Filigrane : le logo très grand, presque transparent, débordant à gauche */
.filigrane { position: absolute; left: -120px; top: 50%; transform: translateY(-50%); width: 720px; opacity: .07; pointer-events: none; }
.accueil h1 { color: var(--creme); font-size: clamp(38px, 5vw, 60px); }
.accueil p { color: #d9cbbd; }
.intro { position: relative; max-width: 1120px; padding-top: 110px; padding-bottom: 120px; }
.intro > div { max-width: 640px; }
.intro .btn { margin: 12px 10px 0 0; }
.intro .btn.secondaire { color: var(--creme); border-color: var(--creme); }
.intro .btn.secondaire:hover { background: var(--creme); color: var(--prune); }
.bandeau { background: var(--vert); color: var(--creme); }
.etapes { list-style: none; margin: 0 auto; padding-top: 34px; padding-bottom: 34px; display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px; font: 500 19px/1.35 var(--serif); }
.etapes span { display: block; font: 500 12px var(--sans); letter-spacing: .2em; color: var(--or); margin-bottom: 8px; }
.etapes p { margin: 0; color: var(--creme); }
.etapes :deep(strong) { font-weight: 600; } /* :deep car le <strong> vient de v-html */
@media (max-width: 860px) {
  .intro { padding-top: 64px; padding-bottom: 72px; }
  .etapes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>