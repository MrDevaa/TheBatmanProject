<script setup lang="ts">
import { computed } from 'vue'
import { useFavoritesStore } from '@/stores/favorites'
import { usePreferencesStore } from '@/stores/preferences'

const props = defineProps<{ slug: string; title: string }>()
const favorites = useFavoritesStore()
const prefs = usePreferencesStore()
const active = computed(() => favorites.isFavorite(props.slug))

function toggle() {
  favorites.toggle(props.slug)
  prefs.play(active.value ? 'success' : 'key')
}
</script>

<template>
  <button
    type="button"
    class="fav"
    :class="{ active }"
    :aria-pressed="active"
    :aria-label="active ? `Retirer ${title} des favoris` : `Ajouter ${title} aux favoris`"
    :title="active ? 'Retirer des favoris' : 'Ajouter aux favoris'"
    @click.stop.prevent="toggle"
  >
    <svg viewBox="0 0 64 40" aria-hidden="true">
      <path
        d="M32 8c-2 0-3 4-4 6-3-1-4-4-4-8-5 4-14 6-22 4 6 4 8 11 7 18 4-3 9-3 12 1 3-3 8-3 11 0l2 7 2-7c3-3 8-3 11 0 3-4 8-4 12-1-1-7 1-14 7-18-8 2-17 0-22-4 0 4-1 7-4 8-1-2-2-6-4-6z"
      />
    </svg>
  </button>
</template>

<style scoped>
.fav {
  display: inline-grid;
  place-items: center;
  width: 40px;
  height: 32px;
  padding: 4px;
  border: 0;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.5);
  cursor: pointer;
  transition: transform 0.2s;
}

.fav:hover {
  transform: scale(1.1);
}

.fav svg {
  width: 100%;
  fill: transparent;
  stroke: var(--color-white);
  stroke-width: 3;
  transition: fill 0.2s;
}

.fav.active svg {
  fill: var(--accent);
  stroke: var(--accent);
}
</style>
