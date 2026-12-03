import { allies, villains, characters } from '@/data/characters'
import { films } from '@/data/films'
import { locations } from '@/data/gotham'
import { normalize } from './text'

export interface CommandResult {
  lines: string[]
  clear?: boolean
  effect?: 'alarm' | 'error'
}

const HELP = [
  'COMMANDES DISPONIBLES',
  '  aide                 affiche cette aide',
  '  liste ennemis        liste des criminels connus',
  '  liste allies         liste des alliés',
  '  liste films          liste des films',
  '  liste lieux          lieux de Gotham surveillés',
  '  dossier <nom>        ouvre le dossier d’un personnage (ex. dossier joker)',
  '  film <titre>         fiche d’un film (ex. film dark knight)',
  '  lieu <nom>           rapport sur un lieu (ex. lieu arkham)',
  '  signal               allume le Bat-signal',
  '  effacer              vide l’écran',
]

function findBy<T>(items: readonly T[], query: string, keys: (item: T) => string[]): T | undefined {
  const q = normalize(query)
  if (!q) return undefined
  return items.find((item) => keys(item).some((k) => normalize(k).includes(q)))
}

export function runCommand(input: string): CommandResult {
  const [rawCommand = '', ...rest] = input.trim().split(/\s+/)
  const command = normalize(rawCommand)
  const arg = rest.join(' ')

  switch (command) {
    case '':
      return { lines: [] }
    case 'aide':
    case 'help':
      return { lines: HELP }
    case 'effacer':
    case 'clear':
      return { lines: [], clear: true }
    case 'signal':
      return {
        lines: [
          '>>> BAT-SIGNAL ACTIVÉ SUR LE TOIT DU GCPD',
          '>>> Le commissaire Gordon vous attend.',
        ],
        effect: 'alarm',
      }
    case 'liste':
    case 'list':
      return list(normalize(arg))
    case 'dossier':
      return dossier(arg)
    case 'film':
      return film(arg)
    case 'lieu':
      return lieu(arg)
    default:
      return {
        lines: [`Commande inconnue : « ${rawCommand} ». Tapez « aide ».`],
        effect: 'error',
      }
  }
}

function list(kind: string): CommandResult {
  if (kind.startsWith('ennemi'))
    return {
      lines: villains.map((v) => `  [${v.threat?.toUpperCase()}] ${v.name} — ${v.realName}`),
    }
  if (kind.startsWith('allie')) return { lines: allies.map((a) => `  ${a.name} — ${a.realName}`) }
  if (kind.startsWith('film')) return { lines: films.map((f) => `  ${f.year}  ${f.title}`) }
  if (kind.startsWith('lieu')) return { lines: locations.map((l) => `  ${l.name}`) }
  return { lines: ['Préciser : liste ennemis | allies | films | lieux'], effect: 'error' }
}

function dossier(query: string): CommandResult {
  const c = findBy(characters, query, (c) => [c.name, c.realName, c.slug])
  if (!c) return { lines: [`Aucun dossier pour « ${query} ».`], effect: 'error' }
  return {
    lines: [
      `=== DOSSIER : ${c.name.toUpperCase()} ===`,
      `Identité         : ${c.realName}`,
      `Statut           : ${c.side === 'ennemi' ? 'CRIMINEL' : 'ALLIÉ'}`,
      ...(c.threat ? [`Niveau de menace : ${c.threat.toUpperCase()}`] : []),
      ...(c.status ? [`Localisation     : ${c.status}`] : []),
      `1re apparition   : ${c.firstAppearance}`,
      '',
      c.description,
    ],
  }
}

function film(query: string): CommandResult {
  const f = findBy(films, query, (f) => [f.title, String(f.year), f.slug])
  if (!f) return { lines: [`Aucun film trouvé pour « ${query} ».`], effect: 'error' }
  return {
    lines: [
      `=== ${f.title.toUpperCase()} (${f.year}) ===`,
      `Réalisation : ${f.director}`,
      `Batman      : ${f.batman}`,
      `Ennemis     : ${f.villains.join(', ')}`,
      '',
      f.synopsis,
    ],
  }
}

function lieu(query: string): CommandResult {
  const l = findBy(locations, query, (l) => [l.name, l.slug])
  if (!l) return { lines: [`Lieu inconnu : « ${query} ».`], effect: 'error' }
  return {
    lines: [
      `=== ${l.name.toUpperCase()} ===`,
      l.description,
      `Personnes liées : ${l.linkedTo.join(', ')}`,
    ],
  }
}
