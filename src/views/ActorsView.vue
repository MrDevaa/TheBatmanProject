<script setup lang="ts">
import { computed } from 'vue'
import { actors } from '@/data/actors'
import { useVoteStore } from '@/stores/vote'
import { usePreferencesStore } from '@/stores/preferences'

const voteStore = useVoteStore()
const prefs = usePreferencesStore()
const chosen = computed(() => actors.find((a) => a.slug === voteStore.favoriteActor))

function vote(slug: string) {
  voteStore.vote(slug)
  prefs.play('success')
}
</script>

<template>
  <div class="page">
    <div class="container">
      <h1 v-reveal:lines class="page-title">Les acteurs de Batman</h1>
      <p v-reveal="200" class="page-intro">
        Plus de 80 ans de Chevalier Noir à l'écran, en prises de vues réelles. Et vous, quel est
        votre Batman préféré ?
      </p>

      <p class="vote-result" aria-live="polite">
        <template v-if="chosen">
          Votre Batman préféré : <strong>{{ chosen.name }}</strong> ({{ chosen.period }})
        </template>
        <template v-else>Vous n'avez pas encore voté.</template>
        <span class="muted"> Votre vote est enregistré uniquement dans votre navigateur.</span>
      </p>

      <ol class="timeline">
        <li v-for="(actor, i) in actors" :key="actor.slug" v-reveal="i * 40" class="entry">
          <span class="year">{{ actor.startYear }}</span>
          <div class="card" :class="{ chosen: voteStore.favoriteActor === actor.slug }">
            <h2>{{ actor.name }}</h2>
            <p class="muted">{{ actor.period }}</p>
            <p>{{ actor.note }}</p>
            <ul class="works">
              <li v-for="w in actor.works" :key="w">{{ w }}</li>
            </ul>
            <button
              type="button"
              class="chip"
              :aria-pressed="voteStore.favoriteActor === actor.slug"
              @click="vote(actor.slug)"
            >
              {{ voteStore.favoriteActor === actor.slug ? '★ Mon Batman préféré' : '☆ Voter' }}
            </button>
          </div>
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
.vote-result {
  margin-bottom: 2.5rem;
  padding: 1rem 1.25rem;
  border-left: 4px solid var(--accent);
  background: var(--color-panel);
}

.vote-result strong {
  color: var(--accent);
}

.vote-result .muted {
  display: block;
  font-size: 13px;
}

.timeline {
  position: relative;
  list-style: none;
  padding-left: 110px;
}

.timeline::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 80px;
  width: 2px;
  background: linear-gradient(var(--accent), transparent);
}

.entry {
  position: relative;
  margin-bottom: 1.5rem;
}

.entry::before {
  content: '';
  position: absolute;
  top: 18px;
  left: -36px;
  width: 14px;
  height: 14px;
  border: 2px solid var(--accent);
  border-radius: 50%;
  background: var(--color-black);
}

.year {
  position: absolute;
  top: 8px;
  left: -110px;
  width: 60px;
  color: var(--accent);
  font-family: var(--font-display);
  font-size: 28px;
  text-align: right;
}

.card h2 {
  font-family: var(--font-title);
  font-size: 18px;
  font-weight: 400;
}

.card.chosen {
  border-color: var(--accent);
  box-shadow: 0 0 30px var(--accent-soft);
}

.works {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin: 0.75rem 0 1rem;
}

.works li {
  padding: 2px 10px;
  border-radius: 6px;
  background: var(--color-border);
  font-size: 12px;
}

@media (max-width: 600px) {
  .timeline {
    padding-left: 28px;
  }

  .timeline::before {
    left: 6px;
  }

  .entry::before {
    left: -28px;
  }

  .year {
    position: static;
    display: block;
    width: auto;
    text-align: left;
  }
}
</style>
