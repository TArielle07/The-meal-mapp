<script setup>
// PARTIE B — Créer une recette (/recettes/nouvelle) OU modifier la mienne (/recettes/:id/modifier).
// Même formulaire pour les deux : la seule différence est la présence de « id ».
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  getPlats, getRecette, creerRecette, modifierRecette, televerserMedia, supprimerMedia, lireErreur
} from '../api.js';
import MessageErreur from '../components/MessageErreur.vue';
import { t } from '../i18n/index.js';

const props = defineProps({ id: { type: String, default: null } });
const route = useRoute();
const router = useRouter();
const modeModification = computed(() => props.id !== null);

const plats = ref([]);
const form = ref({
  // ?plat=libre → recette libre (null) ; ?plat=2 → ce plat ; sinon rien de choisi ('')
  plat_id: route.query.plat === 'libre' ? null : route.query.plat ? Number(route.query.plat) : '',
  titre: '', description: '', instructions: '', portions: 4, temps_minutes: 30, visibilite: 'privee'
});
const ingredients = ref(['']);         // une ligne de texte par ingrédient
const medias = ref([]);               // les images et vidéos déjà téléversées
const fichier = ref(null);            // le fichier choisi, pas encore envoyé
const erreur = ref(null);
const erreurMedia = ref(null);
const message = ref('');
const envoi = ref(false);

async function charger() {
  erreur.value = null;
  // Juste après la création, on arrive ici avec ?nouvelle=1 : on confirme l'enregistrement
  message.value = route.query.nouvelle ? t('form.enregistree') : '';
  try {
    if (plats.value.length === 0) plats.value = await getPlats();
    if (modeModification.value) {
      const r = await getRecette(props.id);
      if (!r.est_auteur) {                  // pas la mienne : on retourne à la recette
        router.replace(`/recettes/${props.id}`);
        return;
      }
      const { plat_id, titre, description, instructions, portions, temps_minutes, visibilite } = r;
      form.value = { plat_id, titre, description, instructions, portions, temps_minutes, visibilite };
      ingredients.value = r.ingredients.length ? [...r.ingredients] : [''];
      medias.value = r.medias;
    }
  } catch (e) {
    erreur.value = lireErreur(e);
  }
}
// immediate : charge au départ, et recharge quand on passe de « nouvelle » à « modifier »
watch(() => props.id, charger, { immediate: true });

const ajouterLigne = () => ingredients.value.push('');
const retirerLigne = (n) => ingredients.value.splice(n, 1);

async function enregistrer() {
  erreur.value = null;
  message.value = '';
  envoi.value = true;
  // On n'envoie pas les lignes d'ingrédients laissées vides
  const recette = { ...form.value, ingredients: ingredients.value.filter((ligne) => ligne.trim() !== '') };
  try {
    if (modeModification.value) {
      await modifierRecette(props.id, recette);
      message.value = t('form.enregistree');
    } else {
      const nouvelle = await creerRecette(recette);
      // On passe en mode modification (on pourra y ajouter des images et vidéos)
      router.replace({ path: `/recettes/${nouvelle.id}/modifier`, query: { nouvelle: 1 } });
    }
  } catch (e) {
    erreur.value = lireErreur(e);        // 422 : les erreurs s'affichent sous chaque champ
  } finally {
    envoi.value = false;
  }
}

// ---------- Images et vidéos ----------
function choisirFichier(event) {
  fichier.value = event.target.files[0] ?? null;
}

async function televerser() {
  erreurMedia.value = null;
  try {
    medias.value.push(await televerserMedia(props.id, fichier.value));
    fichier.value = null;
    document.getElementById('fichier').value = '';   // vide le champ « Choisir un fichier »
  } catch (e) {
    erreurMedia.value = lireErreur(e);   // ex. 422 : mauvais format ou fichier trop gros
  }
}

async function retirerMedia(m) {
  erreurMedia.value = null;
  try {
    await supprimerMedia(m.id);
    medias.value = medias.value.filter((x) => x.id !== m.id);
  } catch (e) {
    erreurMedia.value = lireErreur(e);
  }
}
</script>

