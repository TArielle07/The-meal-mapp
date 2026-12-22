<script setup>
// PARTIE A - Combien pour chaque semaine et pour chaque mois (listes finalisées)
import { ref, computed, onMounted } from 'vue';
import { getDepenses, lireErreur } from '../api.js';
import { enDollars, enDate, enMois } from '../utils/format.js';
import BarreBudget from '../components/BarreBudget.vue';
import MessageErreur from '../components/MessageErreur.vue';
import { t } from '../i18n/index.js';

const depenses = ref(null);
const erreur = ref(null);

onMounted(async () => {
    try {
        depenses.value = await getDepenses();
    } catch (e) {
        erreur.value = lireErreur(e);
    }
});

// Le mois le plus cher sert de référence
const maxMois = computed(() => Math.max(1, ...(depenses.value?.par_mois ?? []).map((m) => m.total)));

</script>

<template>
  <section class="page">
    <h1>{{ t('depenses.titre') }}</h1>
    <MessageErreur :erreur="erreur" />

    <template v-if="depenses">
      <p v-if="depenses.par_semaine.length === 0" class="vide">
        {{ t('depenses.vide') }}
      </p>

      <template v-else>
        <div class="chiffres">
          <div class="carte">
            <small>{{ t('depenses.total') }}</small>
            <strong>{{ enDollars(depenses.total_general) }}</strong>
          </div>
          <div class="carte">
            <small>{{ t('depenses.moyenne') }}</small>
            <strong>{{ enDollars(depenses.moyenne_semaine) }}</strong>
          </div>
          <div class="carte">
            <small>{{ t('depenses.semaines') }}</small>
            <strong>{{ depenses.par_semaine.length }}</strong>
          </div>
        </div>

        <h2>{{ t('depenses.parMois') }}</h2>
        <div class="carte mois">
          <div v-for="m in depenses.par_mois" :key="m.mois" class="barre">
            <span class="nom">{{ enMois(m.mois) }}</span>
            <span class="fond">
              <span class="rempli" :style="{ width: (m.total / maxMois * 100) + '%' }"></span>
            </span>
            <span class="montant">
              {{ enDollars(m.total) }} · {{ t('depenses.nbSemaines', { n: m.nb_semaines }) }}
            </span>
          </div>
        </div>

        <h2>{{ t('depenses.parSemaine') }}</h2>
        <div class="grille">
          <RouterLink
            v-for="s in depenses.par_semaine"
            :key="s.liste_id"
            class="carte semaine"
            :to="{ name: 'liste', params: { id: s.liste_id } }"
          >
            <h3>{{ t('liste.semaineDu', { date: enDate(s.semaine_debut) }) }}</h3>
            <BarreBudget :total="s.total" :budget="s.budget" />
          </RouterLink>
        </div>
      </template>
    </template>
  </section>
</template>

<style scoped>
.chiffres {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.chiffres .carte {
  display: grid;
  gap: 4px;
}

.chiffres strong {
  font-size: 28px;
}

.mois {
  display: grid;
  gap: 12px;
  margin-bottom: 24px;
}

.barre {
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr) 170px;
  gap: 12px;
  align-items: center;
}

.fond {
  height: 14px;
  background: var(--vert-clair);
  border-radius: 999px;
  overflow: hidden;
}

.rempli {
  display: block;
  height: 100%;
  background: var(--vert);
}

.montant {
  text-align: right;
  white-space: nowrap;
}

.semaine {
  color: inherit;
  text-decoration: none;
}

@media (max-width: 600px) {
  .barre {
    grid-template-columns: minmax(0, 1fr);
  }

  .montant {
    text-align: left;
  }
}
</style>