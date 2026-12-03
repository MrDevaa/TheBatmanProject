export type RelationKind = 'famille' | 'allié' | 'amour' | 'complice' | 'rupture' | 'ennemi'

export interface Relation {
  from: string // slug du personnage (voir characters.ts)
  to: string
  kind: RelationKind
  label: string
}

export const relationKinds: Record<RelationKind, string> = {
  famille: 'Famille',
  allié: 'Alliés',
  amour: 'Amour',
  complice: 'Complices',
  rupture: 'Alliés devenus ennemis',
  ennemi: 'Ennemis',
}

export const relations: Relation[] = [
  { from: 'batman', to: 'alfred', kind: 'famille', label: 'Majordome et figure paternelle' },
  { from: 'batman', to: 'robin', kind: 'famille', label: 'Fils adoptif et partenaire' },
  { from: 'gordon', to: 'batgirl', kind: 'famille', label: 'Père et fille' },
  { from: 'batman', to: 'gordon', kind: 'allié', label: 'Son contact au GCPD' },
  { from: 'batman', to: 'batgirl', kind: 'allié', label: 'Partenaires de patrouille' },
  { from: 'robin', to: 'batgirl', kind: 'allié', label: 'Coéquipiers' },
  { from: 'batman', to: 'lucius-fox', kind: 'allié', label: 'Lui fournit son équipement' },
  { from: 'batman', to: 'catwoman', kind: 'amour', label: 'Amour impossible' },
  { from: 'harley-quinn', to: 'poison-ivy', kind: 'amour', label: 'Amies, puis couple' },
  { from: 'joker', to: 'harley-quinn', kind: 'complice', label: 'Relation toxique' },
  { from: 'ras-al-ghul', to: 'epouvantail', kind: 'complice', label: 'Alliés dans Batman Begins' },
  { from: 'batman', to: 'double-face', kind: 'rupture', label: 'Ancien ami, Harvey Dent' },
  { from: 'gordon', to: 'double-face', kind: 'rupture', label: 'Ancien allié contre la mafia' },
  { from: 'batman', to: 'ras-al-ghul', kind: 'rupture', label: 'Mentor devenu ennemi' },
  { from: 'batman', to: 'joker', kind: 'ennemi', label: 'Némésis' },
  { from: 'batman', to: 'sphinx', kind: 'ennemi', label: "Duel d'intelligence" },
  { from: 'batman', to: 'pingouin', kind: 'ennemi', label: 'Le parrain de la pègre' },
  { from: 'batman', to: 'bane', kind: 'ennemi', label: 'Lui a brisé le dos' },
  { from: 'batman', to: 'epouvantail', kind: 'ennemi', label: 'Maître de la peur' },
  { from: 'batman', to: 'poison-ivy', kind: 'ennemi', label: 'Ennemie de la ville' },
  { from: 'batman', to: 'mr-freeze', kind: 'ennemi', label: 'Ennemi tragique' },
  { from: 'batman', to: 'killer-croc', kind: 'ennemi', label: 'La bête des égouts' },
]
