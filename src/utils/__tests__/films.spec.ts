import { describe, it, expect } from 'vitest'
import { films } from '@/data/films'
import { filterFilms, wrapIndex, type FilmFilters } from '../films'
import { normalize, formatRuntime } from '../text'

const base: FilmFilters = {
  query: '',
  director: null,
  actor: null,
  favoritesOnly: false,
  favorites: [],
}

describe('filterFilms', () => {
  it('renvoie tous les films sans filtre', () => {
    expect(filterFilms(films, base)).toHaveLength(films.length)
  })

  it('cherche dans le casting et les ennemis, sans tenir compte des accents', () => {
    const joker = filterFilms(films, { ...base, query: 'joker' }).map((f) => f.year)
    expect(joker).toEqual([1989, 2008])
    expect(filterFilms(films, { ...base, query: 'epouvantail' })[0]?.title).toBe('Batman Begins')
  })

  it('filtre par réalisateur et par acteur', () => {
    expect(filterFilms(films, { ...base, director: 'Christopher Nolan' })).toHaveLength(3)
    expect(filterFilms(films, { ...base, actor: 'Ben Affleck' })).toHaveLength(3)
  })

  it('ne garde que les favoris si demandé', () => {
    const result = filterFilms(films, {
      ...base,
      favoritesOnly: true,
      favorites: ['the-batman-2022'],
    })
    expect(result.map((f) => f.slug)).toEqual(['the-batman-2022'])
  })
})

describe('text', () => {
  it('normalise les accents et la ponctuation', () => {
    expect(normalize("  L'Épouvantail ! ")).toBe('l epouvantail')
  })

  it('formate une durée', () => {
    expect(formatRuntime(176)).toBe('2 h 56')
    expect(formatRuntime(120)).toBe('2 h 00')
  })
})

describe('wrapIndex', () => {
  it('ramène un index négatif ou trop grand dans le tableau', () => {
    expect(wrapIndex(-1, 11)).toBe(10)
    expect(wrapIndex(11, 11)).toBe(0)
    expect(wrapIndex(4, 11)).toBe(4)
  })
})
