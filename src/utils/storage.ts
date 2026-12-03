import { ref, watch, type Ref } from 'vue'

/** Ref synchronisée avec localStorage (ignore les erreurs : mode privé, quota…). */
export function persistedRef<T>(key: string, initial: T): Ref<T> {
  let start = initial
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) start = JSON.parse(raw) as T
  } catch {
    // valeur illisible : on garde la valeur par défaut
  }
  const state = ref(start) as Ref<T>
  watch(
    state,
    (value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // stockage indisponible
      }
    },
    { deep: true },
  )
  return state
}
