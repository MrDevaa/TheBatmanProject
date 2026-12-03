import { describe, it, expect } from 'vitest'
import { searchAll, searchIndex } from '../search'

describe('recherche', () => {
  it('ignore les recherches trop courtes', () => {
    expect(searchAll('')).toEqual([])
    expect(searchAll('j')).toEqual([])
  })

  it('met en premier les titres qui commencent par la recherche', () => {
    const results = searchAll('joker')
    expect(results[0]?.title).toBe('Le Joker')
    expect(results.map((r) => r.kind)).toContain('Film') // films où apparaît le Joker
  })

  it('trouve par acteur, sans accents ni majuscules', () => {
    expect(searchAll('PATTINSON').map((r) => r.title)).toEqual(
      expect.arrayContaining(['The Batman', 'Robert Pattinson']),
    )
    expect(searchAll('epouvantail')[0]?.title).toBe("L'Épouvantail")
  })

  it('renvoie des liens vers les bonnes pages', () => {
    expect(searchAll('arkham').find((r) => r.kind === 'Lieu')?.to).toBe('/gotham?lieu=arkham')
    expect(searchAll('tumbler')[0]?.to).toBe('/arsenal')
  })

  it('respecte la limite', () => {
    expect(searchAll('batman', 5)).toHaveLength(5)
    expect(searchIndex.length).toBeGreaterThan(50)
  })
})
