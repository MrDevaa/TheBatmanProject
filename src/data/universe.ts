import type { UniverseEntry } from '@/types'

export const universe: UniverseEntry[] = [
  {
    title: 'Batman',
    years: '1966 – 1968',
    kind: 'Série TV',
    description:
      "La série culte avec Adam West et Burt Ward, ses onomatopées à l'écran et ses méchants hauts en couleur.",
  },
  {
    title: 'Batman : la série animée',
    years: '1992 – 1995',
    kind: 'Animation',
    description:
      'Une série devenue la référence, avec la voix de Kevin Conroy en VO. Elle a donné naissance à Harley Quinn et réinventé Mr. Freeze.',
  },
  {
    title: 'Batman contre le fantôme masqué',
    years: '1993',
    kind: 'Film',
    description:
      'Film d’animation tiré de la série animée, qui explore le passé et les amours de Bruce Wayne.',
  },
  {
    title: 'Batman, la relève',
    years: '1999 – 2001',
    kind: 'Animation',
    description:
      'Dans un Gotham futuriste, un Bruce Wayne âgé forme le jeune Terry McGinnis, le nouveau Batman.',
  },
  {
    title: 'The Batman',
    years: '2004 – 2008',
    kind: 'Animation',
    description: 'Une série animée qui suit un Batman jeune, au début de sa carrière.',
  },
  {
    title: "Batman : L'Alliance des héros",
    years: '2008 – 2011',
    kind: 'Animation',
    description:
      'Batman fait équipe avec un héros différent à chaque épisode, dans un ton léger inspiré des comics des années 50.',
  },
  {
    title: 'Batman: Arkham Asylum',
    years: '2009',
    kind: 'Jeu vidéo',
    description:
      "Le premier jeu Arkham de Rocksteady : Batman est enfermé dans l'asile avec le Joker et tous ses ennemis.",
  },
  {
    title: 'Batman: Arkham City',
    years: '2011',
    kind: 'Jeu vidéo',
    description:
      'Une partie de Gotham devient une prison à ciel ouvert. Un monde ouvert salué comme l’un des meilleurs jeux de super-héros.',
  },
  {
    title: 'Batman: Arkham Knight',
    years: '2015',
    kind: 'Jeu vidéo',
    description:
      'Le final de la trilogie Arkham : tout Gotham à explorer… au volant de la Batmobile.',
  },
  {
    title: 'Lego Batman, le film',
    years: '2017',
    kind: 'Film',
    description: 'Une parodie affectueuse de 80 ans d’histoire de Batman, en briques.',
  },
  {
    title: 'Joker',
    years: '2019',
    kind: 'Film',
    description:
      "Le film de Todd Phillips, avec Joaquin Phoenix, sur la descente aux enfers d'Arthur Fleck.",
  },
  {
    title: 'Harley Quinn',
    years: '2019 –',
    kind: 'Animation',
    description:
      'Série animée pour adultes centrée sur Harley Quinn, après sa rupture avec le Joker.',
  },
  {
    title: 'The Penguin',
    years: '2024',
    kind: 'Série TV',
    description:
      "Suite directe de The Batman : l'ascension d'Oz Cobb (Colin Farrell) dans la pègre de Gotham.",
  },
]

export const universeKinds = [...new Set(universe.map((u) => u.kind))]
