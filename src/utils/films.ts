import type { Film } from '@/types'
import { normalize } from './text'

export interface FilmFilters {
  query: string
  director: string | null
  actor: string | null
  favoritesOnly: boolean
  favorites: readonly string[]
}

/** Recherche dans le titre, le casting, le réalisateur et les ennemis. */
export function filterFilms(films: readonly Film[], filters: FilmFilters): Film[] {
  const q = normalize(filters.query)
  return films.filter((film) => {
    if (filters.director && film.director !== filters.director) return false
    if (filters.actor && film.batman !== filters.actor) return false
    if (filters.favoritesOnly && !filters.favorites.includes(film.slug)) return false
    if (!q) return true
    const haystack = normalize(
      [film.title, String(film.year), film.director, ...film.cast, ...film.villains].join(' '),
    )
    return haystack.includes(q)
  })
}
