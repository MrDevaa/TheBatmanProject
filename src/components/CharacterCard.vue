<script setup lang="ts">
import type { Character } from '@/types'
import BatEmblem from './BatEmblem.vue'

defineProps<{ character: Character }>()
</script>

<template>
  <article
    :id="character.slug"
    class="card character"
    :class="{ villain: character.side === 'ennemi' }"
  >
    <div class="top">
      <div class="emblem" aria-hidden="true">
        <BatEmblem v-if="character.slug === 'batman'" class="bat" />
        <span v-else>{{ character.symbol }}</span>
      </div>
      <p v-if="character.threat" class="threat" :data-level="character.threat">
        <span class="visually-hidden">Menace :</span> {{ character.threat }}
      </p>
    </div>

    <h3>{{ character.name }}</h3>
    <p class="real-name">{{ character.realName }}</p>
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
  display: flex;
  flex-direction: column;
  scroll-margin-top: 100px;
}

/* Fine ligne qui se dessine en haut de la carte au survol */
.character::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: var(--color-white);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.8s cubic-bezier(0.7, 0, 0.2, 1);
}

.villain::before {
  background: var(--accent);
}

.character:hover::before {
  transform: scaleX(1);
}

.top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.emblem {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border: 1px solid var(--color-border-strong);
  border-radius: 50%;
  color: var(--color-white);
  font-family: var(--font-display);
  font-size: 22px;
  letter-spacing: 0.05em;
  transition:
    background-color 0.5s,
    color 0.5s;
}

.villain .emblem {
  border-color: color-mix(in srgb, var(--accent) 60%, transparent);
}

.character:hover .emblem {
  background: var(--color-white);
  color: var(--color-black);
}

.villain:hover .emblem {
  background: var(--accent);
  color: var(--color-white);
}

.bat {
  width: 30px;
}

.threat {
  padding: 4px 10px;
  border: 1px solid var(--color-border-strong);
  color: var(--color-light);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
}

.threat[data-level='Extrême'] {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--color-white);
}

.threat[data-level='Modérée'] {
  border-color: var(--color-border);
  color: var(--color-muted);
}

.real-name {
  color: var(--color-muted);
  font-size: 13px;
}

.description {
  flex: 1;
  margin: 1.25rem 0 1.5rem;
  font-size: 14px;
}

dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.35rem 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
  font-size: 12px;
}

dt {
  color: var(--color-muted);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
</style>
