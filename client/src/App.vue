<script setup>
// Le cadre de toutes les pages : en-tête, page courante (RouterView), pied de page
import EnTete from './components/EnTete.vue';
import { t } from './i18n/index.js';
</script>

<template>
  <EnTete />
  <main>
    <RouterView />
  </main>
  <footer class="pied">
    The Meal Mapp — « Lust for food, love for cooking, light on the wallet. » — {{ t('pied.projet') }}
  </footer>
</template>

<style scoped>
.pied { text-align: center; background: var(--prune); color: var(--creme); font: italic 500 18px var(--serif);
  padding: 32px 16px; border-top: 1px solid var(--or); }
</style>