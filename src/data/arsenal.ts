import type { Batmobile, Gadget } from '@/types'

export const batmobiles: Batmobile[] = [
  {
    name: 'La Batmobile classique',
    year: 1966,
    appearsIn: 'Batman (série TV)',
    description:
      'Construite par George Barris à partir du concept-car Lincoln Futura. Noire aux liserés rouges, elle est devenue une icône de la pop culture.',
  },
  {
    name: 'La Batmobile de Burton',
    year: 1989,
    appearsIn: 'Batman, Batman : Le Défi',
    description:
      "Longue, basse et entièrement noire, avec une turbine à l'avant. Elle peut se refermer sous une carapace blindée.",
  },
  {
    name: 'La Batmobile Forever',
    year: 1995,
    appearsIn: 'Batman Forever',
    description:
      "Plus organique, avec des ailerons sculptés et un châssis qui s'illumine. Capable de grimper aux murs grâce à son grappin.",
  },
  {
    name: 'Le Tumbler',
    year: 2005,
    appearsIn: 'Trilogie The Dark Knight',
    description:
      'Prototype militaire de Wayne Enterprises repeint en noir mat. Il saute par-dessus les toits et libère la Batpod dans The Dark Knight.',
  },
  {
    name: 'La Batmobile blindée',
    year: 2016,
    appearsIn: 'Batman v Superman, Justice League',
    description:
      "Un char d'assaut bas et massif, armé de mitrailleuses. Parfaite pour un Batman plus brutal.",
  },
  {
    name: 'La muscle car',
    year: 2022,
    appearsIn: 'The Batman',
    description:
      'Une voiture de sport américaine modifiée à la main, avec un moteur arrière apparent. Elle surgit de l’ombre comme dans un film d’horreur.',
  },
]

export const gadgets: Gadget[] = [
  {
    name: 'Batarang',
    symbol: '🦇',
    description:
      'Projectile en forme de chauve-souris, pour désarmer, couper une corde ou activer un mécanisme à distance.',
  },
  {
    name: 'Grappin',
    symbol: '⚓',
    description:
      'Le pistolet-grappin permet à Batman de se hisser sur les toits de Gotham en quelques secondes.',
  },
  {
    name: 'Ceinture utilitaire',
    symbol: '◫',
    description:
      'Ses compartiments contiennent tout le nécessaire : batarangs, fumigènes, crochets, antidotes, outils de détective.',
  },
  {
    name: 'Cape planeur',
    symbol: '⌒',
    description:
      'Dans Batman Begins, un tissu à mémoire de forme se rigidifie au contact d’un courant électrique pour permettre le vol plané.',
  },
  {
    name: 'Bombes fumigènes',
    symbol: '☁',
    description: 'Pour disparaître en un instant… et laisser Gordon parler dans le vide.',
  },
  {
    name: 'Batcomputer',
    symbol: '⌨',
    description:
      'Le cerveau de la Batcave : bases de données criminelles, analyses scientifiques et surveillance de Gotham.',
  },
  {
    name: 'Bat-signal',
    symbol: '☀',
    description:
      "Le projecteur installé sur le toit du GCPD pour appeler Batman. Un symbole d'espoir pour Gotham, et de peur pour ses criminels.",
  },
  {
    name: 'Lentilles-caméra',
    symbol: '◉',
    description:
      'Dans The Batman, des lentilles de contact filment tout ce que voit Bruce, pour analyser chaque détail plus tard.',
  },
]
