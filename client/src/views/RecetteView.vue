<script setup>
// PARTIE B — Une recette : lire, aimer, enregistrer, commenter, créer sa version,
// et (pour l'auteur) modifier ou supprimer.
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  getRecette, getCommentaires, aimer, enregistrer, creerVersion, supprimerRecette,
  commenter, modifierCommentaire, supprimerCommentaire, lireErreur
} from '../api.js';
import { session } from '../session.js';
import MessageErreur from '../components/MessageErreur.vue';
import { t } from '../i18n/index.js';

const props = defineProps({ id: { type: String, required: true } }); // vient de l'adresse /recettes/:id
const router = useRouter();

const recette = ref(null);
const commentaires = ref([]);
const erreur = ref(null);
const chargement = ref(true);
const nouveauCommentaire = ref('');
const enEdition = ref(null);            // id du commentaire en cours de modification
const texteEdition = ref('');

async function charger() {
  erreur.value = null;
  chargement.value = true;
  try {
    recette.value = await getRecette(props.id);
    commentaires.value = await getCommentaires(props.id);
  } catch (e) {
    recette.value = null;
    erreur.value = lireErreur(e);   // ex. 404 : recette inexistante ou privée
  } finally {
    chargement.value = false;
  }
}
// watch avec immediate : charge au départ ET quand on passe d'une recette à une autre
// (ex. le lien « Version de … » garde le même composant, seul props.id change)
watch(() => props.id, charger, { immediate: true });

// Exécute une action et affiche l'erreur de l'API s'il y en a une
async function essayer(fonction) {
  erreur.value = null;
  try {
    await fonction();
  } catch (e) {
    erreur.value = lireErreur(e);
  }
}

const basculerLike = () => essayer(async () => {
  const r = await aimer(recette.value.id, !recette.value.aime);
  recette.value.aime = r.aime;
  recette.value.nb_likes = r.nb_likes;   // le compteur vient de l'API : toujours exact
});

const basculerFavori = () => essayer(async () => {
  recette.value.favori = (await enregistrer(recette.value.id, !recette.value.favori)).favori;
});

// « Ajouter ma méthode » : l'API crée une copie PRIVÉE, puis on la modifie
const maVersion = () => essayer(async () => {
  const copie = await creerVersion(recette.value.id);
  router.push(`/recettes/${copie.id}/modifier`);
});

const supprimer = () => essayer(async () => {
  if (!confirm(t('recette.confirmer'))) return;
  await supprimerRecette(recette.value.id);
  router.push('/profil');
});

// ---------- Commentaires ----------
const ajouterCommentaire = () => essayer(async () => {
  const c = await commenter(recette.value.id, nouveauCommentaire.value);
  commentaires.value.unshift(c);          // le plus récent en haut, sans recharger la page
  nouveauCommentaire.value = '';
});

function editer(c) {
  erreur.value = null;
  enEdition.value = c.id;
  texteEdition.value = c.texte;
}

const enregistrerEdition = (c) => essayer(async () => {
  Object.assign(c, await modifierCommentaire(c.id, texteEdition.value)); // remplace par la version de l'API
  enEdition.value = null;
});

const effacer = (c) => essayer(async () => {
  await supprimerCommentaire(c.id);
  commentaires.value = commentaires.value.filter((x) => x.id !== c.id);
});
</script>

