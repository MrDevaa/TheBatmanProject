/*
 * Le tableau d'enquête des ennemis : qui est qui, où se trouve chaque portrait (x, y),
 * et qui est lié à qui.
 * Dans les biographies, {slug|texte} devient un lien vers le dossier de ce personnage.
 */
import { villains } from './characters'
import type { ThreatLevel } from '@/types'

export interface BoardNode {
  slug: string
  name: string
  realName: string
  firstAppearance: string
  threat?: ThreatLevel
  status?: string
  role: string // petite ligne au-dessus du nom dans le dossier
  bio: string
  x: number // centre du portrait, dans le monde du tableau (WORLD)
  y: number
  major: boolean // les ennemis principaux ; les autres sont des figures de l'entourage
}

export interface BoardLink {
  from: string
  to: string
  label: string
  route?: 'h' | 'v' // sens forcé du lien, pour ne pas traverser un portrait
}

export const WORLD = { width: 2600, height: 1700 }

const bios: Record<string, { bio: string; role: string; x: number; y: number }> = {
  joker: {
    role: 'Le Clown Prince du Crime',
    x: 820,
    y: 1230,
    bio: "Personne ne connaît vraiment son passé, et lui-même en raconte une version différente à chaque fois. Le Joker voit en {batman|Batman} son parfait opposé et transforme Gotham en un immense terrain de jeu. À l'Asile d'Arkham, il a fait de sa psychiatre {harley-quinn|Harleen Quinzel} sa complice.",
  },
  'harley-quinn': {
    role: "Ancienne psychiatre d'Arkham",
    x: 1100,
    y: 1460,
    bio: "Psychiatre à l'Asile d'Arkham, Harleen Quinzel tombe sous l'emprise du {joker|Joker}, le patient qu'elle devait soigner. Après des années de relation toxique, elle s'en libère et trouve chez {poison-ivy|Poison Ivy} une amie fidèle, puis l'amour.",
  },
  'poison-ivy': {
    role: 'La reine des plantes',
    x: 1400,
    y: 1460,
    bio: 'Botaniste brillante, Pamela Isley est devenue à moitié végétale après des expériences qui ont mal tourné. Immunisée contre tous les poisons, elle place la nature au-dessus des humains. Seule {harley-quinn|Harley Quinn} trouve grâce à ses yeux.',
  },
  'ras-al-ghul': {
    role: 'La Ligue des Assassins',
    x: 520,
    y: 190,
    bio: "Chef immortel de la Ligue des Assassins, rajeuni depuis des siècles par les Puits de Lazare. Il voit en {batman|Bruce Wayne} l'héritier idéal et l'a même formé dans Batman Begins. Père de {talia|Talia}, il s'allie à {epouvantail|l'Épouvantail} pour plonger Gotham dans la peur.",
  },
  bane: {
    role: "L'homme qui a brisé la chauve-souris",
    x: 300,
    y: 830,
    bio: "Né et élevé dans la prison de Santa Prisca, Bane est un stratège redoutable, rendu surpuissant par le Venin. Dans l'arc Knightfall, il libère les détenus d'Arkham pour épuiser {batman|Batman}, puis lui brise le dos. Au cinéma, il est le protecteur de {talia|Talia al Ghul}.",
  },
  epouvantail: {
    role: 'Le maître de la peur',
    x: 760,
    y: 520,
    bio: "Psychiatre obsédé par la peur, Jonathan Crane teste sa toxine hallucinogène sur ses propres patients. Dans Batman Begins, il dirige l'Asile d'Arkham, travaille pour {ras-al-ghul|Ra's al Ghul} et fait entrer sa drogue à Gotham grâce au réseau de {falcone|Carmine Falcone}.",
  },
  pingouin: {
    role: "Le patron de l'Iceberg Lounge",
    x: 1650,
    y: 520,
    bio: "Héritier d'une vieille famille de Gotham, Oswald Cobblepot a gravi un à un les échelons de la pègre. Dans The Batman (2022), il est le bras droit de {falcone|Carmine Falcone} avant de vouloir prendre sa place. Ses parapluies cachent toutes sortes d'armes.",
  },
  'double-face': {
    role: 'Le procureur déchu',
    x: 2080,
    y: 520,
    bio: "Procureur de Gotham, Harvey Dent était l'allié de {batman|Batman} et du commissaire Gordon contre la mafia. Lors d'un procès, {maroni|Sal Maroni} lui jette de l'acide au visage. Défiguré, il ne décide plus rien sans lancer sa pièce à deux faces.",
  },
  sphinx: {
    role: "L'Homme-Mystère",
    x: 1300,
    y: 520,
    bio: "Génie compulsif, Edward Nygma laisse des énigmes sur ses scènes de crime pour prouver qu'il est plus intelligent que {batman|Batman}. Dans The Batman (2022), il s'attaque aux élites corrompues de la ville et démasque {falcone|Carmine Falcone}. Dans l'arc Silence, il manipule tout le monde avec {hush|Thomas Elliot}.",
  },
  'mr-freeze': {
    role: 'Le cœur de glace',
    x: 2000,
    y: 1120,
    bio: "Le scientifique Victor Fries ne peut plus vivre qu'à des températures glaciales, après un accident dans son laboratoire. Tous ses crimes n'ont qu'un but : financer la recherche d'un remède pour sa femme, {nora|Nora}, plongée dans un sommeil cryogénique.",
  },
  'killer-croc': {
    role: 'La bête des égouts',
    x: 480,
    y: 1230,
    bio: "Atteint d'une maladie rare qui couvre sa peau d'écailles et décuple sa force, Waylon Jones a été montré comme une bête de foire avant de sombrer dans le crime. Il hante les égouts de Gotham et voue une haine tenace à {batman|Batman}.",
  },
}

