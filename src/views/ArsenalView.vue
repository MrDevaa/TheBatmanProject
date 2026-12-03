<script setup lang="ts">
import { batmobiles, gadgets } from '@/data/arsenal'
</script>

<template>
  <div class="page">
    <div class="container">
      <h1 v-reveal:lines class="page-title">L'arsenal</h1>
      <p v-reveal="200" class="page-intro">
        Batman n'a pas de super-pouvoirs, mais il a Lucius Fox et une fortune quasi illimitée. Voici
        ses véhicules et ses outils les plus célèbres.
      </p>

      <h2 class="section-title">Les Batmobiles</h2>
      <ol class="batmobiles">
        <li v-for="(car, i) in batmobiles" :key="car.name" v-reveal="i * 60" class="card car">
          <span class="year">{{ car.year }}</span>
          <h3>{{ car.name }}</h3>
          <p class="muted">{{ car.appearsIn }}</p>
          <p>{{ car.description }}</p>
        </li>
      </ol>

      <h2 class="section-title">Les gadgets</h2>
      <ul class="grid">
        <li v-for="(g, i) in gadgets" :key="g.name" v-reveal="i * 50" class="card gadget">
          <span class="symbol" aria-hidden="true">{{ g.symbol }}</span>
          <h3>{{ g.name }}</h3>
          <p>{{ g.description }}</p>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.batmobiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
  list-style: none;
}

.car {
  overflow: hidden;
}

.year {
  position: absolute;
  top: -10px;
  right: 10px;
  color: var(--accent);
  font-family: var(--font-display);
  font-size: 80px;
  opacity: 0.15;
  pointer-events: none;
}

.car p:last-child {
  margin-top: 0.5rem;
  font-size: 14px;
}

.symbol {
  display: block;
  margin-bottom: 0.5rem;
  color: var(--accent);
  font-size: 32px;
}

.gadget p {
  font-size: 14px;
}
</style>