<template>
  <section class="page">
    <MessageErreur :erreur="erreur" />
    <RouterLink v-if="!recette && !chargement" to="/recettes">{{ t('recette.toutes') }}</RouterLink>

    <article v-if="recette" class="recette">
      <!-- Retour aux recettes du même plat, ou à toutes les recettes pour une recette libre -->
      <RouterLink v-if="recette.plat_id" :to="{ name: 'recettes', query: { plat: recette.plat_id } }">
        {{ t('recette.retourPlat', { plat: recette.plat_nom }) }}
      </RouterLink>
      <RouterLink v-else to="/recettes">{{ t('recette.toutes') }}</RouterLink>
      <h1>{{ recette.titre }}</h1>
      <p class="sous-titre">
        {{ recette.auteur_nom ? t('recette.par', { auteur: recette.auteur_nom }) : t('recette.recetteOfficielle') }}
        · {{ t('recette.infos', { temps: recette.temps_minutes, portions: recette.portions }) }}
        <span v-if="recette.visibilite === 'privee'" class="etiquette privee">{{ t('recette.privee') }}</span>
      </p>
      <p v-if="recette.parent">
        {{ t('recette.versionDeLien') }}
        <RouterLink :to="`/recettes/${recette.parent.id}`">{{ recette.parent.titre }}</RouterLink>
      </p>
      <p>{{ recette.description }}</p>

      <!-- Actions : un visiteur doit se connecter pour interagir -->
      <div class="actions">
        <template v-if="session.utilisateur">
          <button class="btn" :class="{ secondaire: !recette.aime }" :aria-pressed="recette.aime" @click="basculerLike">
            ♥ {{ recette.aime ? t('recette.aimee') : t('recette.jaime') }} ({{ recette.nb_likes }})
          </button>
          <button class="btn" :class="{ secondaire: !recette.favori }" :aria-pressed="recette.favori" @click="basculerFavori">
            {{ recette.favori ? t('recette.enregistree') : t('recette.enregistrer') }}
          </button>
          <!-- Sa propre version d'une recette d'un autre : sur la sienne, l'auteur a déjà « Modifier » -->
          <button v-if="!recette.est_auteur" class="btn secondaire" @click="maVersion">{{ t('recette.maMethode') }}</button>
          <!-- Seul l'auteur voit ces boutons (et l'API refuse les autres avec 403) -->
          <template v-if="recette.est_auteur">
            <RouterLink :to="`/recettes/${recette.id}/modifier`" class="btn secondaire">{{ t('recette.modifier') }}</RouterLink>
            <button class="btn danger" @click="supprimer">{{ t('recette.supprimer') }}</button>
          </template>
        </template>
        <p v-else class="sous-titre">
          ♥ {{ recette.nb_likes }} ·
          <RouterLink :to="{ name: 'connexion', query: { retour: $route.fullPath } }">{{ t('recettes.connectez') }}</RouterLink>
          {{ t('recette.pourInteragir') }}
        </p>
      </div>

      <!-- Images et vidéos -->
      <div v-if="recette.medias.length" class="medias">
        <template v-for="m in recette.medias" :key="m.id">
          <img v-if="m.type === 'image'" :src="`/uploads/${m.fichier}`" :alt="recette.titre">
          <video v-else :src="`/uploads/${m.fichier}`" controls preload="metadata"></video>
        </template>
      </div>

      <div class="contenu">
        <div class="carte">
          <h2>{{ t('recette.ingredients') }}</h2>
          <ul><li v-for="(i, n) in recette.ingredients" :key="n">{{ i }}</li></ul>
        </div>
        <div class="carte">
          <h2>{{ t('recette.preparation') }}</h2>
          <p class="instructions">{{ recette.instructions }}</p>
        </div>
      </div>

      <!-- Commentaires : tout le monde les lit, un membre peut en écrire -->
      <h2>{{ t('recette.commentaires', { n: commentaires.length }) }}</h2>
      <form v-if="session.utilisateur" class="carte nouveau" @submit.prevent="ajouterCommentaire">
        <label for="commentaire">{{ t('recette.votreCommentaire') }}</label>
        <textarea id="commentaire" v-model="nouveauCommentaire" maxlength="1000"></textarea>
        <p v-if="erreur?.champs.texte && enEdition === null" class="erreur-champ">{{ erreur.champs.texte }}</p>
        <button class="btn">{{ t('recette.publier') }}</button>
      </form>
      <p v-if="commentaires.length === 0" class="vide">{{ t('recette.aucunCommentaire') }}</p>

      <div v-for="c in commentaires" :key="c.id" class="carte commentaire">
        <strong>{{ c.auteur_nom }}</strong>
        <small>{{ c.cree_le.slice(0, 16) }}{{ c.modifie_le ? ' ' + t('recette.modifie') : '' }}</small>
        <template v-if="enEdition === c.id">
          <textarea v-model="texteEdition" maxlength="1000" :aria-label="t('recette.modifier')"></textarea>
          <p v-if="erreur?.champs.texte" class="erreur-champ">{{ erreur.champs.texte }}</p>
          <div class="petites-actions">
            <button class="btn petit" @click="enregistrerEdition(c)">{{ t('recette.enregistrerBtn') }}</button>
            <button class="btn petit secondaire" @click="enEdition = null">{{ t('recette.annuler') }}</button>
          </div>
        </template>
        <template v-else>
          <p>{{ c.texte }}</p>
          <!-- Seule l'autrice ou l'auteur voit ces boutons (et l'API refuse les autres avec 403) -->
          <div v-if="session.utilisateur?.id === c.utilisateur_id" class="petites-actions">
            <button class="btn petit secondaire" @click="editer(c)">{{ t('recette.modifier') }}</button>
            <button class="btn petit danger" @click="effacer(c)">{{ t('recette.supprimer') }}</button>
          </div>
        </template>
      </div>
    </article>
  </section>
</template>

<style scoped>
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0; }
.medias { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; margin-bottom: 16px; }
.medias img, .medias video { width: 100%; border-radius: var(--rayon); max-height: 320px; object-fit: cover; background: #000; }
.contenu { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 16px; margin-bottom: 24px; }
.instructions { white-space: pre-line; } /* garde les retours à la ligne des étapes */
.nouveau, .commentaire { margin-bottom: 12px; }
.commentaire small { margin-left: 8px; color: var(--gris); }
.commentaire p { margin: 6px 0; white-space: pre-line; }
.commentaire textarea { margin: 8px 0; min-height: 80px; }
.petites-actions { display: flex; gap: 8px; }
@media (max-width: 760px) { .contenu { grid-template-columns: minmax(0, 1fr); } }
</style>