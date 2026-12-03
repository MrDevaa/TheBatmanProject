<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, useTemplateRef } from 'vue'
import { storeToRefs } from 'pinia'
import { usePreferencesStore } from '@/stores/preferences'

const prefs = usePreferencesStore()
const { theme, customCursor } = storeToRefs(prefs)
const open = ref(false)
const root = useTemplateRef<HTMLElement>('root')

function onDocumentClick(event: MouseEvent) {
  if (open.value && root.value && !root.value.contains(event.target as Node)) open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="root" class="settings">
    <button
      type="button"
      class="trigger"
      :aria-expanded="open"
      aria-controls="settings-panel"
      @click="open = !open"
    >
      <span class="dot" aria-hidden="true" />
      <span class="text">Réglages</span>
    </button>

    <Transition name="drop">
      <div v-if="open" id="settings-panel" class="panel">
        <p class="eyebrow">Réglages de la Batcave</p>

        <div class="row">
          <span>Ambiance</span>
          <button type="button" class="switch-theme" @click="prefs.toggleTheme()">
            <span :class="{ active: theme === 'red' }">The Batman</span>
            <span :class="{ active: theme === 'classic' }">Classique</span>
          </button>
        </div>

        <label class="row">
          <span>Curseur personnalisé</span>
          <input v-model="customCursor" type="checkbox" role="switch" />
        </label>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.settings {
  position: relative;
}

.trigger {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 8px 0;
  border: 0;
  background: transparent;
  color: var(--color-white);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
  cursor: pointer;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 10px var(--accent);
}

.panel {
  position: absolute;
  top: calc(100% + 14px);
  right: 0;
  width: 300px;
  padding: 1.25rem 1.5rem;
  border: 1px solid var(--color-border);
  background: var(--color-black);
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 0;
  font-size: 12px;
  letter-spacing: 0.05em;
  cursor: pointer;
}

.row + .row {
  border-top: 1px solid var(--color-border);
}

input[type='checkbox'] {
  width: 16px;
  height: 16px;
  accent-color: var(--accent);
}

.switch-theme {
  display: flex;
  border: 1px solid var(--color-border);
  background: transparent;
  cursor: pointer;
}

.switch-theme span {
  padding: 4px 10px;
  color: var(--color-muted);
  font-size: 9px;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.switch-theme span.active {
  background: var(--color-white);
  color: var(--color-black);
  font-weight: 500;
}

.drop-enter-active,
.drop-leave-active {
  transition:
    opacity 0.3s,
    transform 0.3s;
}

.drop-enter-from,
.drop-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 600px) {
  .text {
    display: none;
  }
}
</style>
