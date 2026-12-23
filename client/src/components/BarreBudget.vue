<script setup>
// PARTIE A : Le budget en un coup d'oeil, avec l'AVERTISSEMENT si on le dépasse.
// RÉUTILISÉ : page d'une liste et page des dépenses.
import { computed } from 'vue';
import { enDollars } from '../utils/format.js';
import { t } from '../i18n/index.js';

const props = defineProps({
    total: { type: Number, required: true },
    budget: { type: Number, required: true }
});

const pourcentage = computed(() => Math.min(100, Math.round((props.total / props.budget) * 100)));
const depasse = computed(() => props.total > props.budget + 0.001);
</script>

<template>
    <div class="budget" :class="{ depasse }">
        <div class="ligne">
            <strong>{{ enDollars(total) }}</strong>
            <span>{{ t('budget.sur', { budget: enDollars(budget) }) }}</span>
        </div>
        <div class="jauge"><div class="rempli" :style="{ width: pourcentage + '%' }"></div></div>
        <p v-if="depasse" class="avertissement" role="alert">
            {{ t('budget.depasse', { montant: enDollars(total - budget) }) }}
        </p>
        <p v-else class="reste">{{ t('budget.reste', { montant: enDollars(budget - total) }) }}</p>
    </div>
</template>

<style scoped>
.budget { display: grid; gap: 8px; }
.ligne { display: flex; flex-wrap: wrap; gap: 8px; align-items: baseline; }
.ligne strong { font: 600 40px var(--serif); }
.jauge { height: 6px; border-radius: 0; background: var(--vert-clair); overflow: hidden; }
.rempli { height: 100%; background: var(--vert); transition: width .3s; }
.depasse .rempli { background: var(--orange); }
.avertissement { margin: 0; padding: 12px 14px; background: var(--orange); color: var(--creme); font-weight: 500; }
.reste { margin: 0; color: var(--gris); }
</style>