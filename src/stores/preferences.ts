import { defineStore } from 'pinia'
import { watchEffect } from 'vue'
import type { Theme } from '@/types'
import { persistedRef } from '@/utils/storage'
import { sounds, setAmbient, resumeAudioOnGesture, type SoundName } from '@/utils/sound'

export const usePreferencesStore = defineStore('preferences', () => {
  const theme = persistedRef<Theme>('batman:theme', 'red')
  const customCursor = persistedRef('batman:cursor', true)
  const sound = persistedRef('batman:sound', false) // coupé par défaut
  const cookiesAccepted = persistedRef('batman:cookies', false)

  watchEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme.value
    root.classList.toggle('custom-cursor', customCursor.value)
  })

  // Son déjà activé lors d'une visite précédente : on attend le premier geste.
  if (sound.value) resumeAudioOnGesture(() => sound.value && setAmbient(true))

  function toggleTheme() {
    theme.value = theme.value === 'red' ? 'classic' : 'red'
    play('whoosh')
  }

  function toggleSound() {
    sound.value = !sound.value
    setAmbient(sound.value)
  }

  function play(name: SoundName) {
    if (sound.value) sounds[name]()
  }

  return { theme, customCursor, sound, cookiesAccepted, toggleTheme, toggleSound, play }
})
