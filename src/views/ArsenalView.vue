<script setup lang="ts">
import { batmobiles, gadgets } from '@/data/arsenal'
</script>

<template>
  <div class="page">
    <div class="container">
      <span v-reveal class="eyebrow">Wayne Enterprises · Division sciences appliquées</span>
      <h1 v-reveal:lines class="page-title">L'arsenal</h1>
      <p v-reveal="200" class="page-intro">
        Batman n'a pas de super-pouvoirs, mais il a Lucius Fox et une fortune quasi illimitée. Voici
        ses véhicules et ses outils les plus célèbres.
      </p>

      <h2 v-reveal class="section-title">Les Batmobiles</h2>
      <ol class="cars">
        <li v-for="car in batmobiles" :key="car.name" v-reveal class="car">
          <span class="year">{{ car.year }}</span>
          <div class="car-body">
            <h3>{{ car.name }}</h3>
            <p class="appears muted">{{ car.appearsIn }}</p>
          </div>
          <p class="car-text">{{ car.description }}</p>
        </li>
      </ol>

      <h2 v-reveal class="section-title">Les gadgets</h2>
      <ul class="grid">
        <li v-for="(g, i) in gadgets" :key="g.name" v-reveal="i * 50" class="card gadget">
          <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
          <h3>{{ g.name }}</h3>
          <p>{{ g.description }}</p>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.cars {
  border-top: 1px solid var(--color-border);
}

.car {
  display: grid;
  grid-template-columns: minmax(120px, 220px) 1fr 1.3fr;
  gap: 2rem;
  align-items: baseline;
  padding: 2.25rem 0;
  border-bottom: 1px solid var(--color-border);
}

.year {
  color: transparent;
  font-family: var(--font-display);
  font-size: clamp(56px, 7vw, 96px);
  line-height: 0.9;
  -webkit-text-stroke: 1px rgba(255, 255, 255, 0.35);
  transition:
    color 0.6s,
    -webkit-text-stroke-color 0.6s;
}

.car:hover .year {
  color: var(--color-white);
  -webkit-text-stroke-color: var(--color-white);
}

.car h3 {
  margin-bottom: 0.35rem;
  font-size: 15px;
}

.appears {
  font-size: 12px;
}

.car-text {
  font-size: 14px;
}

.num {
  display: block;
  margin-bottom: 2.5rem;
  color: var(--accent);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.15em;
}

.gadget p {
  font-size: 14px;
}

@media (max-width: 800px) {
  .car {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }
}
</style>
