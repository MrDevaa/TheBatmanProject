import type { Character } from '@/types'
import type { Relation } from '@/data/network'

export interface NodePosition {
  slug: string
  x: number
  y: number
}

/**
 * Batman au centre, les alliés sur un cercle intérieur, les ennemis sur un cercle extérieur.
 * Coordonnées dans un viewBox de `size` x `size`.
 */
export function layoutNetwork(
  allies: Character[],
  villains: Character[],
  size = 1000,
): NodePosition[] {
  const c = size / 2
  const ring = (items: Character[], radius: number, offset: number) =>
    items.map((item, i) => {
      const angle = offset + (i / items.length) * Math.PI * 2
      return {
        slug: item.slug,
        x: Math.round(c + Math.cos(angle) * radius),
        y: Math.round(c + Math.sin(angle) * radius),
      }
    })

  const [center, ...others] = allies
  return [
    ...(center ? [{ slug: center.slug, x: c, y: c }] : []),
    ...ring(others, size * 0.2, -Math.PI / 2),
    ...ring(villains, size * 0.4, -Math.PI / 2 + Math.PI / villains.length),
  ]
}

/** Relations d'un personnage, et ses voisins directs. */
export function connectionsOf(slug: string, relations: readonly Relation[]) {
  const links = relations.filter((r) => r.from === slug || r.to === slug)
  const neighbours = new Set(links.map((r) => (r.from === slug ? r.to : r.from)))
  return { links, neighbours }
}

/** Lien légèrement courbé entre deux points (courbe de Bézier quadratique). */
export function curvedPath(a: NodePosition, b: NodePosition, bend = 0.12): string {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  return `M${a.x} ${a.y} Q${Math.round(mx - dy * bend)} ${Math.round(my + dx * bend)} ${b.x} ${b.y}`
}
