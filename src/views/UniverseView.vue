<script setup lang="ts">
import { computed, ref } from 'vue'
import { universe, universeKinds } from '@/data/universe'
import type { UniverseKind } from '@/types'

const kind = ref<UniverseKind | null>(null)
const shown = computed(() =>
  kind.value ? universe.filter((u) => u.kind === kind.value) : universe,
)
</script>

<template>
  <div class="page">
    <div class="container">
      <h1 v-reveal:lines class="page-title">L'univers étendu</h1>
      <p v-reveal="200" class="page-intro">
        Batman ne vit pas qu'au cinéma : séries, animation, films dérivés et jeux vidéo ont façonné
        le mythe tout autant.
      </p>

      <div class="chips" role="group" aria-label="Filtrer par type">
        <button type="button" class="chip" :aria-pressed="kind === null" @click="kind = null">
          Tout
        </button>
        <button
          v-for="k in universeKinds"
          :key="k"
          type="button"
          class="chip"
          :aria-pressed="kind === k"
          @click="kind = k"
        >
          {{ k }}
        </button>
      </div>

      <TransitionGroup tag="ul" name="list" class="grid">
        <li v-for="entry in shown" :key="entry.title" class="card">
          <p class="meta">
            <span class="kind">{{ entry.kind }}</span>
            <span class="muted">{{ entry.years }}</span>
          </p>
          <h3>{{ entry.title }}</h3>
          <p class="description">{{ entry.description }}</p>
        </li>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 13px;
}

.kind {
  color: var(--accent);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.description {
  margin-top: 0.5rem;
  font-size: 14px;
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
