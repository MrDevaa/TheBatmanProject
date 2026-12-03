import { describe, it, expect } from 'vitest'
import { allies, villains, characters } from '@/data/characters'
import { relations } from '@/data/network'
import { layoutNetwork, connectionsOf, curvedPath } from '../network'

describe('réseau', () => {
  it('chaque relation pointe vers des personnages existants', () => {
    const slugs = new Set(characters.map((c) => c.slug))
    for (const r of relations) {
      expect(slugs.has(r.from), r.from).toBe(true)
      expect(slugs.has(r.to), r.to).toBe(true)
    }
  })

  it('place Batman au centre et tous les personnages dans le cadre', () => {
    const nodes = layoutNetwork(allies, villains, 1000)
    expect(nodes).toHaveLength(characters.length)
    expect(nodes[0]).toEqual({ slug: 'batman', x: 500, y: 500 })
    for (const n of nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0)
      expect(n.x).toBeLessThanOrEqual(1000)
      expect(n.y).toBeGreaterThanOrEqual(0)
      expect(n.y).toBeLessThanOrEqual(1000)
    }
  })

  it('trouve les voisins d’un personnage', () => {
    const { neighbours } = connectionsOf('harley-quinn', relations)
    expect([...neighbours].sort()).toEqual(['joker', 'poison-ivy'])
  })

  it('trace un chemin SVG', () => {
    expect(curvedPath({ slug: 'a', x: 0, y: 0 }, { slug: 'b', x: 100, y: 0 })).toMatch(
      /^M0 0 Q50 12 100 0$/,
    )
  })
})