const majors: BoardNode[] = villains.map((v) => {
  const extra = bios[v.slug]
  if (!extra) throw new Error(`Position manquante pour ${v.slug}`)
  return {
    slug: v.slug,
    name: v.name,
    realName: v.realName,
    firstAppearance: v.firstAppearance,
    threat: v.threat,
    status: v.status,
    major: true,
    ...extra,
  }
})

const others: BoardNode[] = [
  {
    slug: 'batman',
    name: 'Batman',
    realName: 'Bruce Wayne',
    firstAppearance: 'Detective Comics #27 (1939)',
    role: 'Le Chevalier noir',
    status: 'Toujours en service',
    x: 1300,
    y: 900,
    major: true,
    bio: "Témoin du meurtre de ses parents, Bruce Wayne a juré de débarrasser Gotham du crime. Autour de lui gravitent ses pires ennemis : {joker|le Joker}, son exact opposé, {ras-al-ghul|Ra's al Ghul}, son ancien maître, ou encore {double-face|Harvey Dent}, l'ami qu'il n'a pas pu sauver.",
  },
  {
    slug: 'talia',
    name: 'Talia al Ghul',
    realName: 'Talia al Ghul',
    firstAppearance: 'Detective Comics #411 (1971)',
    role: 'La fille du Démon',
    threat: 'Élevée',
    status: 'Localisation inconnue',
    x: 300,
    y: 520,
    major: false,
    bio: "Fille de {ras-al-ghul|Ra's al Ghul}, Talia est déchirée entre la Ligue de son père et son amour pour {batman|Batman}, dont elle a eu un fils, Damian. Dans The Dark Knight Rises, c'est elle qui tire les ficelles derrière {bane|Bane}.",
  },
  {
    slug: 'falcone',
    name: 'Carmine Falcone',
    realName: 'Carmine Falcone',
    firstAppearance: 'Batman #405 (1987)',
    role: 'Le Romain',
    threat: 'Élevée',
    status: 'Mort (The Batman, 2022)',
    x: 1650,
    y: 190,
    major: false,
    bio: "Surnommé « le Romain », Carmine Falcone dirige la famille la plus puissante de la pègre de Gotham. Il a eu sous ses ordres {pingouin|Oswald Cobblepot} et {zsasz|Victor Zsasz}, et a fait entrer la toxine de {epouvantail|l'Épouvantail} en ville. Son grand rival : {maroni|Sal Maroni}.",
  },
  {
    slug: 'maroni',
    name: 'Sal Maroni',
    realName: 'Salvatore Maroni',
    firstAppearance: 'Detective Comics #66 (1942)',
    role: 'Le rival',
    threat: 'Modérée',
    status: 'Prison de Blackgate',
    x: 2080,
    y: 190,
    major: false,
    bio: "Chef mafieux et rival de {falcone|Carmine Falcone}. Lors du procès que lui intente le procureur Harvey Dent, il lui jette de l'acide au visage : c'est la naissance de {double-face|Double-Face}.",
  },
  {
    slug: 'zsasz',
    name: 'Victor Zsasz',
    realName: 'Victor Zsasz',
    firstAppearance: 'Batman: Shadow of the Bat #1 (1992)',
    role: 'Le tueur aux cicatrices',
    threat: 'Élevée',
    status: "Interné à l'Asile d'Arkham",
    x: 1300,
    y: 190,
    major: false,
    bio: 'Tueur en série qui grave une marque sur sa propre peau pour chacune de ses victimes. Dans Batman Begins, il fait partie des hommes de main de {falcone|Carmine Falcone}.',
  },
  {
    slug: 'nora',
    name: 'Nora Fries',
    realName: 'Nora Fries',
    firstAppearance: 'Batman : la série animée (1992)',
    role: 'La femme endormie',
    status: 'En sommeil cryogénique',
    x: 2320,
    y: 1120,
    major: false,
    bio: "Épouse de {mr-freeze|Victor Fries}, atteinte d'une maladie incurable. Plongée dans un sommeil cryogénique en attendant un remède, elle est, sans le savoir, la raison de tous les crimes de son mari.",
  },
  {
    slug: 'hush',
    name: 'Silence',
    realName: 'Thomas Elliot',
    firstAppearance: 'Batman #609 (2003)',
    role: "L'ami d'enfance",
    threat: 'Élevée',
    status: 'Localisation inconnue',
    x: 1700,
    y: 1230,
    major: false,
    bio: "Ami d'enfance de {batman|Bruce Wayne} devenu chirurgien de génie, Thomas Elliot lui voue une jalousie maladive. Le visage caché sous des bandages, il s'associe au {sphinx|Sphinx} et manipule les pires ennemis de Batman pour le détruire.",
  },
]

