import { defineStore } from 'pinia'
import { computed } from 'vue'
import { persistedRef } from '@/utils/storage'

export const useFavoritesStore = defineStore('favorites', () => {
  const slugs = persistedRef<string[]>('batman:favorites', [])
  const count = computed(() => slugs.value.length)

  function isFavorite(slug: string) {
    return slugs.value.includes(slug)
  }

  function toggle(slug: string) {
    slugs.value = isFavorite(slug) ? slugs.value.filter((s) => s !== slug) : [...slugs.value, slug]
  }

  return { slugs, count, isFavorite, toggle }
})
