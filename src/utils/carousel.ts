/**
 * Décalage circulaire d'un élément par rapport à l'élément central.
 * Ex. avec 11 éléments et current = 0 : index 1 -> 1, index 10 -> -1.
 */
export function circularOffset(index: number, current: number, length: number): number {
  let d = (((index - current) % length) + length) % length
  if (d > length / 2) d -= length
  return d
}

export function wrapIndex(index: number, length: number): number {
  return ((index % length) + length) % length
}
