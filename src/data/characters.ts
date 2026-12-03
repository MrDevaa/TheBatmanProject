import type { Character } from '@/types'

export const allies: Character[] = [
  {
    slug: 'batman',
    name: 'Batman',
    realName: 'Bruce Wayne',
    side: 'allié',
    firstAppearance: 'Detective Comics #27 (1939)',
    description:
      "Témoin du meurtre de ses parents enfant, Bruce Wayne consacre sa fortune et sa vie à combattre le crime. Détective, stratège et combattant hors pair, il n'a aucun super-pouvoir.",
    symbol: '🦇',
    color: '#f11712',
  },
  {
    slug: 'alfred',
    name: 'Alfred Pennyworth',
    realName: 'Alfred Pennyworth',
    side: 'allié',
    firstAppearance: 'Batman #16 (1943)',
    description:
      'Majordome de la famille Wayne, il a élevé Bruce après la mort de ses parents. Confident, soigneur et conscience du Chevalier Noir.',
    symbol: '☕',
    color: '#b8a27a',
  },
  {
    slug: 'gordon',
    name: 'James Gordon',
    realName: 'James Worthington Gordon',
    side: 'allié',
    firstAppearance: 'Detective Comics #27 (1939)',
    description:
      "Policier intègre dans une ville corrompue, devenu commissaire du GCPD. C'est lui qui allume le Bat-signal.",
    symbol: '🔦',
    color: '#ffd54a',
  },
  {
    slug: 'robin',
    name: 'Robin',
    realName: 'Dick Grayson',
    side: 'allié',
    firstAppearance: 'Detective Comics #38 (1940)',
    description:
      "Jeune acrobate orphelin recueilli par Bruce Wayne, premier Robin. Il deviendra plus tard Nightwing. D'autres lui ont succédé, comme Jason Todd, Tim Drake et Damian Wayne.",
    symbol: 'R',
    color: '#2e9e44',
  },
  {
    slug: 'batgirl',
    name: 'Batgirl',
    realName: 'Barbara Gordon',
    side: 'allié',
    firstAppearance: 'Detective Comics #359 (1967)',
    description:
      "Fille du commissaire Gordon, justicière brillante. Plus tard, sous le nom d'Oracle, elle devient la meilleure source d'informations des héros de Gotham.",
    symbol: '✦',
    color: '#8e44ad',
  },
  {
    slug: 'catwoman',
    name: 'Catwoman',
    realName: 'Selina Kyle',
    side: 'allié',
    firstAppearance: 'Batman #1 (1940)',
    description:
      'Cambrioleuse de génie, tantôt alliée, tantôt adversaire, et grand amour de Batman. Elle a son propre code moral.',
    symbol: '🐈‍⬛',
    color: '#9aa3ad',
  },
  {
    slug: 'lucius-fox',
    name: 'Lucius Fox',
    realName: 'Lucius Fox',
    side: 'allié',
    firstAppearance: 'Batman #307 (1979)',
    description:
      "Dirigeant de Wayne Enterprises et ingénieur génial, il conçoit une grande partie de l'équipement du Chevalier Noir.",
    symbol: '⚙',
    color: '#3498db',
  },
]

