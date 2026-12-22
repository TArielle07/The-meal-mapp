<script setup>
// PARTIE A — La liste d'épicerie :
// Cocher « déjà à la maison », ajouter, retirer,
// avertissement de budget, augmenter le budget, finaliser.

import { ref, computed, onMounted } from 'vue';

import {
  getListe,
  modifierArticle,
  retirerArticle,
  ajouterArticle,
  chercherIngredients,
  modifierListe,
  lireErreur
} from '../api.js';

import { enDollars, enDate, enQuantite } from '../utils/format.js';
import BarreBudget from '../components/BarreBudget.vue';
import { t } from '../i18n/index.js';
import MessageErreur from '../components/MessageErreur.vue';

// =====================================================
// 1. PROPRIÉTÉS
// =====================================================

const props = defineProps({
  id: {
    type: String,
    required: true
  }
});

// L'ID vient de l'URL : /listes/:id


// =====================================================
// 2. VARIABLES RÉACTIVES
// =====================================================

const liste = ref(null);
const erreur = ref(null);
const nouveauBudget = ref(0);
const recherche = ref('');
const resultats = ref([]);
const quantiteAjout = ref(1);


// =====================================================
// 3. PROPRIÉTÉS CALCULÉES
// =====================================================

// Vérifier si la liste est modifiable
const modifiable = computed(() => {
  return liste.value?.statut === 'brouillon';
});

// Regrouper les articles par rayon
// Exemple :
// {
//   'Fruits et légumes': [...],
//   'Viandes': [...]
// }

const parRayon = computed(() => {
  const groupes = {};

  for (const a of liste.value?.articles ?? []) {
    (groupes[a.rayon] ??= []).push(a);
  }

  return groupes;
});


// =====================================================
// 4. FONCTION GÉNÉRALE POUR LES ACTIONS
// =====================================================

// Chaque action renvoie la liste mise à jour.
// On remplace simplement l'ancienne liste.

async function action(promesse) {
  erreur.value = null;

  try {
    liste.value = await promesse;
    nouveauBudget.value = liste.value.budget;

  } catch (e) {
    erreur.value = lireErreur(e);
  }
}


// =====================================================
// 5. CHARGEMENT INITIAL
// =====================================================

onMounted(() => {
  action(getListe(props.id));
});


// =====================================================
// 6. GESTION DES ARTICLES
// =====================================================

// Cocher ou décocher « déjà à la maison »
const basculerMaison = (a) => {
  return action(
    modifierArticle(props.id, a.id, {
      quantite: a.quantite,
      deja_maison: !a.deja_maison
    })
  );
};

// Modifier la quantité d'un article
const changerQuantite = (a, valeur) => {
  return action(
    modifierArticle(props.id, a.id, {
      quantite: Number(valeur),
      deja_maison: a.deja_maison
    })
  );
};

// Retirer un article
const retirer = (a) => {
  return action(
    retirerArticle(props.id, a.id)
  );
};


// =====================================================
// 7. GESTION DU BUDGET
// =====================================================

// Modifier le budget
const changerBudget = () => {
  return action(
    modifierListe(props.id, {
      budget: nouveauBudget.value,
      statut: 'brouillon'
    })
  );
};

// Finaliser la liste
const finaliser = () => {
  return action(
    modifierListe(props.id, {
      budget: nouveauBudget.value,
      statut: 'finale'
    })
  );
};


// =====================================================
// 8. RECHERCHE D'INGRÉDIENTS
// =====================================================

async function chercher() {
  resultats.value =
    recherche.value.trim().length < 2
      ? []
      : await chercherIngredients(recherche.value.trim());
}


// =====================================================
// 9. AJOUT D'UN INGRÉDIENT
// =====================================================

async function ajouter(ingredient) {
  await action(
    ajouterArticle(
      props.id,
      ingredient.id,
      quantiteAjout.value
    )
  );

  recherche.value = '';
  resultats.value = [];
  quantiteAjout.value = 1;
}
</script>


