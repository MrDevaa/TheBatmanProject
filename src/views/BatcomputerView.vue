<script setup lang="ts">
import { nextTick, ref, useTemplateRef, onMounted } from 'vue'
import { runCommand } from '@/utils/batcomputer'
import { usePreferencesStore } from '@/stores/preferences'

interface Line {
  id: number
  text: string
  kind: 'input' | 'output' | 'error' | 'system'
}

const prefs = usePreferencesStore()
const input = ref('')
const alarm = ref(false)
const history: string[] = []
let historyIndex = -1
let nextId = 0

const screen = useTemplateRef<HTMLElement>('screen')
const field = useTemplateRef<HTMLInputElement>('field')

const lines = ref<Line[]>([
  { id: nextId++, kind: 'system', text: 'BATCOMPUTER v5.0 — WAYNE ENTERPRISES' },
  { id: nextId++, kind: 'system', text: 'Connexion sécurisée établie. Bienvenue, Maître Bruce.' },
  { id: nextId++, kind: 'system', text: 'Tapez « aide » pour la liste des commandes.' },
])

const suggestions = [
  'aide',
  'liste ennemis',
  'dossier joker',
  'film dark knight',
  'lieu arkham',
  'signal',
]

function push(text: string, kind: Line['kind']) {
  lines.value.push({ id: nextId++, text, kind })
}

async function submit(command = input.value) {
  const trimmed = command.trim()
  input.value = ''
  if (!trimmed) return
  history.unshift(trimmed)
  historyIndex = -1
  push(`> ${trimmed}`, 'input')

  const result = runCommand(trimmed)
  if (result.clear) lines.value = []
  for (const text of result.lines) push(text, result.effect === 'error' ? 'error' : 'output')

  if (result.effect === 'alarm') {
    alarm.value = true
    prefs.play('alarm')
    setTimeout(() => (alarm.value = false), 1500)
  } else if (result.effect === 'error') {
    prefs.play('error')
  } else {
    prefs.play('key')
  }

  await nextTick()
  screen.value?.scrollTo({ top: screen.value.scrollHeight })
  field.value?.focus()
}

function browseHistory(step: number) {
  if (!history.length) return
  historyIndex = Math.max(-1, Math.min(history.length - 1, historyIndex + step))
  input.value = historyIndex === -1 ? '' : history[historyIndex]!
}

onMounted(() => field.value?.focus({ preventScroll: true }))
</script>

<template>
  <div class="page">
    <div class="container">
      <h1 v-reveal:lines class="page-title">Batcomputer</h1>
      <p v-reveal="200" class="page-intro">
        Le terminal de la Batcave. Consultez les dossiers des criminels, les films et les lieux de
        Gotham. Les flèches ↑ et ↓ rappellent les commandes précédentes.
      </p>

      <div class="terminal" :class="{ alarm }" @click="field?.focus()">
        <div
          ref="screen"
          class="screen"
          role="log"
          aria-live="polite"
          aria-label="Sortie du Batcomputer"
        >
          <p v-for="line in lines" :key="line.id" :class="line.kind">{{ line.text || ' ' }}</p>
        </div>
        <form class="prompt" @submit.prevent="submit()">
          <label for="bat-input" class="sign">&gt;</label>
          <input
            id="bat-input"
            ref="field"
            v-model="input"
            type="text"
            autocomplete="off"
            spellcheck="false"
            aria-label="Commande"
            @keydown.up.prevent="browseHistory(1)"
            @keydown.down.prevent="browseHistory(-1)"
          />
        </form>
      </div>

      <div class="suggestions" aria-label="Exemples de commandes">
        <span class="muted">Essayez :</span>
        <button v-for="s in suggestions" :key="s" type="button" class="chip" @click="submit(s)">
          {{ s }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.terminal {
  --term: #39ff88;
  display: flex;
  flex-direction: column;
  height: 520px;
  border: 1px solid #1d3b2a;
  border-radius: var(--radius);
  background:
    repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.25) 0 1px, transparent 1px 3px),
    radial-gradient(ellipse at center, #06140c, #010402);
  box-shadow:
    0 0 40px rgba(57, 255, 136, 0.12),
    inset 0 0 60px rgba(0, 0, 0, 0.8);
  color: var(--term);
  font-family: 'Courier New', ui-monospace, monospace;
  font-size: 15px;
  text-shadow: 0 0 6px rgba(57, 255, 136, 0.6);
  cursor: text;
  transition:
    box-shadow 0.2s,
    border-color 0.2s;
}

.terminal.alarm {
  border-color: var(--signal);
  box-shadow: 0 0 80px rgba(255, 224, 102, 0.5);
  animation: flash 0.5s steps(2) 3;
}

@keyframes flash {
  50% {
    background-color: rgba(255, 224, 102, 0.12);
  }
}

.screen {
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem;
  white-space: pre-wrap;
}

.screen p {
  line-height: 1.5;
}

.system {
  color: #9dffc6;
}

.input {
  color: var(--color-white);
}

.error {
  color: #ff5f56;
  text-shadow: 0 0 6px rgba(255, 95, 86, 0.6);
}

.prompt {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid #1d3b2a;
}

.prompt input {
  flex: 1;
  border: 0;
  background: transparent;
  color: var(--term);
  font: inherit;
  caret-color: var(--term);
  outline: none;
}

.suggestions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  font-size: 14px;
}

.suggestions .chip {
  font-family: 'Courier New', ui-monospace, monospace;
}
</style>
