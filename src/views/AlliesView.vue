<script setup lang="ts">
import { allies } from '@/data/characters'
import CharacterCard from '@/components/CharacterCard.vue'
</script>

<template>
  <div class="page">
    <div class="container">
      <h1 v-reveal:lines class="page-title">Les alliés</h1>
      <p v-reveal="200" class="page-intro">
        Batman ne travaille jamais vraiment seul. Voici ceux qui veillent sur Gotham à ses côtés,
        dans la Batcave comme sur les toits.
      </p>
      <div class="grid">
        <CharacterCard v-for="(c, i) in allies" :key="c.slug" v-reveal="i * 60" :character="c" />
      </div>
    </div>
  </div>
</template>
