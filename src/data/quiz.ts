import type { QuizQuestion } from '@/types'

export const questions: QuizQuestion[] = [
  {
    question: 'En quelle année Batman apparaît-il pour la première fois dans un comic ?',
    options: ['1938', '1939', '1941', '1945'],
    answer: 1,
    explanation: 'Dans Detective Comics #27, en 1939.',
  },
  {
    question: 'Qui sont les créateurs de Batman ?',
    options: [
      'Stan Lee et Jack Kirby',
      'Jerry Siegel et Joe Shuster',
      'Bob Kane et Bill Finger',
      'Frank Miller et Alan Moore',
    ],
    answer: 2,
    explanation:
      'Bob Kane et Bill Finger, même si Finger n’a été crédité officiellement qu’en 2015.',
  },
  {
    question: 'Quel est le vrai nom du Sphinx ?',
    options: ['Edward Nygma', 'Jonathan Crane', 'Oswald Cobblepot', 'Victor Fries'],
    answer: 0,
    explanation: 'Edward Nygma, « E. Nygma », une énigme à lui seul.',
  },
  {
    question: 'Comment s’appelle le père de Bruce Wayne ?',
    options: ['Alfred', 'Thomas', 'Richard', 'Martin'],
    answer: 1,
    explanation: 'Thomas Wayne, médecin, assassiné avec sa femme Martha.',
  },
  {
    question: 'Quel acteur incarne Batman dans The Dark Knight (2008) ?',
    options: ['Ben Affleck', 'Michael Keaton', 'Christian Bale', 'George Clooney'],
    answer: 2,
    explanation: 'Christian Bale, dans la trilogie de Christopher Nolan.',
  },
  {
    question: 'Quel ennemi laisse ses décisions au hasard d’une pièce ?',
    options: ['Le Pingouin', 'Double-Face', 'Bane', "L'Épouvantail"],
    answer: 1,
    explanation: 'Harvey Dent, alias Double-Face.',
  },
  {
    question: 'Quel est le vrai nom de Harley Quinn ?',
    options: ['Pamela Isley', 'Selina Kyle', 'Barbara Gordon', 'Harleen Quinzel'],
    answer: 3,
    explanation: "Le Dr Harleen Quinzel, ancienne psychiatre de l'Asile d'Arkham.",
  },
  {
    question: 'Quel méchant a brisé le dos de Batman dans l’arc Knightfall ?',
    options: ['Bane', 'Killer Croc', "Ra's al Ghul", 'Le Joker'],
    answer: 0,
    explanation: 'Bane, en 1993.',
  },
  {
    question: 'Qui a réalisé The Batman (2022) ?',
    options: ['Zack Snyder', 'Matt Reeves', 'Tim Burton', 'Christopher Nolan'],
    answer: 1,
    explanation: 'Matt Reeves, avec Robert Pattinson dans le rôle-titre.',
  },
  {
    question: 'Comment surnomme-t-on la ruelle où les parents de Bruce ont été tués ?',
    options: ['Gotham Square', 'Crime Alley', 'The Narrows', 'Old Gotham'],
    answer: 1,
    explanation: 'Crime Alley, dans le quartier de Park Row.',
  },
  {
    question:
      'Quel personnage est né dans Batman : la série animée avant d’arriver dans les comics ?',
    options: ['Poison Ivy', 'Catwoman', 'Harley Quinn', 'Mr. Freeze'],
    answer: 2,
    explanation: 'Harley Quinn est apparue en 1992 dans la série animée.',
  },
  {
    question: 'Quel est le prénom du majordome de Bruce Wayne ?',
    options: ['Jarvis', 'Alfred', 'Lucius', 'James'],
    answer: 1,
    explanation: 'Alfred Pennyworth, au service des Wayne depuis toujours.',
  },
]
