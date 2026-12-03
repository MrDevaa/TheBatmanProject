<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { usePreferencesStore } from '@/stores/preferences'

// Bouton son : des barres qui ondulent quand l'ambiance de Gotham joue.
const prefs = usePreferencesStore()
const { sound } = storeToRefs(prefs)
</script>

<template>
  <button
    type="button"
    class="sound"
    :class="{ on: sound }"
    :aria-pressed="sound"
    :title="sound ? 'Couper le son' : 'Activer le son de Gotham'"
    @click="prefs.toggleSound()"
  >
    <span class="bars" aria-hidden="true">
      <span v-for="i in 5" :key="i" :style="{ animationDelay: `${i * -0.17}s` }" />
    </span>
    <span class="text">Son {{ sound ? 'on' : 'off' }}</span>
  </button>
</template>

<style scoped>
.sound {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 8px 4px;
  border: 0;
  background: transparent;
  color: var(--color-white);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
  cursor: pointer;
}

.bars {
  display: flex;
  align-items: center;
  gap: 2px;
  height: 14px;
}

.bars span {
  width: 1px;
  height: 2px;
  background: currentColor;
  transition: height 0.4s;
}

.on .bars span {
  height: 14px;
  animation: wave 0.9s ease-in-out infinite alternate;
}

@keyframes wave {
  from {
    transform: scaleY(0.15);
  }
  to {
    transform: scaleY(1);
  }
}

@media (max-width: 600px) {
  .text {
    display: none;
  }
}
</style>
