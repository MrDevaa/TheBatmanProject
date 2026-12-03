<script setup lang="ts">
import { computed, ref } from 'vue'
import { questions } from '@/data/quiz'
import { scoreQuiz, riddlerVerdict } from '@/utils/quiz'
import { useQuizStore } from '@/stores/quiz'
import { usePreferencesStore } from '@/stores/preferences'

const quiz = useQuizStore()
const prefs = usePreferencesStore()

const started = ref(false)
const step = ref(0)
const answers = ref<(number | null)[]>(questions.map(() => null))

const current = computed(() => questions[step.value]!)
const chosen = computed(() => answers.value[step.value] ?? null)
const finished = computed(() => step.value >= questions.length)
const score = computed(() => scoreQuiz(questions, answers.value))
const progress = computed(() =>
  Math.round((Math.min(step.value, questions.length) / questions.length) * 100),
)

function start() {
  answers.value = questions.map(() => null)
  step.value = 0
  started.value = true
}

function answer(index: number) {
  if (chosen.value !== null) return
  answers.value[step.value] = index
  prefs.play(index === current.value.answer ? 'success' : 'error')
}

function next() {
  step.value++
  if (finished.value) quiz.record(score.value)
}

function optionState(index: number) {
  if (chosen.value === null) return undefined
  if (index === current.value.answer) return 'correct'
  if (index === chosen.value) return 'wrong'
  return 'dim'
}
</script>

<template>
  <div class="page riddler">
    <div class="container narrow">
      <h1 v-reveal:lines class="page-title">Les énigmes du Sphinx</h1>

      <!-- Accueil -->
      <section v-if="!started" class="card intro">
        <p class="big-q" aria-hidden="true">?</p>
        <p>
          « Riddle me this… » Le Sphinx a préparé
          <strong>{{ questions.length }} énigmes</strong> sur l'univers de Batman. Prouvez que vous
          êtes le plus grand détective du monde.
        </p>
        <p v-if="quiz.bestScore !== null" class="muted">
          Votre meilleur score : {{ quiz.bestScore }}/{{ questions.length }} ({{
            quiz.attempts
          }}
          partie{{ quiz.attempts > 1 ? 's' : '' }})
        </p>
        <button type="button" class="btn btn-accent" @click="start">Relever le défi</button>
      </section>

      <!-- Résultat -->
      <section v-else-if="finished" class="card result" aria-live="polite">
        <p class="score">
          {{ score }}<span>/{{ questions.length }}</span>
        </p>
        <p class="verdict">« {{ riddlerVerdict(score, questions.length) }} »</p>
        <p class="muted">— Edward Nygma</p>
        <p class="muted best">Meilleur score : {{ quiz.bestScore }}/{{ questions.length }}</p>
        <button type="button" class="btn btn-accent" @click="start">Rejouer</button>
      </section>

      <!-- Question -->
      <section v-else class="card question" aria-live="polite">
        <div
          class="progress"
          role="progressbar"
          :aria-valuenow="progress"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <span :style="{ width: `${progress}%` }" />
        </div>
        <p class="muted">Énigme {{ step + 1 }} / {{ questions.length }}</p>
        <h2>{{ current.question }}</h2>

        <ul class="options">
          <li v-for="(option, i) in current.options" :key="option">
            <button
              type="button"
              class="option"
              :data-state="optionState(i)"
              :disabled="chosen !== null"
              @click="answer(i)"
            >
              {{ option }}
            </button>
          </li>
        </ul>

        <div v-if="chosen !== null" class="feedback">
          <p :class="chosen === current.answer ? 'good' : 'bad'">
            {{ chosen === current.answer ? 'Bonne réponse !' : 'Raté…' }}
            {{ current.explanation }}
          </p>
          <button type="button" class="btn" @click="next">
            {{ step + 1 < questions.length ? 'Énigme suivante →' : 'Voir mon score' }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* Le vert du Sphinx n'est utilisé que pour les détails (?, score, bonnes réponses). */
.riddler {
  --riddle: #39d353;
  background: radial-gradient(ellipse at top, rgba(57, 211, 83, 0.06), transparent 55%);
}

.narrow {
  max-width: 760px;
}

.card {
  margin-top: 3rem;
  padding: 3rem;
  border: 1px solid var(--color-border);
}

.card:hover {
  background: var(--color-black);
}

.intro,
.result {
  text-align: center;
}

.intro p {
  margin-bottom: 1.25rem;
}

.intro strong {
  color: var(--riddle);
}

.big-q {
  color: var(--riddle);
  font-family: var(--font-display);
  font-size: 120px;
  line-height: 1;
  text-shadow: 0 0 30px rgba(57, 211, 83, 0.6);
}

.progress {
  height: 2px;
  margin-bottom: 1rem;
  border-radius: 0;
  background: var(--color-border);
  overflow: hidden;
}

.progress span {
  display: block;
  height: 100%;
  background: var(--riddle);
  transition: width 0.4s;
}

.question h2 {
  margin: 0.5rem 0 1.5rem;
  font-size: 24px;
  font-weight: 300;
  text-transform: none;
  letter-spacing: 0.02em;
}

.options {
  display: grid;
  gap: 0.75rem;
}

.option {
  width: 100%;
  padding: 0.9rem 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: 0;
  background: var(--color-black);
  color: var(--color-white);
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
}

.option:not(:disabled):hover {
  border-color: var(--riddle);
  transform: translateX(4px);
}

.option:disabled {
  cursor: default;
}

.option[data-state='correct'] {
  border-color: var(--riddle);
  background: rgba(57, 211, 83, 0.15);
}

.option[data-state='wrong'] {
  border-color: #f11712;
  background: rgba(241, 23, 18, 0.15);
}

.option[data-state='dim'] {
  opacity: 0.45;
}

.feedback {
  margin-top: 1.5rem;
}

.feedback p {
  margin-bottom: 1rem;
}

.good {
  color: var(--riddle);
}

.bad {
  color: #ff6b66;
}

.score {
  color: var(--riddle);
  font-family: var(--font-display);
  font-size: 110px;
  line-height: 1;
}

.score span {
  color: var(--color-muted);
  font-size: 50px;
}

.verdict {
  margin: 1rem 0 0.25rem;
  font-size: 20px;
  font-style: italic;
}

.best {
  margin: 1rem 0 1.5rem;
}
</style>
