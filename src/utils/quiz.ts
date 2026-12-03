import type { QuizQuestion } from '@/types'

export function scoreQuiz(questions: readonly QuizQuestion[], answers: readonly (number | null)[]) {
  return questions.reduce((score, q, i) => score + (answers[i] === q.answer ? 1 : 0), 0)
}

/** Verdict du Sphinx selon le pourcentage de bonnes réponses. */
export function riddlerVerdict(score: number, total: number): string {
  const ratio = total === 0 ? 0 : score / total
  if (ratio === 1)
    return 'Impossible… Tu as résolu toutes mes énigmes. Le plus grand détective du monde, vraiment ?'
  if (ratio >= 0.75) return 'Pas mal du tout. Batman lui-même serait impressionné. Presque.'
  if (ratio >= 0.5) return 'Correct, sans plus. Gotham a besoin de meilleurs détectives.'
  if (ratio > 0) return 'Riddle me this : comment peut-on en savoir si peu sur Gotham ?'
  return "Zéro. Même les hommes de main du Pingouin font mieux. Retourne à l'Asile d'Arkham."
}
