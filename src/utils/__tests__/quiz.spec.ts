import { describe, it, expect } from 'vitest'
import { questions } from '@/data/quiz'
import { scoreQuiz, riddlerVerdict } from '../quiz'

describe('quiz', () => {
  it('chaque question a une bonne réponse valide', () => {
    for (const q of questions) {
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(q.options.length)
    }
  })

  it('compte les bonnes réponses', () => {
    const perfect = questions.map((q) => q.answer)
    expect(scoreQuiz(questions, perfect)).toBe(questions.length)
    expect(
      scoreQuiz(
        questions,
        questions.map(() => null),
      ),
    ).toBe(0)
  })

  it('le Sphinx a un verdict pour chaque score', () => {
    expect(riddlerVerdict(12, 12)).toMatch(/Impossible/)
    expect(riddlerVerdict(0, 12)).toMatch(/Zéro/)
  })
})
