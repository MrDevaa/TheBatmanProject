/* Logique du tableau des ennemis : liens à angle droit, zoom, textes avec liens. Sans DOM. */

export interface Point {
  x: number
  y: number
}

export interface View {
  x: number // translation de l'écran, en pixels
  y: number
  scale: number
}

export interface Size {
  width: number
  height: number
}

/** Taille d'une carte (portrait) dans le monde du tableau. */
export const CARD = { width: 112, height: 148 }

/**
 * Lien à angle droit entre deux cartes, de centre à centre.
 * Si l'écart est surtout horizontal, le lien part sur le côté ; sinon par le haut ou le bas.
 * `route` force le sens (h : par les côtés, v : par le haut ou le bas) pour éviter un portrait.
 * Renvoie le tracé SVG et l'endroit où poser son étiquette.
 */
export function elbowPath(from: Point, to: Point, card: Size = CARD, route?: 'h' | 'v') {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const hw = card.width / 2
  const hh = card.height / 2
  // Les noms sont sous les portraits : on part un peu plus bas vers le bas.
  const below = hh + 44
  const horizontal = route ? route === 'h' : Math.abs(dx) > Math.abs(dy)
  if (horizontal) {
    const sx = from.x + Math.sign(dx) * hw
    const ex = to.x - Math.sign(dx) * hw
    const midX = Math.round((sx + ex) / 2)
    return {
      d: `M${sx},${from.y} H${midX} V${to.y} H${ex}`,
      // étiquette à côté du segment vertical
      mid: { x: midX + 10, y: (from.y + to.y) / 2 },
      anchor: 'start' as const,
    }
  }
  const sy = from.y + (dy > 0 ? below : -hh)
  const ey = to.y - (dy > 0 ? hh : -below)
  const midY = Math.round((sy + ey) / 2)
  return {
    d: `M${from.x},${sy} V${midY} H${to.x} V${ey}`,
    // étiquette au-dessus du segment horizontal
    mid: { x: (from.x + to.x) / 2, y: midY - 8 },
    anchor: 'middle' as const,
  }
}

/**
 * Vue qui fait tenir tout le tableau dans l'écran, centrée, avec une marge.
 * `top` réserve de la place en haut (titre de la page).
 */
export function fitView(world: Size, screen: Size, padding = 48, top = padding): View {
  const height = screen.height - top - padding
  const scale = Math.min((screen.width - padding * 2) / world.width, height / world.height)
  return {
    scale,
    x: (screen.width - world.width * scale) / 2,
    y: top + (height - world.height * scale) / 2,
  }
}

/** Zoome d'un facteur en gardant fixe le point de l'écran (px, py), dans les limites données. */
export function zoomAt(
  view: View,
  factor: number,
  px: number,
  py: number,
  min: number,
  max: number,
) {
  const scale = Math.min(max, Math.max(min, view.scale * factor))
  const k = scale / view.scale
  return { scale, x: px - (px - view.x) * k, y: py - (py - view.y) * k }
}

/** Vue centrée sur un point du monde, à l'échelle donnée. */
export function centerOn(point: Point, screen: Size, scale: number): View {
  return { scale, x: screen.width / 2 - point.x * scale, y: screen.height / 2 - point.y * scale }
}

export type BioSegment = { text: string; slug?: string }

/**
 * Découpe une biographie où les personnages liés s'écrivent {slug|texte affiché}.
 * Exemple : "Fille de {ras-al-ghul|Ra's al Ghul}." → texte, lien, texte.
 */
export function parseBio(bio: string): BioSegment[] {
  const segments: BioSegment[] = []
  const pattern = /\{([a-z0-9-]+)\|([^}]+)\}/g
  let last = 0
  for (const match of bio.matchAll(pattern)) {
    if (match.index > last) segments.push({ text: bio.slice(last, match.index) })
    segments.push({ slug: match[1]!, text: match[2]! })
    last = match.index + match[0].length
  }
  if (last < bio.length) segments.push({ text: bio.slice(last) })
  return segments
}

/** Année extraite d'une première apparition, ex. "Batman #1 (1940)" → "1940". */
export function yearOf(firstAppearance: string): string {
  return firstAppearance.match(/(1[89]|20)\d{2}/)?.[0] ?? '—'
}