<template>
  <section class="page">


    <MessageErreur :erreur="erreur" />

    <template v-if="liste">

      
      <RouterLink to="/listes">
        {{ t('liste.retour') }}
      </RouterLink>

      <h1>
        {{ t('liste.semaineDu', {
          date: enDate(liste.semaine_debut)
        }) }}
      </h1>

      <p class="sous-titre">
        {{ t('liste.personnes', {
          n: liste.nb_personnes
        }) }}

        ·

        <span
          class="etiquette"
          :class="{ privee: !modifiable }"
        >
          {{
            modifiable
              ? t('liste.brouillon')
              : t('liste.finalisee')
          }}
        </span>
      </p>


      
      <div class="plats">

        <span>
          {{ t('liste.plats') }}
        </span>

        <RouterLink
          v-for="p in liste.plats"
          :key="p.id"
          :to="{
            name: 'recettes',
            query: { plat: p.id }
          }"
          class="etiquette"
        >
          {{ t('liste.recettesDe', { plat: p.nom }) }}
        </RouterLink>

      </div>




      <div class="haut">

        

        <div class="carte">

          <BarreBudget
            :total="liste.totaux.total_a_payer"
            :budget="liste.totaux.budget"
          />

          <p class="detail">
            {{
              t('liste.detail', {
                total: enDollars(liste.totaux.total_complet),
                economie: enDollars(
                  liste.totaux.economie_maison
                )
              })
            }}
          </p>

        </div>



        <form
          v-if="modifiable"
          class="carte"
          @submit.prevent="changerBudget"
          novalidate
        >

          <label for="budget">
            {{ t('liste.monBudget') }}
          </label>

          <input
            id="budget"
            v-model.number="nouveauBudget"
            type="number"
            min="1"
            step="any"
          />

          <p
            v-if="erreur?.champs.budget"
            class="erreur-champ"
          >
            {{ erreur.champs.budget }}
          </p>

          <div class="boutons">

            <button class="btn secondaire">
              {{ t('liste.majBudget') }}
            </button>

            <button
              type="button"
              class="btn"
              @click="finaliser"
            >
              {{ t('liste.finaliser') }}
            </button>

          </div>

        </form>


       

        <div v-else class="carte">

          <h3>
            {{ t('liste.finale') }}
          </h3>

          <p>
            {{ t('liste.totalPaye') }}

            <strong>
              {{ enDollars(liste.total_final) }}
            </strong>
          </p>

        </div>

      </div>


      

      <div
        v-if="modifiable"
        class="carte ajout"
      >

        <label for="recherche">
          {{ t('liste.ajouter') }}
        </label>

        <div class="rangee">

         

          <input
            id="recherche"
            v-model="recherche"
            :placeholder="t('liste.exemple')"
            @input="chercher"
          />

         

          <input
            v-model.number="quantiteAjout"
            type="number"
            min="0.1"
            step="0.1"
            :aria-label="t('liste.quantite')"
            class="qte"
          />

        </div>


       

        <ul
          v-if="resultats.length"
          class="resultats"
        >

          <li
            v-for="i in resultats"
            :key="i.id"
          >

            <span>
              {{ i.nom }} —

              {{
                t('liste.parUnite', {
                  prix: enDollars(i.prix_unitaire),
                  unite: i.unite
                })
              }}
            </span>

            <button
              class="btn petit"
              @click="ajouter(i)"
            >
              {{ t('liste.bouton.ajouter') }}
            </button>

          </li>

        </ul>

      </div>


     

      <div
        v-for="(articles, rayon) in parRayon"
        :key="rayon"
        class="rayon"
      >

        <h2>
          {{ rayon }}
        </h2>

        <table>

          

          <thead>
            <tr>

              <th>
                {{ t('liste.col.maison') }}
              </th>

              <th>
                {{ t('liste.col.ingredient') }}
              </th>

              <th>
                {{ t('liste.col.quantite') }}
              </th>

              <th class="nombre">
                {{ t('liste.col.prix') }}
              </th>

              <th></th>

            </tr>
          </thead>



          <tbody>

            <tr
              v-for="a in articles"
              :key="a.id"
              :class="{ maison: a.deja_maison }"
            >

              

              <td>

                <input
                  type="checkbox"
                  :checked="a.deja_maison"
                  :disabled="!modifiable"
                  :aria-label="t('liste.maisonAria', {
                    nom: a.nom
                  })"
                  @change="basculerMaison(a)"
                />

              </td>


             

              <td>

                {{ a.nom }}

                <span
                  v-if="a.ajoute_par_utilisateur"
                  class="etiquette"
                >
                  {{ t('liste.ajoute') }}
                </span>

              </td>



              <td>

                <input
                  v-if="modifiable"
                  type="number"
                  min="0.1"
                  step="0.1"
                  :value="a.quantite"
                  class="qte"
                  :aria-label="t('liste.quantiteAria', {
                    nom: a.nom
                  })"
                  @change="
                    changerQuantite(a, $event.target.value)
                  "
                />

                <span v-else>
                  {{ enQuantite(a.quantite, a.unite) }}
                </span>

                <small v-if="modifiable">
                  {{ a.unite }}
                </small>

              </td>


              

              <td class="nombre">
                {{ enDollars(a.sous_total) }}
              </td>


              

              <td>

                <button
                  v-if="modifiable"
                  class="btn petit danger"
                  @click="retirer(a)"
                >
                  {{ t('liste.retirer') }}
                </button>

              </td>

            </tr>

          </tbody>

        </table>

      </div>


      

      <p
        v-if="liste.articles.length === 0"
        class="vide"
      >
        {{ t('liste.vide') }}
      </p>

    </template>

  </section>
</template>


<style scoped>


.plats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 18px;
}

.plats a {
  text-decoration: none;
}



.haut {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 16px;
  margin-bottom: 16px;
}

.detail {
  color: var(--gris);
  font-size: 14px;
  margin: 10px 0 0;
}

.boutons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}


.ajout {
  margin-bottom: 16px;
}

.rangee {
  display: flex;
  gap: 8px;
}

.qte {
  width: 90px;
}



.resultats {
  list-style: none;
  padding: 0;
  margin: 10px 0 0;
  display: grid;
  gap: 6px;
}

.resultats li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}


.rayon {
  margin-top: 22px;
}

tr.maison td {
  color: var(--gris);
  text-decoration: line-through;
}

tr.maison td:first-child,
tr.maison td:last-child {
  text-decoration: none;
}


@media (max-width: 760px) {
  .haut {
    grid-template-columns: minmax(0, 1fr);
  }
}

</style>
