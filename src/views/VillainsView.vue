<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { villains } from '@/data/characters'
import type { ThreatLevel } from '@/types'
import CharacterCard from '@/components/CharacterCard.vue'

const levels: ThreatLevel[] = ['Extrême', 'Élevée', 'Modérée']
const level = ref<ThreatLevel | null>(null)

const shown = computed(() =>
  level.value ? villains.filter((v) => v.threat === level.value) : villains,
)
</script>

<template>
  <div class="page">
    <div class="container">
      <h1 v-reveal:lines class="page-title">La galerie des ennemis</h1>
      <p v-reveal="200" class="page-intro">
        Les dossiers des criminels les plus dangereux de Gotham. Pour plus de détails, interrogez le
        <RouterLink to="/batcomputer">Batcomputer</RouterLink>.
      </p>

      <div class="chips" role="group" aria-label="Filtrer par niveau de menace">
        <button type="button" class="chip" :aria-pressed="level === null" @click="level = null">
          Tous
        </button>
        <button
          v-for="l in levels"
          :key="l"
          type="button"
          class="chip"
          :aria-pressed="level === l"
          @click="level = l"
        >
          Menace {{ l.toLowerCase() }}
        </button>
      </div>

      <TransitionGroup tag="div" name="list" class="grid">
        <CharacterCard v-for="c in shown" :key="c.slug" :character="c" />
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.page-intro a {
  color: var(--accent);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
