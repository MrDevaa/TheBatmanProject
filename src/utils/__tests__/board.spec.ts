import { describe, it, expect } from 'vitest'
import { elbowPath, fitView, zoomAt, centerOn, parseBio, yearOf } from '../board'
import { boardNodes, boardLinks } from '@/data/rogues'

const card = { width: 100, height: 100 }

describe('tableau des ennemis', () => {
  it('trace un lien horizontal depuis le côté des cartes', () => {
    const { d } = elbowPath({ x: 0, y: 0 }, { x: 400, y: 100 }, card)
    expect(d).toBe('M50,0 H200 V100 H350')
  })

  it('trace un lien vertical depuis le bas (sous le nom) vers le haut de la cible', () => {
    const { d } = elbowPath({ x: 0, y: 0 }, { x: 50, y: 500 }, card)
    expect(d).toBe('M0,94 V272 H50 V450')
  })

  it('fait tenir le tableau dans l’écran', () => {
    const view = fitView({ width: 2000, height: 1000 }, { width: 1000, height: 800 }, 0)
    expect(view.scale).toBe(0.5)
    expect(view.y).toBe(150) // centré verticalement
  })

  it('zoome sous le curseur, dans les limites', () => {
    const view = zoomAt({ x: 0, y: 0, scale: 1 }, 2, 100, 100, 0.5, 3)
    expect(view).toEqual({ scale: 2, x: -100, y: -100 }) // le point (100,100) ne bouge pas
    expect(zoomAt(view, 10, 0, 0, 0.5, 3).scale).toBe(3)
  })

  it('centre la vue sur un point', () => {
    expect(centerOn({ x: 100, y: 100 }, { width: 800, height: 600 }, 2)).toEqual({
      scale: 2,
      x: 200,
      y: 100,
    })
  })

  it('découpe une biographie avec liens', () => {
    expect(parseBio("Fille de {ras-al-ghul|Ra's al Ghul}, rivale.")).toEqual([
      { text: 'Fille de ' },
      { slug: 'ras-al-ghul', text: "Ra's al Ghul" },
      { text: ', rivale.' },
    ])
  })

  it('extrait l’année de première apparition', () => {
    expect(yearOf('Batman #1 (1940)')).toBe('1940')
    expect(yearOf('Inconnue')).toBe('—')
  })

  it('a des données cohérentes : liens et mentions pointent vers des personnages du tableau', () => {
    const slugs = new Set(boardNodes.map((n) => n.slug))
    expect(slugs.size).toBe(boardNodes.length)
    for (const l of boardLinks) {
      expect(slugs.has(l.from), l.from).toBe(true)
      expect(slugs.has(l.to), l.to).toBe(true)
    }
    for (const n of boardNodes) {
      for (const s of parseBio(n.bio)) if (s.slug) expect(slugs.has(s.slug), s.slug).toBe(true)
    }
  })
})
