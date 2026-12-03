import type { GothamLocation } from '@/types'

// Carte imaginée pour le site : les positions ne correspondent à aucun plan officiel.
export const locations: GothamLocation[] = [
  {
    slug: 'manoir-wayne',
    name: 'Manoir Wayne',
    x: 880,
    y: 110,
    description:
      "La demeure familiale des Wayne, à l'écart de la ville. Sous ses fondations se cache la Batcave.",
    linkedTo: ['Batman', 'Alfred Pennyworth'],
  },
  {
    slug: 'arkham',
    name: "Asile d'Arkham",
    x: 140,
    y: 120,
    description:
      "L'asile psychiatrique où sont enfermés les criminels les plus dangereux de Gotham… dont ils s'évadent régulièrement.",
    linkedTo: ['Le Joker', 'Harley Quinn', "L'Épouvantail", 'Le Sphinx'],
  },
  {
    slug: 'gcpd',
    name: 'GCPD',
    x: 470,
    y: 300,
    description:
      'Le commissariat central de Gotham. Sur son toit, le Bat-signal attend la prochaine urgence.',
    linkedTo: ['James Gordon'],
  },
  {
    slug: 'crime-alley',
    name: 'Crime Alley',
    x: 380,
    y: 430,
    description:
      "La ruelle de Park Row où Thomas et Martha Wayne ont été assassinés sous les yeux de leur fils. C'est là que Batman est né.",
    linkedTo: ['Batman'],
  },
  {
    slug: 'iceberg-lounge',
    name: 'Iceberg Lounge',
    x: 610,
    y: 470,
    description: 'Le club chic du Pingouin, façade respectable de son empire criminel.',
    linkedTo: ['Le Pingouin'],
  },
  {
    slug: 'ace-chemicals',
    name: 'Ace Chemicals',
    x: 230,
    y: 540,
    description:
      "L'usine chimique où, selon plusieurs versions, un criminel est tombé dans une cuve et en est ressorti en Joker.",
    linkedTo: ['Le Joker'],
  },
  {
    slug: 'wayne-tower',
    name: 'Wayne Tower',
    x: 560,
    y: 220,
    description:
      'Le siège de Wayne Enterprises, la plus haute tour de Gotham, dirigée au quotidien par Lucius Fox.',
    linkedTo: ['Lucius Fox', 'Batman'],
  },
  {
    slug: 'blackgate',
    name: 'Prison de Blackgate',
    x: 800,
    y: 540,
    description: "Le pénitencier de Gotham, sur son île, pour les criminels jugés sains d'esprit.",
    linkedTo: ['Double-Face'],
  },
]
