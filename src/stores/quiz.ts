import { defineStore } from 'pinia'
import { persistedRef } from '@/utils/storage'

export const useQuizStore = defineStore('quiz', () => {
  const bestScore = persistedRef<number | null>('batman:quiz-best', null)
  const attempts = persistedRef('batman:quiz-attempts', 0)

  function record(score: number) {
    attempts.value++
    if (bestScore.value === null || score > bestScore.value) bestScore.value = score
  }

  return { bestScore, attempts, record }
})
