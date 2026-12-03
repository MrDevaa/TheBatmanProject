/*
 * Photos des personnages du tableau des ennemis.
 * Déposez une image nommée d'après le personnage dans src/assets/ennemis/
 * (ex. joker.webp, bane.jpg) : elle est prise en compte automatiquement.
 * Lancez « npm run images » pour convertir les JPG/PNG en WebP allégés.
 * Sans photo, un portrait « dossier » est dessiné à la place.
 */
const files = import.meta.glob<string>('@/assets/ennemis/*.{webp,jpg,jpeg,png,avif}', {
  eager: true,
  import: 'default',
})

export const portraits: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [
    path
      .split('/')
      .pop()!
      .replace(/\.\w+$/, ''),
    url,
  ]),
)

export interface PortraitCredit {
  actor: string
  film: string
  author: string
  license: string
  source: string
}

/**
 * Acteur, film et crédit de chaque photo (écrit par scripts/fetch-portraits.mjs).
 * Les licences Creative Commons imposent de citer l'auteur : il est affiché dans le dossier.
 */
import creditsJson from './portraitCredits.json'
export const credits: Record<string, PortraitCredit> = creditsJson
