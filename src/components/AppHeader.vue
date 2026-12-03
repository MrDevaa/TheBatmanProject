<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useScroll } from '@/composables/useScroll'
import SettingsMenu from './SettingsMenu.vue'
import SoundToggle from './SoundToggle.vue'
import MainMenu from './MainMenu.vue'
import BatEmblem from './BatEmblem.vue'

const { y } = useScroll()
const compact = computed(() => y.value > 60)
const menuOpen = ref(false)
const route = useRoute()

// Referme le menu à chaque changement de page.
watch(
  () => route.fullPath,
  () => (menuOpen.value = false),
)
</script>

<template>
  <header class="header" :class="{ 'is-compact': compact && !menuOpen }">
    <RouterLink to="/" class="brand" aria-label="Accueil">
      <BatEmblem class="emblem" />
      <span class="brand-text">The Batman</span>
    </RouterLink>

    <div class="tools">
      <SoundToggle />
      <SettingsMenu />
      <button
        type="button"
        class="menu-toggle"
        :aria-expanded="menuOpen"
        aria-controls="main-menu"
        @click="menuOpen = !menuOpen"
      >
        <span class="toggle-text">{{ menuOpen ? 'Fermer' : 'Menu' }}</span>
        <span class="lines" aria-hidden="true"><span /><span /></span>
      </button>
    </div>
  </header>

  <MainMenu v-model:open="menuOpen" />
</template>

<style scoped>
.header {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-height);
  padding: 0 clamp(1.25rem, 3vw, 2.5rem);
  transition:
    height 0.6s cubic-bezier(0.7, 0, 0.2, 1),
    background-color 0.6s;
}

.header.is-compact {
  height: var(--header-height-compact);
  background: rgba(8, 8, 8, 0.85);
  backdrop-filter: blur(10px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  color: var(--color-white);
  text-decoration: none;
}

.emblem {
  width: 44px;
  transition: color 0.4s;
}

.brand:hover .emblem {
  color: var(--accent);
}

.brand-text {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
}

.tools {
  display: flex;
  align-items: center;
  gap: clamp(0.75rem, 2vw, 2rem);
}

.menu-toggle {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 8px 0;
  border: 0;
  background: transparent;
  color: var(--color-white);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  cursor: pointer;
}

.lines {
  display: grid;
  gap: 6px;
  width: 28px;
}

.lines span {
  height: 1px;
  background: currentColor;
  transition: transform 0.5s cubic-bezier(0.7, 0, 0.2, 1);
}

.lines span:last-child {
  width: 60%;
  justify-self: end;
}

.menu-toggle:hover .lines span:last-child {
  width: 100%;
}

.menu-toggle[aria-expanded='true'] .lines span:first-child {
  transform: translateY(3.5px) rotate(45deg);
}

.menu-toggle[aria-expanded='true'] .lines span:last-child {
  width: 100%;
  transform: translateY(-3.5px) rotate(-45deg);
}

@media (max-width: 600px) {
  .brand-text,
  .toggle-text {
    display: none;
  }
}
</style>
