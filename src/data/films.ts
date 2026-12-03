import type { Film } from '@/types'

const poster = (file: string) => new URL(`../assets/posters/${file}`, import.meta.url).href

export const films: Film[] = [
  {
    slug: 'batman-1989',
    title: 'Batman',
    year: 1989,
    director: 'Tim Burton',
    batman: 'Michael Keaton',
    villains: ['Le Joker'],
    cast: ['Michael Keaton', 'Jack Nicholson', 'Kim Basinger'],
    runtime: 126,
    synopsis:
      "Gotham est rongée par le crime. Un mystérieux justicier vêtu de noir terrorise les malfrats, tandis qu'un gangster défiguré dans une cuve de produits chimiques devient le Joker et sème le chaos dans la ville.",
    poster: poster('batman-1989.webp'),
  },
  {
    slug: 'batman-le-defi-1992',
    title: 'Batman : Le Défi',
    year: 1992,
    director: 'Tim Burton',
    batman: 'Michael Keaton',
    villains: ['Le Pingouin', 'Catwoman'],
    cast: ['Michael Keaton', 'Danny DeVito', 'Michelle Pfeiffer', 'Christopher Walken'],
    runtime: 126,
    synopsis:
      "Sorti des égouts de Gotham, le Pingouin cherche à conquérir la ville avec l'appui de l'industriel Max Shreck. Batman doit aussi composer avec Catwoman, une secrétaire laissée pour morte qui réclame vengeance.",
    poster: poster('batman-returns-1992.webp'),
  },
  {
    slug: 'batman-forever-1995',
    title: 'Batman Forever',
    year: 1995,
    director: 'Joel Schumacher',
    batman: 'Val Kilmer',
    villains: ["L'Homme-Mystère", 'Double-Face'],
    cast: ['Val Kilmer', 'Jim Carrey', 'Tommy Lee Jones', 'Nicole Kidman', "Chris O'Donnell"],
    runtime: 121,
    synopsis:
      "Double-Face et l'Homme-Mystère s'allient pour découvrir l'identité de Batman. Bruce Wayne recueille le jeune Dick Grayson, qui deviendra Robin.",
    poster: poster('batman-forever-1995.webp'),
  },
  {
    slug: 'batman-et-robin-1997',
    title: 'Batman & Robin',
    year: 1997,
    director: 'Joel Schumacher',
    batman: 'George Clooney',
    villains: ['Mr. Freeze', 'Poison Ivy', 'Bane'],
    cast: ['George Clooney', 'Arnold Schwarzenegger', 'Uma Thurman', "Chris O'Donnell"],
    runtime: 125,
    synopsis:
      "Mr. Freeze menace de geler Gotham tandis que Poison Ivy veut rendre la planète aux plantes. Batman et Robin reçoivent l'aide de Batgirl, et Alfred tombe gravement malade.",
    poster: poster('batman-and-robin-1997.webp'),
  },
  {
    slug: 'batman-begins-2005',
    title: 'Batman Begins',
    year: 2005,
    director: 'Christopher Nolan',
    batman: 'Christian Bale',
    villains: ["Ra's al Ghul", "L'Épouvantail"],
    cast: ['Christian Bale', 'Michael Caine', 'Liam Neeson', 'Gary Oldman', 'Cillian Murphy'],
    runtime: 140,
    synopsis:
      "Après des années d'errance et un entraînement auprès de la Ligue des Ombres, Bruce Wayne revient à Gotham et devient Batman pour affronter la corruption et un complot visant à détruire la ville.",
    poster: poster('batman-begins-2005.webp'),
  },
  {
    slug: 'the-dark-knight-2008',
    title: 'The Dark Knight',
    year: 2008,
    director: 'Christopher Nolan',
    batman: 'Christian Bale',
    villains: ['Le Joker', 'Double-Face'],
    cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Gary Oldman', 'Maggie Gyllenhaal'],
    runtime: 152,
    synopsis:
      "Avec le procureur Harvey Dent et le lieutenant Gordon, Batman est sur le point d'abattre la mafia de Gotham. Le Joker surgit alors et pousse chacun d'eux à ses limites.",
    poster: poster('the-dark-knight-2008.webp'),
  },
  {
    slug: 'the-dark-knight-rises-2012',
    title: 'The Dark Knight Rises',
    year: 2012,
    director: 'Christopher Nolan',
    batman: 'Christian Bale',
    villains: ['Bane', 'Talia al Ghul'],
    cast: [
      'Christian Bale',
      'Tom Hardy',
      'Anne Hathaway',
      'Joseph Gordon-Levitt',
      'Marion Cotillard',
    ],
    runtime: 164,
    synopsis:
      "Huit ans après avoir disparu, Batman doit sortir de l'ombre lorsque Bane prend Gotham en otage. Le Chevalier Noir affronte un adversaire plus fort que lui.",
    poster: poster('the-dark-knight-rises-2012.webp'),
  },
  {
    slug: 'batman-v-superman-2016',
    title: 'Batman v Superman',
    year: 2016,
    director: 'Zack Snyder',
    batman: 'Ben Affleck',
    villains: ['Lex Luthor', 'Doomsday'],
    cast: ['Ben Affleck', 'Henry Cavill', 'Gal Gadot', 'Jesse Eisenberg', 'Amy Adams'],
    runtime: 151,
    synopsis:
      "Un Batman vieillissant voit en Superman une menace pour l'humanité. Manipulés par Lex Luthor, les deux héros s'affrontent avant de faire face à un ennemi commun.",
    poster: poster('batman-v-superman-2016.webp'),
  },
  {
    slug: 'justice-league-2017',
    title: 'Justice League',
    year: 2017,
    director: 'Zack Snyder',
    batman: 'Ben Affleck',
    villains: ['Steppenwolf'],
    cast: ['Ben Affleck', 'Gal Gadot', 'Jason Momoa', 'Ezra Miller', 'Ray Fisher'],
    runtime: 120,
    synopsis:
      "Bruce Wayne réunit une équipe de héros, Wonder Woman, Aquaman, Flash et Cyborg, pour empêcher Steppenwolf de s'emparer des Boîtes Mères.",
    poster: poster('justice-league-2017.webp'),
  },
  {
    slug: 'zack-snyders-justice-league-2021',
    title: "Zack Snyder's Justice League",
    year: 2021,
    director: 'Zack Snyder',
    batman: 'Ben Affleck',
    villains: ['Steppenwolf', 'Darkseid'],
    cast: ['Ben Affleck', 'Gal Gadot', 'Jason Momoa', 'Ezra Miller', 'Ray Fisher', 'Henry Cavill'],
    runtime: 242,
    synopsis:
      'La version du réalisateur de Justice League : la même menace, mais avec une histoire plus longue, plus sombre, et la présence de Darkseid.',
    poster: poster('zack-snyders-justice-league-2021.webp'),
  },
  {
    slug: 'the-batman-2022',
    title: 'The Batman',
    year: 2022,
    director: 'Matt Reeves',
    batman: 'Robert Pattinson',
    villains: ['Le Sphinx', 'Le Pingouin'],
    cast: ['Robert Pattinson', 'Zoë Kravitz', 'Paul Dano', 'Colin Farrell', 'Jeffrey Wright'],
    runtime: 176,
    synopsis:
      'Dans sa deuxième année de lutte contre le crime, Batman enquête sur une série de meurtres signés par le Sphinx, qui révèlent la corruption de Gotham et des secrets de la famille Wayne.',
    poster: poster('the-batman-2022.webp'),
    trailerId: 'mqqft2x_Aa4',
  },
]

export const featured = {
  slug: 'the-batman-2022',
  title: 'THE BATMAN',
  synopsis:
    "Dans sa deuxième année de lutte contre le crime, le milliardaire et justicier masqué Batman explore la corruption qui sévit à Gotham et notamment comment elle pourrait être liée à sa propre famille, les Wayne, à qui il doit toute sa fortune. En parallèle, il enquête sur les meurtres d'un tueur en série qui se fait connaître sous le nom de Sphinx et sème des énigmes cruelles sur son passage.",
  trailerId: 'mqqft2x_Aa4',
}

export const directors = [...new Set(films.map((f) => f.director))]
export const batmanActors = [...new Set(films.map((f) => f.batman))]

export function findFilm(slug: string): Film | undefined {
  return films.find((f) => f.slug === slug)
}
