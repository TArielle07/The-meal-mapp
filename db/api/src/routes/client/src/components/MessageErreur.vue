<script setup>
// Affiche le message d'erreur de l'API. RÉUTILISÉ dans presque toutes les pages.
defineProps({ erreur: { type: Object, default: null } }); // { message, champs } de lireErreur()
</script>

<template>
  <p v-if="erreur" class="message" role="alert">{{ erreur.message }}</p>
</template>

<style scoped>
.message { background: var(--rouge); color: var(--creme); padding: 12px 16px; border-radius: var(--rayon); }
</style>