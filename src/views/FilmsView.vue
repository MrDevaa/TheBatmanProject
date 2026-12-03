<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { films, directors, batmanActors } from '@/data/films'
import { filterFilms } from '@/utils/films'
import { useFavoritesStore } from '@/stores/favorites'
import FavoriteButton from '@/components/FavoriteButton.vue'

const favorites = useFavoritesStore()
const query = ref('')
const director = ref<string | null>(null)
const actor = ref<string | null>(null)
const favoritesOnly = ref(false)

const results = computed(() =>
  filterFilms(films, {
    query: query.value,
    director: director.value,
    actor: actor.value,
    favoritesOnly: favoritesOnly.value,
    favorites: favorites.slugs,
  }),
)

function reset() {
  query.value = ''
  director.value = null
  actor.value = null
  favoritesOnly.value = false
}
</script>

<template>
  <div class="page">
    <div class="container">
      <h1 v-reveal:lines class="page-title">Les films</h1>
      <p v-reveal="200" class="page-intro">
        Onze films au cinéma, de Tim Burton à Matt Reeves. Cherchez par titre, acteur, réalisateur
        ou ennemi, et marquez vos favoris avec la chauve-souris.
      </p>

      <div class="filters">
        <label class="search">
          <span class="visually-hidden">Rechercher un film</span>
          <input
            v-model="query"
            type="search"
            class="input"
            placeholder="Rechercher : Joker, Nolan, 2008, Pattinson…"
          />
        </label>

        <div class="chips" role="group" aria-label="Filtrer par réalisateur">
          <button
            v-for="d in directors"
            :key="d"
            type="button"
            class="chip"
            :aria-pressed="director === d"
            @click="director = director === d ? null : d"
          >
            {{ d }}
          </button>
        </div>

        <div class="row">
          <label>
            <span class="visually-hidden">Filtrer par acteur</span>
            <select v-model="actor" class="input select">
              <option :value="null">Tous les Batman</option>
              <option v-for="a in batmanActors" :key="a" :value="a">{{ a }}</option>
            </select>
          </label>
          <button
            type="button"
            class="chip"
            :aria-pressed="favoritesOnly"
            @click="favoritesOnly = !favoritesOnly"
          >
            🦇 Mes favoris ({{ favorites.count }})
          </button>
          <button type="button" class="chip" @click="reset">Réinitialiser</button>
        </div>
      </div>

      <p class="count muted" aria-live="polite">
        {{ results.length }} film{{ results.length > 1 ? 's' : '' }}
      </p>

      <TransitionGroup v-if="results.length" tag="ul" name="list" class="films">
        <li v-for="film in results" :key="film.slug">
          <RouterLink :to="`/films/${film.slug}`" class="film">
            <img :src="film.poster" :alt="''" loading="lazy" />
            <div class="info">
              <h2>{{ film.title }}</h2>
              <p class="muted">{{ film.year }} · {{ film.director }}</p>
              <p class="batman">Batman : {{ film.batman }}</p>
            </div>
          </RouterLink>
          <FavoriteButton class="fav" :slug="film.slug" :title="film.title" />
        </li>
      </TransitionGroup>

      <div v-else class="empty">
        <p>Aucun film ne correspond. Même le plus grand détective du monde n'a rien trouvé.</p>
        <button type="button" class="btn" @click="reset">Réinitialiser les filtres</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.filters {
  display: grid;
  gap: 1rem;
  margin-bottom: 1rem;
}

.chips,
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.select {
  width: auto;
  padding: 6px 12px;
  border-radius: 999px;
}

.count {
  margin-bottom: 1rem;
  font-size: 14px;
}

.films {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1.5rem;
}

.films li {
  position: relative;
}

.film {
  display: block;
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-panel);
  text-decoration: none;
  transition:
    transform 0.3s,
    border-color 0.3s,
    box-shadow 0.3s;
}

.film:hover,
.film:focus-visible {
  transform: translateY(-4px);
  border-color: var(--accent);
  box-shadow: 0 10px 30px var(--accent-soft);
}

.film img {
  width: 100%;
  aspect-ratio: 2 / 3;
  object-fit: cover;
}

.info {
  padding: 0.75rem 1rem 1rem;
}

.info h2 {
  font-family: var(--font-title);
  font-size: 15px;
  font-weight: 400;
  line-height: 1.1;
}

.info p {
  font-size: 13px;
}

.batman {
  color: var(--accent);
}

.fav {
  position: absolute;
  top: 10px;
  right: 10px;
}

.empty {
  padding: 3rem 0;
  text-align: center;
}

.empty p {
  margin-bottom: 1rem;
}

.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

.list-leave-active {
  position: absolute;
}
</style>
