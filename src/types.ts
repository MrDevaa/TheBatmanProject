export interface Film {
  slug: string
  title: string
  year: number
  director: string
  batman: string
  villains: string[]
  cast: string[]
  runtime: number // minutes
  synopsis: string
  poster: string
  trailerId?: string // identifiant YouTube, si connu
}

export type CharacterSide = 'allié' | 'ennemi'
export type ThreatLevel = 'Modérée' | 'Élevée' | 'Extrême'

export interface Character {
  slug: string
  name: string
  realName: string
  side: CharacterSide
  firstAppearance: string
  description: string
  symbol: string // glyphe affiché sur la carte
  color: string // couleur d'accent de la carte
  threat?: ThreatLevel // uniquement pour les ennemis
  status?: string
}

export interface Actor {
  slug: string
  name: string
  period: string
  startYear: number
  works: string[]
  note: string
}

export interface Batmobile {
  name: string
  year: number
  appearsIn: string
  description: string
}

export interface Gadget {
  name: string
  symbol: string
  description: string
}

export type UniverseKind = 'Série TV' | 'Animation' | 'Film' | 'Jeu vidéo'

export interface UniverseEntry {
  title: string
  years: string
  kind: UniverseKind
  description: string
}

export interface GothamLocation {
  slug: string
  name: string
  x: number // position sur la carte (viewBox 0..1000 x 0..640)
  y: number
  description: string
  linkedTo: string[]
}

export interface QuizQuestion {
  question: string
  options: string[]
  answer: number // index de la bonne réponse
  explanation: string
}

export type Theme = 'red' | 'classic'
