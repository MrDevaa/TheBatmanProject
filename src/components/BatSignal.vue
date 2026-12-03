<script setup lang="ts">
import { computed } from 'vue'
import { useScroll } from '@/composables/useScroll'
import { usePreferencesStore } from '@/stores/preferences'
import { scrollToTop } from '@/animations/smoothScroll'

// Un Bat-signal qui apparaît après 10 % de scroll et ramène en haut de la page.
const { percent } = useScroll()
const active = computed(() => percent.value >= 10)
const prefs = usePreferencesStore()

function backToTop() {
  prefs.play('whoosh')
  scrollToTop()
}
</script>

<template>
  <button
    type="button"
    class="bat-signal"
    :class="{ 'is-active': active }"
    :tabindex="active ? 0 : -1"
    aria-label="Retour en haut de la page"
    title="Retour en haut"
    @click="backToTop"
  >
    <svg viewBox="0 0 100 60" aria-hidden="true">
      <ellipse cx="50" cy="30" rx="48" ry="28" class="disc" />
      <path
        class="bat"
        d="M50 18c-2 0-3 3-4 5-2-1-3-3-3-6-4 3-11 4-17 3 4 3 6 8 5 13 3-2 7-2 9 1 2-2 6-2 8 0l2 6 2-6c2-2 6-2 8 0 2-3 6-3 9-1-1-5 1-10 5-13-6 1-13 0-17-3 0 3-1 5-3 6-1-2-2-5-4-5z"
      />
    </svg>
  </button>
</template>

<style scoped>
.bat-signal {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 50;
  width: 90px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  opacity: 0;
  transform: translateY(40px) scale(0.8);
  transition:
    opacity 0.6s,
    transform 0.6s;
  pointer-events: none;
  filter: drop-shadow(0 0 18px rgba(255, 224, 102, 0.55));
}

.bat-signal.is-active {
  opacity: 1;
  transform: none;
  pointer-events: auto;
}

.bat-signal:hover,
.bat-signal:focus-visible {
  filter: drop-shadow(0 0 28px rgba(255, 224, 102, 0.9));
}

.disc {
  fill: var(--signal);
}

.bat {
  fill: #111;
}

@media (max-width: 700px) {
  .bat-signal {
    width: 64px;
    right: 14px;
    bottom: 14px;
  }
}
</style>
