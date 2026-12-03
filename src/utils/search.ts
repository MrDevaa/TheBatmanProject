import { films } from '@/data/films'
import { allies, villains } from '@/data/characters'
import { actors } from '@/data/actors'
import { locations } from '@/data/gotham'
import { batmobiles, gadgets } from '@/data/arsenal'
import { universe } from '@/data/universe'
import { normalize } from './text'

export type SearchKind = 'Film' | 'Allié' | 'Ennemi' | 'Acteur' | 'Lieu' | 'Arsenal' | 'Univers'

export interface SearchEntry {
  kind: SearchKind
  title: string
  subtitle: string
  to: string
  keywords: string
}

/** Tout le contenu du site, sous une forme cherchable. */
export const searchIndex: SearchEntry[] = [
  ...films.map((f) => ({
    kind: 'Film' as const,
    title: f.title,
    subtitle: `${f.year} · ${f.director}`,
    to: `/films/${f.slug}`,
    keywords: [f.year, f.batman, ...f.cast, ...f.villains].join(' '),
  })),
  ...allies.map((c) => ({
    kind: 'Allié' as const,
    title: c.name,
    subtitle: c.realName,
    to: `/personnages#${c.slug}`,
    keywords: c.realName,
  })),
  ...villains.map((c) => ({
    kind: 'Ennemi' as const,
    title: c.name,
    subtitle: c.realName,
    to: `/ennemis?dossier=${c.slug}`,
    keywords: c.realName,
  })),
  ...actors.map((a) => ({
    kind: 'Acteur' as const,
    title: a.name,
    subtitle: a.period,
    to: '/acteurs',
    keywords: a.works.join(' '),
  })),
  ...locations.map((l) => ({
    kind: 'Lieu' as const,
    title: l.name,
    subtitle: 'Gotham City',
    to: `/gotham?lieu=${l.slug}`,
    keywords: l.linkedTo.join(' '),
  })),
  ...batmobiles.map((b) => ({
    kind: 'Arsenal' as const,
    title: b.name,
    subtitle: `${b.year} · ${b.appearsIn}`,
    to: '/arsenal',
    keywords: 'batmobile voiture',
  })),
  ...gadgets.map((g) => ({
    kind: 'Arsenal' as const,
    title: g.name,
    subtitle: 'Gadget',
    to: '/arsenal',
    keywords: 'gadget',
  })),
  ...universe.map((u) => ({
    kind: 'Univers' as const,
    title: u.title,
    subtitle: `${u.kind} · ${u.years}`,
    to: '/univers',
    keywords: u.kind,
  })),
]

/**
 * Cherche dans tout le site. Classement : titre qui commence par la recherche,
 * puis titre qui la contient, puis mots-clés (acteurs, ennemis…).
 */
export function searchAll(query: string, limit = 12, index = searchIndex): SearchEntry[] {
  const q = normalize(query)
  if (q.length < 2) return []
  const scored: { entry: SearchEntry; score: number }[] = []
  for (const entry of index) {
    const title = normalize(entry.title)
    const words = title.split(' ')
    let score = 0
    if (title.startsWith(q) || words.some((w) => w.startsWith(q))) score = 3
    else if (title.includes(q)) score = 2
    else if (normalize(`${entry.subtitle} ${entry.keywords}`).includes(q)) score = 1
    if (score) scored.push({ entry, score })
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.entry)
}