<template>
  <section class="page">
    <RouterLink v-if="modeModification" :to="`/recettes/${id}`">{{ t('form.voir') }}</RouterLink>
    <h1>{{ modeModification ? t('form.titreModifier') : t('form.titreNouvelle') }}</h1>
    <MessageErreur :erreur="erreur" />
    <p v-if="message" class="succes" role="status">{{ message }}</p>

    <form class="carte" @submit.prevent="enregistrer" novalidate>
      <!-- Le plat se choisit à la création seulement -->
      <div v-if="!modeModification" class="champ">
        <label for="plat">{{ t('form.plat') }}</label>
        <select id="plat" v-model="form.plat_id">
          <option value="" disabled>{{ t('form.choisirPlat') }}</option>
          <option :value="null">{{ t('form.libre') }}</option>
          <option v-for="p in plats" :key="p.id" :value="p.id">{{ p.nom }}</option>
        </select>
        <p v-if="erreur?.champs.plat_id" class="erreur-champ">{{ erreur.champs.plat_id }}</p>
      </div>

      <div class="champ">
        <label for="titre">{{ t('form.titre') }}</label>
        <input id="titre" v-model="form.titre" maxlength="150">
        <p v-if="erreur?.champs.titre" class="erreur-champ">{{ erreur.champs.titre }}</p>
      </div>

      <div class="champ">
        <label for="description">{{ t('form.description') }}</label>
        <input id="description" v-model="form.description" maxlength="500">
        <p v-if="erreur?.champs.description" class="erreur-champ">{{ erreur.champs.description }}</p>
      </div>

      <div class="trois">
        <div class="champ">
          <label for="portions">{{ t('form.portions') }}</label>
          <input id="portions" v-model.number="form.portions" type="number" min="1" max="50">
          <p v-if="erreur?.champs.portions" class="erreur-champ">{{ erreur.champs.portions }}</p>
        </div>
        <div class="champ">
          <label for="temps">{{ t('form.temps') }}</label>
          <input id="temps" v-model.number="form.temps_minutes" type="number" min="1">
          <p v-if="erreur?.champs.temps_minutes" class="erreur-champ">{{ erreur.champs.temps_minutes }}</p>
        </div>
        <div class="champ">
          <label for="visibilite">{{ t('form.visibilite') }}</label>
          <select id="visibilite" v-model="form.visibilite">
            <option value="privee">{{ t('form.privee') }}</option>
            <option value="publique">{{ t('form.publique') }}</option>
          </select>
        </div>
      </div>

      <!-- Une ligne par ingrédient : on peut en ajouter et en retirer -->
      <fieldset class="champ">
        <legend>{{ t('form.ingredients') }}</legend>
        <div v-for="(ligne, n) in ingredients" :key="n" class="ligne-ingr">
          <input v-model="ingredients[n]" :aria-label="t('form.ingredientN', { n: n + 1 })" :placeholder="t('form.exemple')">
          <button type="button" class="btn petit danger" :disabled="ingredients.length === 1"
            :aria-label="t('form.retirer')" @click="retirerLigne(n)">×</button>
        </div>
        <button type="button" class="btn petit secondaire" @click="ajouterLigne">{{ t('form.plusIngredient') }}</button>
        <p v-if="erreur?.champs.ingredients" class="erreur-champ">{{ erreur.champs.ingredients }}</p>
      </fieldset>

      <div class="champ">
        <label for="instructions">{{ t('form.instructions') }}</label>
        <textarea id="instructions" v-model="form.instructions" rows="10"></textarea>
        <p v-if="erreur?.champs.instructions" class="erreur-champ">{{ erreur.champs.instructions }}</p>
      </div>

      <button class="btn" :disabled="envoi">{{ modeModification ? t('form.enregistrer') : t('form.creer') }}</button>
    </form>

    <!-- Images et vidéos : seulement une fois la recette créée (il faut son id) -->
    <div v-if="modeModification" class="carte medias">
      <h2>{{ t('form.medias') }}</h2>
      <MessageErreur :erreur="erreurMedia" />
      <div class="galerie">
        <figure v-for="m in medias" :key="m.id">
          <img v-if="m.type === 'image'" :src="`/uploads/${m.fichier}`" alt="">
          <video v-else :src="`/uploads/${m.fichier}`" controls preload="metadata"></video>
          <button type="button" class="btn petit danger" @click="retirerMedia(m)">{{ t('form.retirer') }}</button>
        </figure>
      </div>
      <div class="rangee">
        <input id="fichier" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
          :aria-label="t('form.fichier')" @change="choisirFichier">
        <button type="button" class="btn secondaire" :disabled="!fichier" @click="televerser">{{ t('form.televerser') }}</button>
      </div>
      <p v-if="erreurMedia?.champs.fichier" class="erreur-champ">{{ erreurMedia.champs.fichier }}</p>
      <small>{{ t('form.formats') }}</small>
    </div>
  </section>
</template>

<style scoped>
.trois { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0 16px; }
fieldset { border: 0; padding: 0; margin: 0 0 14px; }
.ligne-ingr { display: flex; gap: 8px; margin-bottom: 6px; }
.succes { background: var(--vert-clair); color: var(--vert); padding: 10px 14px; border-radius: var(--rayon); font-weight: 500; }
.medias { margin-top: 20px; }
.galerie { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; margin-bottom: 12px; }
figure { margin: 0; display: grid; gap: 6px; }
figure img, figure video { width: 100%; height: 130px; object-fit: cover; border-radius: var(--rayon); background: #000; }
.rangee { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 6px; }
.rangee input[type=file] { width: auto; flex: 1; }
small { color: var(--gris); }
</style>