export const boardNodes: BoardNode[] = [...others.slice(0, 1), ...majors, ...others.slice(1)]

export const boardLinks: BoardLink[] = [
  { from: 'batman', to: 'joker', label: 'Némésis' },
  { from: 'joker', to: 'harley-quinn', label: 'Relation toxique' },
  { from: 'harley-quinn', to: 'poison-ivy', label: 'Amies, puis couple' },
  { from: 'ras-al-ghul', to: 'talia', label: 'Père et fille' },
  { from: 'ras-al-ghul', to: 'epouvantail', label: 'Complices (Batman Begins)' },
  { from: 'ras-al-ghul', to: 'batman', label: "L'a formé (Batman Begins)" },
  { from: 'talia', to: 'bane', label: 'Son protecteur (The Dark Knight Rises)' },
  { from: 'bane', to: 'batman', label: 'Lui a brisé le dos' },
  { from: 'falcone', to: 'epouvantail', label: 'Fait entrer sa toxine', route: 'v' },
  { from: 'falcone', to: 'pingouin', label: 'Son bras droit (The Batman)' },
  { from: 'falcone', to: 'zsasz', label: 'Homme de main (Batman Begins)' },
  { from: 'falcone', to: 'maroni', label: 'Rivaux de la pègre' },
  { from: 'sphinx', to: 'falcone', label: 'Le démasque (The Batman)' },
  { from: 'maroni', to: 'double-face', label: "Lui jette de l'acide" },
  { from: 'batman', to: 'double-face', label: 'Ancien allié', route: 'v' },
  { from: 'mr-freeze', to: 'nora', label: 'Son épouse' },
  { from: 'batman', to: 'mr-freeze', label: 'Ennemi tragique' },
  { from: 'hush', to: 'batman', label: "Ami d'enfance", route: 'v' },
  { from: 'hush', to: 'sphinx', label: 'Complices (Silence)', route: 'h' },
  { from: 'killer-croc', to: 'batman', label: 'La bête des égouts', route: 'v' },
]

export const nodeBySlug = new Map(boardNodes.map((n) => [n.slug, n]))

/** Les liens d'un personnage, avec l'autre personnage et le sens. */
export function linksOf(slug: string) {
  return boardLinks
    .filter((l) => l.from === slug || l.to === slug)
    .map((l) => ({ ...l, other: nodeBySlug.get(l.from === slug ? l.to : l.from)! }))
}
