import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { findFilm } from '@/data/films'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    description?: string
    fullscreen?: boolean
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: {
      description: 'The Batman : synopsis, bande-annonce et tout l’univers du Chevalier Noir.',
    },
  },
  {
    path: '/films',
    name: 'films',
    component: () => import('@/views/FilmsView.vue'),
    meta: { title: 'Les films', description: 'Tous les films Batman, de 1989 à The Batman.' },
  },
  {
    path: '/films/:slug',
    name: 'film',
    component: () => import('@/views/FilmDetailView.vue'),
    props: true,
    beforeEnter: (to) =>
      findFilm(String(to.params.slug))
        ? true
        : { name: 'not-found', params: { pathMatch: to.path.slice(1).split('/') } },
  },
  {
    path: '/reseau',
    name: 'network',
    component: () => import('@/views/NetworkView.vue'),
    meta: {
      title: 'Le réseau de Gotham',
      description: 'Qui est lié à qui ? Les relations entre Batman, ses alliés et ses ennemis.',
    },
  },
  {
    path: '/personnages',
    name: 'allies',
    component: () => import('@/views/AlliesView.vue'),
    meta: {
      title: 'Les alliés',
      description: 'Alfred, Gordon, Robin, Batgirl… les alliés de Batman.',
    },
  },
  {
    path: '/ennemis',
    name: 'villains',
    component: () => import('@/views/VillainsView.vue'),
    meta: {
      title: 'La galerie des ennemis',
      description: 'Joker, Sphinx, Pingouin, Bane… le tableau d’enquête des ennemis de Batman.',
      fullscreen: true, // tableau plein écran : pas de pied de page
    },
  },
  {
    path: '/acteurs',
    name: 'actors',
    component: () => import('@/views/ActorsView.vue'),
    meta: {
      title: 'Les acteurs de Batman',
      description: 'De Lewis Wilson à Robert Pattinson : votez pour votre Batman préféré.',
    },
  },
  {
    path: '/arsenal',
    name: 'arsenal',
    component: () => import('@/views/ArsenalView.vue'),
    meta: { title: "L'arsenal", description: 'Les Batmobiles et les gadgets du Chevalier Noir.' },
  },
  {
    path: '/univers',
    name: 'universe',
    component: () => import('@/views/UniverseView.vue'),
    meta: {
      title: "L'univers étendu",
      description: 'Séries, animation, films et jeux vidéo Batman.',
    },
  },
  {
    path: '/gotham',
    name: 'gotham',
    component: () => import('@/views/GothamView.vue'),
    meta: {
      title: 'Carte de Gotham',
      description: 'Arkham, le manoir Wayne, Crime Alley… explorez Gotham City.',
    },
  },
  {
    path: '/batcomputer',
    name: 'batcomputer',
    component: () => import('@/views/BatcomputerView.vue'),
    meta: {
      title: 'Batcomputer',
      description: 'Consultez les dossiers des criminels de Gotham depuis le Batcomputer.',
    },
  },
  {
    path: '/quiz',
    name: 'quiz',
    component: () => import('@/views/QuizView.vue'),
    meta: {
      title: 'Les énigmes du Sphinx',
      description: 'Le quiz Batman : saurez-vous résoudre les énigmes du Sphinx ?',
    },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Page introuvable' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // Le défilement entre les pages est géré par la transition de App.vue (rideau + Lenis).
})

const DEFAULT_DESCRIPTION = 'Le site de fan dédié à Batman et à l’univers de Gotham City.'

router.afterEach((to) => {
  const film = to.name === 'film' ? findFilm(String(to.params.slug)) : undefined
  const title = film ? `${film.title} (${film.year})` : to.meta.title
  document.title = title ? `${title} · The BATMAN` : 'The BATMAN'
  const description = film?.synopsis ?? to.meta.description ?? DEFAULT_DESCRIPTION
  document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title)
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
})

export default router