export const villains: Character[] = [
  {
    slug: 'joker',
    name: 'Le Joker',
    realName: 'Inconnu',
    side: 'ennemi',
    firstAppearance: 'Batman #1 (1940)',
    description:
      'Le Clown Prince du Crime. Imprévisible, sadique et obsédé par Batman, il voit le crime comme une immense plaisanterie.',
    symbol: '🃏',
    color: '#7b2fbe',
    threat: 'Extrême',
    status: "Évadé de l'Asile d'Arkham",
  },
  {
    slug: 'sphinx',
    name: 'Le Sphinx',
    realName: 'Edward Nygma',
    side: 'ennemi',
    firstAppearance: 'Detective Comics #140 (1948)',
    description:
      "Aussi appelé l'Homme-Mystère. Génie compulsif, il laisse des énigmes sur ses scènes de crime pour prouver qu'il est plus intelligent que Batman.",
    symbol: '?',
    color: '#2ecc71',
    threat: 'Élevée',
    status: "Interné à l'Asile d'Arkham",
  },
  {
    slug: 'pingouin',
    name: 'Le Pingouin',
    realName: 'Oswald Cobblepot',
    side: 'ennemi',
    firstAppearance: 'Detective Comics #58 (1941)',
    description:
      "Parrain de la pègre de Gotham, propriétaire de l'Iceberg Lounge. Ses parapluies cachent toutes sortes d'armes.",
    symbol: '☂',
    color: '#5d6d7e',
    threat: 'Élevée',
    status: "En liberté, à l'Iceberg Lounge",
  },
  {
    slug: 'double-face',
    name: 'Double-Face',
    realName: 'Harvey Dent',
    side: 'ennemi',
    firstAppearance: 'Detective Comics #66 (1942)',
    description:
      "Ancien procureur défiguré par de l'acide. Il remet chaque décision au hasard d'une pièce à deux faces.",
    symbol: '◐',
    color: '#c0392b',
    threat: 'Élevée',
    status: 'Prison de Blackgate',
  },
  {
    slug: 'epouvantail',
    name: "L'Épouvantail",
    realName: 'Jonathan Crane',
    side: 'ennemi',
    firstAppearance: "World's Finest Comics #3 (1941)",
    description:
      'Psychiatre obsédé par la peur. Sa toxine plonge ses victimes dans leurs pires cauchemars.',
    symbol: '☠',
    color: '#a0522d',
    threat: 'Élevée',
    status: "Interné à l'Asile d'Arkham",
  },
  {
    slug: 'bane',
    name: 'Bane',
    realName: 'Bane',
    side: 'ennemi',
    firstAppearance: 'Batman: Vengeance of Bane #1 (1993)',
    description:
      "Élevé dans une prison, d'une intelligence redoutable et d'une force surhumaine grâce au Venin. Le seul à avoir brisé le dos de Batman, dans l'arc Knightfall.",
    symbol: '✖',
    color: '#d35400',
    threat: 'Extrême',
    status: 'Localisation inconnue',
  },
  {
    slug: 'harley-quinn',
    name: 'Harley Quinn',
    realName: 'Harleen Quinzel',
    side: 'ennemi',
    firstAppearance: 'Batman : la série animée (1992)',
    description:
      "Psychiatre d'Arkham tombée sous l'emprise du Joker. Elle s'est depuis émancipée et oscille entre crime et anti-héroïsme.",
    symbol: '♦',
    color: '#e74c3c',
    threat: 'Modérée',
    status: 'En liberté',
  },
  {
    slug: 'poison-ivy',
    name: 'Poison Ivy',
    realName: 'Pamela Isley',
    side: 'ennemi',
    firstAppearance: 'Batman #181 (1966)',
    description:
      "Botaniste qui contrôle les plantes, à la fois toxique et immunisée contre les poisons. Elle place la nature au-dessus de l'humanité.",
    symbol: '❦',
    color: '#27ae60',
    threat: 'Élevée',
    status: "Interné à l'Asile d'Arkham",
  },
  {
    slug: 'mr-freeze',
    name: 'Mr. Freeze',
    realName: 'Victor Fries',
    side: 'ennemi',
    firstAppearance: 'Batman #121 (1959)',
    description:
      "Scientifique qui ne peut survivre qu'à des températures glaciales. Il commet ses crimes dans l'espoir de sauver sa femme Nora.",
    symbol: '❄',
    color: '#5dade2',
    threat: 'Élevée',
    status: "Interné à l'Asile d'Arkham",
  },
  {
    slug: 'ras-al-ghul',
    name: "Ra's al Ghul",
    realName: "Ra's al Ghul",
    side: 'ennemi',
    firstAppearance: 'Batman #232 (1971)',
    description:
      'Chef immortel de la Ligue des Assassins, rajeuni par les Puits de Lazare. Il veut purifier le monde, quitte à le détruire.',
    symbol: '⚔',
    color: '#16a085',
    threat: 'Extrême',
    status: 'Localisation inconnue',
  },
  {
    slug: 'killer-croc',
    name: 'Killer Croc',
    realName: 'Waylon Jones',
    side: 'ennemi',
    firstAppearance: 'Detective Comics #523 (1983)',
    description:
      'Atteint d’une maladie qui lui donne une peau écailleuse et une force bestiale. Il hante les égouts de Gotham.',
    symbol: '🐊',
    color: '#556b2f',
    threat: 'Modérée',
    status: "Interné à l'Asile d'Arkham",
  },
]

export const characters = [...allies, ...villains]
