import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { nextTick } from 'vue'
import { useFavoritesStore } from '../favorites'
import { useQuizStore } from '../quiz'
import { useVoteStore } from '../vote'
import { usePreferencesStore } from '../preferences'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('favoris', () => {
  it('ajoute, retire et sauvegarde dans localStorage', async () => {
    const fav = useFavoritesStore()
    fav.toggle('batman-1989')
    expect(fav.isFavorite('batman-1989')).toBe(true)
    await nextTick()
    expect(JSON.parse(localStorage.getItem('batman:favorites')!)).toEqual(['batman-1989'])
    fav.toggle('batman-1989')
    expect(fav.count).toBe(0)
  })
})

describe('quiz', () => {
  it('garde le meilleur score', () => {
    const quiz = useQuizStore()
    quiz.record(5)
    quiz.record(3)
    quiz.record(9)
    expect(quiz.bestScore).toBe(9)
    expect(quiz.attempts).toBe(3)
  })
})

describe('vote', () => {
  it('un seul vote, annulable', () => {
    const vote = useVoteStore()
    vote.vote('christian-bale')
    vote.vote('robert-pattinson')
    expect(vote.favoriteActor).toBe('robert-pattinson')
    vote.vote('robert-pattinson')
    expect(vote.favoriteActor).toBeNull()
  })
})

describe('préférences', () => {
  it('applique le thème sur la page', async () => {
    const prefs = usePreferencesStore()
    expect(document.documentElement.dataset.theme).toBe('red')
    prefs.toggleTheme()
    await nextTick()
    expect(document.documentElement.dataset.theme).toBe('classic')
  })
})
