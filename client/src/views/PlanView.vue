<script setup>
// PARTIE A - Planifier la semaine : plats + budget + nombre de personnes → POST /api/listes
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getPlats, creerListe, lireErreur } from '../api.js';
import { lundiProchain } from '../utils/format.js';
import CartePlat from '../components/CartePlat.vue';
import MessageErreur from '../components/MessageErreur.vue';
import { t } from '../i18n/index.js';

const router = useRouter();
const plats = ref([]);
const choisis = ref([]); 
const semaine = ref(lundiProchain());
const budget = ref(100);
const nbPersonnes = ref(2);
const categorie = ref('');
const erreur = ref(null);
const envoi = ref(false);

onMounted(async () => {
    try {
        plats.value = await getPlats();
    } catch (e) {
        erreur.value = lireErreur(e);
    }   
});

//Les catégories pour le filtre et les plats filtrées
const categories = computed(() => [...new Set(plats.value.map((p) => p.categorie))].sort()); // ← AJOUT
const platsAffiches = computed(() =>
    categorie.value ? plats.value.filter((p) => p.categorie === categorie.value) : plats.value);

function basculer(id) {
    choisis.value = choisis.value.includes(id)
        ? choisis.value.filter((x) => x !== id)
        : [...choisis.value, id];
}

async function generer() {
    erreur.value = null;
    envoi.value = true;
    try {
        const liste = await creerListe({
            semaine_debut: semaine.value,
            budget: budget.value,
            nb_personnes: nbPersonnes.value,
            plats: choisis.value
        });
        router.push({ name: 'liste', params: { id: liste.id } }); // vers la liste générée
    } catch (e) {
        erreur.value = lireErreur(e);
    } finally {
        envoi.value = false;
    }
}

</script>


<template>
    <section class="page">
        <h1>{{ t('plan.titre') }}</h1>
        <p class="sous-titre">{{ t('plan.sousTitre') }}</p>
        <MessageErreur :erreur="erreur" />

        <form class="carte reglages" @submit.prevent="generer" novalidate>
            <div class="champ">
                <label for="semaine">{{ t('plan.semaine') }}</label>
                <input id="semaine" v-model="semaine" type="date">
                <p v-if="erreur?.champs.semaine_debut" class="erreur-champ">{{ erreur.champs.semaine_debut }}</p>
            </div>

            <div class="champ">
                <label for="budget">{{ t('plan.budget') }}</label>
                <input id="budget" v-model.number="budget" type="number" min="1" step="any">
                <p v-if="erreur?.champs.budget" class="erreur-champ">{{ erreur.champs.budget }}</p>
            </div>

            <div class="champ">
                <label for="nb">{{ t('plan.personnes') }}</label>
                <input id="nb" v-model.number="nbPersonnes" type="number" min="1" max="20">
                <p v-if="erreur?.champs.nb_personnes" class="erreur-champ">{{ erreur.champs.nb_personnes }}</p>
            </div>

            <div class="resume">
                <strong>{{ t('plan.choisis', { n: choisis.length }) }}</strong>
                <p v-if="erreur?.champs.plats" class="erreur-champ">{{ erreur.champs.plats }}</p>
                <button class="btn" :disabled="envoi">{{ t('plan.generer') }}</button>
            </div>
        </form>

        <div class="filtres">
            <button type="button" class="btn petit" :class="{ secondaire: categorie !== '' }" @click="categorie = ''">{{ t('plan.tous') }}</button>
            <!-- ← AJOUT : un bouton par catégorie -->
            <button v-for="c in categories" :key="c" type="button" class="btn petit"
                    :class="{ secondaire: categorie !== c }" @click="categorie = c">{{ c }}</button>
        </div>
        <div class="grille">
            <CartePlat v-for="p in platsAffiches" :key="p.id" :plat="p" selectionnable
                        :choisi="choisis.includes(p.id)" @basculer="basculer" />
        </div>
    </section>
</template> 

<style scoped>
.reglages { 
    display: grid; 
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); 
    gap: 0 16px; 
    align-items: end; 
    margin-bottom: 20px; 
}

.resume { 
    display: grid; 
    gap: 8px; 
    margin-bottom: 14px; 
}

.filtres { 
    display: flex; 
    flex-wrap: wrap; 
    gap: 8px; 
    margin-bottom: 16px; 
}
</style>