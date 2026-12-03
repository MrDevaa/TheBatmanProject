import { describe, it, expect } from 'vitest'
import { circularOffset, wrapIndex } from '../carousel'

describe('circularOffset', () => {
  it('donne 0 pour l’élément central', () => {
    expect(circularOffset(3, 3, 11)).toBe(0)
  })

  it('fait le tour du tableau dans les deux sens', () => {
    expect(circularOffset(10, 0, 11)).toBe(-1)
    expect(circularOffset(0, 10, 11)).toBe(1)
    expect(circularOffset(9, 0, 11)).toBe(-2)
  })

  it('reste entre -n/2 et n/2', () => {
    for (let i = 0; i < 11; i++) {
      const d = circularOffset(i, 5, 11)
      expect(Math.abs(d)).toBeLessThanOrEqual(5)
    }
  })
})

describe('wrapIndex', () => {
  it('ramène un index négatif ou trop grand dans le tableau', () => {
    expect(wrapIndex(-1, 11)).toBe(10)
    expect(wrapIndex(11, 11)).toBe(0)
    expect(wrapIndex(4, 11)).toBe(4)
  })
})
