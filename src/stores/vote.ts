import { defineStore } from 'pinia'
import { persistedRef } from '@/utils/storage'

/** Le vote « Mon Batman préféré » : un choix par navigateur, modifiable. */
export const useVoteStore = defineStore('vote', () => {
  const favoriteActor = persistedRef<string | null>('batman:vote', null)

  function vote(slug: string) {
    favoriteActor.value = favoriteActor.value === slug ? null : slug
  }

  return { favoriteActor, vote }
})
