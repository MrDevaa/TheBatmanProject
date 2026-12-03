<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { locations } from '@/data/gotham'
import { usePreferencesStore } from '@/stores/preferences'

const prefs = usePreferencesStore()
// Lieu ouvert d'emblée : celui du lien (?lieu=arkham, depuis la recherche) ou le premier.
const route = useRoute()
const fromQuery = () => locations.find((l) => l.slug === route.query.lieu)?.slug
const selectedSlug = ref(fromQuery() ?? locations[0]!.slug)
watch(
  () => route.query.lieu,
  () => {
    const slug = fromQuery()
    if (slug) selectedSlug.value = slug
  },
)
const selected = computed(() => locations.find((l) => l.slug === selectedSlug.value)!)

function select(slug: string) {
  selectedSlug.value = slug
  prefs.play('key')
}
</script>

<template>
  <div class="page">
    <div class="container">
      <h1 v-reveal:lines class="page-title">Carte de Gotham</h1>
      <p v-reveal="200" class="page-intro">
        Cliquez sur un lieu pour lire le rapport du Batcomputer. Carte imaginée pour le site, sans
        plan officiel.
      </p>

      <div class="layout">
        <svg class="map" viewBox="0 0 1000 640" role="group" aria-label="Carte de Gotham City">
          <defs>
            <pattern id="blocks" width="24" height="24" patternUnits="userSpaceOnUse">
              <rect width="18" height="18" x="3" y="3" rx="2" class="block" />
            </pattern>
          </defs>

          <!-- L'eau, l'île et la rivière -->
          <rect width="1000" height="640" class="water" />
          <path
            class="land"
            d="M60 80 Q200 20 420 50 T760 60 Q900 70 950 180 T930 420 Q880 600 640 610 T260 600 Q80 590 50 420 T60 80z"
          />
          <path
            class="land-blocks"
            d="M60 80 Q200 20 420 50 T760 60 Q900 70 950 180 T930 420 Q880 600 640 610 T260 600 Q80 590 50 420 T60 80z"
          />
          <path class="river" d="M300 40 C340 200 260 320 330 420 S420 560 380 640" />
          <path class="river" d="M690 40 C650 160 720 260 700 380 S760 520 820 640" />
          <!-- Ponts -->
          <line x1="250" y1="250" x2="360" y2="250" class="bridge" />
          <line x1="290" y1="470" x2="420" y2="470" class="bridge" />
          <line x1="640" y1="200" x2="740" y2="200" class="bridge" />
          <line x1="680" y1="420" x2="790" y2="420" class="bridge" />

          <g
            v-for="loc in locations"
            :key="loc.slug"
            class="spot"
            :class="{ active: loc.slug === selectedSlug }"
            role="button"
            tabindex="0"
            :aria-label="loc.name"
            :aria-pressed="loc.slug === selectedSlug"
            @click="select(loc.slug)"
            @keydown.enter.prevent="select(loc.slug)"
            @keydown.space.prevent="select(loc.slug)"
          >
            <circle :cx="loc.x" :cy="loc.y" r="22" class="pulse" />
            <circle :cx="loc.x" :cy="loc.y" r="9" class="dot" />
            <text :x="loc.x" :y="loc.y - 18" text-anchor="middle" class="label">
              {{ loc.name }}
            </text>
          </g>
        </svg>

        <aside class="report card" aria-live="polite">
          <p class="kicker">Rapport du Batcomputer</p>
          <h2>{{ selected.name }}</h2>
          <p>{{ selected.description }}</p>
          <p class="linked"><span>Personnes liées :</span> {{ selected.linkedTo.join(', ') }}</p>

          <ul class="list">
            <li v-for="loc in locations" :key="loc.slug">
              <button
                type="button"
                class="chip"
                :aria-pressed="loc.slug === selectedSlug"
                @click="select(loc.slug)"
              >
                {{ loc.name }}
              </button>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 1.5rem;
  align-items: start;
}

.map {
  width: 100%;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
}

.water {
  fill: #06090f;
}

.land {
  fill: #15151b;
  stroke: #2a2a33;
  stroke-width: 3;
}

.land-blocks {
  fill: url(#blocks);
  opacity: 0.5;
}

.block {
  fill: #1f1f27;
}

.river {
  fill: none;
  stroke: #06090f;
  stroke-width: 26;
  stroke-linecap: round;
}

.bridge {
  stroke: #3a3a45;
  stroke-width: 5;
}

.spot {
  cursor: pointer;
  outline: none;
}

.dot {
  fill: var(--accent);
  stroke: var(--color-black);
  stroke-width: 3;
  transition: r 0.2s;
}

.pulse {
  fill: var(--accent);
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
}

.spot.active .pulse,
.spot:hover .pulse,
.spot:focus-visible .pulse {
  animation: pulse 1.6s ease-out infinite;
}

.spot.active .dot,
.spot:focus-visible .dot {
  fill: var(--signal);
}

@keyframes pulse {
  from {
    opacity: 0.6;
    transform: scale(0.4);
  }
  to {
    opacity: 0;
    transform: scale(1.6);
  }
}

.label {
  fill: var(--color-light);
  font-family: var(--font-title);
  font-size: 14px;
  letter-spacing: 1px;
  paint-order: stroke;
  stroke: var(--color-black);
  stroke-width: 4px;
  pointer-events: none;
}

.spot.active .label {
  fill: var(--signal);
}

.kicker {
  color: var(--color-muted);
  font-size: 12px;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.report h2 {
  margin-bottom: 0.5rem;
  color: var(--accent);
  font-family: var(--font-title);
  font-size: 22px;
  font-weight: 400;
}

.linked {
  margin-top: 1rem;
  font-size: 14px;
}

.linked span {
  color: var(--accent);
  font-weight: 500;
}

.list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 1.5rem;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .label {
    display: none;
  }
}
</style>
