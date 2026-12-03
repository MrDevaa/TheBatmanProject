<script setup lang="ts">
import type { Character } from '@/types'

defineProps<{ character: Character }>()
</script>

<template>
  <article :id="character.slug" class="card character" :style="{ '--char-color': character.color }">
    <div class="emblem" aria-hidden="true">{{ character.symbol }}</div>
    <h3>{{ character.name }}</h3>
    <p class="real-name">{{ character.realName }}</p>

    <p v-if="character.threat" class="threat" :data-level="character.threat">
      Menace : {{ character.threat }}
    </p>

    <p class="description">{{ character.description }}</p>

    <dl>
      <dt>1re apparition</dt>
      <dd>{{ character.firstAppearance }}</dd>
      <template v-if="character.status">
        <dt>Statut</dt>
        <dd>{{ character.status }}</dd>
      </template>
    </dl>
  </article>
</template>

<style scoped>
.character {
  overflow: hidden;
  scroll-margin-top: 100px;
}

.character::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: var(--char-color);
}

.character:hover {
  border-color: var(--char-color);
  box-shadow: 0 10px 40px color-mix(in srgb, var(--char-color) 35%, transparent);
}

.emblem {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  margin-bottom: 1rem;
  border: 1px solid var(--char-color);
  border-radius: 50%;
  color: var(--char-color);
  font-family: var(--font-display);
  font-size: 32px;
  transition: transform 0.5s;
}

.character:hover .emblem {
  transform: rotateY(360deg);
}

.real-name {
  color: var(--color-muted);
  font-size: 14px;
}

.threat {
  display: inline-block;
  margin-top: 0.5rem;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.threat[data-level='Extrême'] {
  background: #f11712;
  color: #fff;
}

.threat[data-level='Élevée'] {
  background: #ff9f1a;
  color: #000;
}

.threat[data-level='Modérée'] {
  background: #ffe066;
  color: #000;
}

.description {
  margin: 0.75rem 0 1rem;
  font-size: 14px;
}

dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.25rem 0.75rem;
  font-size: 13px;
}

dt {
  color: var(--char-color);
  font-weight: 500;
}
</style>
