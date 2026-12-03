<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { films } from '@/data/films'
import { villains } from '@/data/characters'
import { formatRuntime, normalize } from '@/utils/text'
import { wrapIndex } from '@/utils/carousel'
import FavoriteButton from '@/components/FavoriteButton.vue'
import TrailerModal from '@/components/TrailerModal.vue'

const props = defineProps<{ slug: string }>()

// La route vérifie déjà que le film existe (beforeEnter).
const index = computed(() => films.findIndex((f) => f.slug === props.slug))
const film = computed(() => films[index.value]!)
const previous = computed(() => films[wrapIndex(index.value - 1, films.length)]!)
const next = computed(() => films[wrapIndex(index.value + 1, films.length)]!)
const trailerOpen = ref(false)

const youtubeSearch = computed(
  () =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${film.value.title} ${film.value.year} bande annonce`)}`,
)

/** Lien vers la fiche de l'ennemi s'il existe dans la galerie. */
function villainSlug(name: string): string | undefined {
  const n = normalize(name)
  return villains.find((v) => normalize(v.name) === n)?.slug
}
</script>

<template>
  <div class="page">
    <div class="container">
      <RouterLink to="/films" class="back">← Tous les films</RouterLink>

      <article class="detail">
        <div class="poster-wrap" v-reveal>
          <img :src="film.poster" :alt="`Affiche de ${film.title}`" class="poster" />
          <FavoriteButton class="fav" :slug="film.slug" :title="film.title" />
        </div>

        <div class="content">
          <p class="muted">{{ film.year }} · {{ formatRuntime(film.runtime) }}</p>
          <h1 v-reveal:lines class="page-title">{{ film.title }}</h1>
          <p class="synopsis">{{ film.synopsis }}</p>

          <dl class="facts">
            <dt>Réalisation</dt>
            <dd>{{ film.director }}</dd>
            <dt>Batman</dt>
            <dd>{{ film.batman }}</dd>
            <dt>Distribution</dt>
            <dd>{{ film.cast.join(', ') }}</dd>
            <dt>Ennemis</dt>
            <dd>
              <template v-for="(v, i) in film.villains" :key="v">
                <RouterLink v-if="villainSlug(v)" :to="`/ennemis?dossier=${villainSlug(v)}`">{{
                  v
                }}</RouterLink>
                <span v-else>{{ v }}</span>
                <span v-if="i < film.villains.length - 1">, </span>
              </template>
            </dd>
          </dl>

          <div class="actions">
            <button
              v-if="film.trailerId"
              type="button"
              class="btn btn-accent"
              @click="trailerOpen = true"
            >
              ▶ Bande-annonce
            </button>
            <a v-else :href="youtubeSearch" target="_blank" rel="noopener" class="btn">
              ▶ Chercher la bande-annonce sur YouTube
            </a>
          </div>
        </div>
      </article>

      <nav class="pager" aria-label="Autres films">
        <RouterLink :to="`/films/${previous.slug}`">← {{ previous.title }}</RouterLink>
        <RouterLink :to="`/films/${next.slug}`">{{ next.title }} →</RouterLink>
      </nav>
    </div>

    <TrailerModal
      v-if="film.trailerId"
      v-model:open="trailerOpen"
      :video-id="film.trailerId"
      :title="film.title"
    />
  </div>
</template>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: 2rem;
  color: var(--color-light);
  text-decoration: none;
}

.back:hover {
  color: var(--accent);
}

.detail {
  display: grid;
  grid-template-columns: minmax(220px, 360px) 1fr;
  gap: 3rem;
  align-items: start;
}

.poster-wrap {
  position: relative;
}

.poster {
  width: 100%;
  border-radius: var(--radius);
  box-shadow: 0 20px 60px var(--accent-soft);
}

.fav {
  position: absolute;
  top: 12px;
  right: 12px;
}

.synopsis {
  margin: 1rem 0 2rem;
  font-size: 17px;
}

.facts {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.5rem 1.5rem;
  margin-bottom: 2rem;
}

.facts dt {
  color: var(--accent);
  font-weight: 500;
}

.facts a {
  color: var(--color-white);
}

.facts a:hover {
  color: var(--accent);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.pager {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 4rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--color-border);
}

.pager a {
  color: var(--color-light);
  font-family: var(--font-title);
  font-size: 13px;
  text-decoration: none;
}

.pager a:hover {
  color: var(--accent);
}

@media (max-width: 800px) {
  .detail {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .poster-wrap {
    max-width: 300px;
  }
}
</style>
