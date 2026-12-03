<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import HeroSection from '@/components/HeroSection.vue'
import FilmTimeline from '@/components/FilmTimeline.vue'
import TrailerModal from '@/components/TrailerModal.vue'
import { films, featured } from '@/data/films'

const trailerOpen = ref(false)

const sections = [
  { to: '/reseau', title: 'Le réseau', text: 'Qui est lié à qui dans Gotham' },
  { to: '/ennemis', title: 'Les ennemis', text: 'Joker, Sphinx, Bane et les autres' },
  { to: '/personnages', title: 'Les alliés', text: 'Alfred, Gordon, Robin, Batgirl' },
  { to: '/acteurs', title: 'Les acteurs', text: 'De 1943 à aujourd’hui' },
  { to: '/arsenal', title: "L'arsenal", text: 'Batmobiles et gadgets' },
  { to: '/gotham', title: 'Gotham', text: 'La carte de la ville' },
  { to: '/batcomputer', title: 'Batcomputer', text: 'Les dossiers en ligne de commande' },
  { to: '/quiz', title: 'Le quiz', text: 'Les énigmes du Sphinx' },
  { to: '/univers', title: "L'univers", text: 'Séries, animation et jeux' },
]
</script>

<template>
  <div>
    <HeroSection
      :title="featured.title"
      :synopsis="featured.synopsis"
      @watch-trailer="trailerOpen = true"
    />

    <section class="quote">
      <span v-reveal class="eyebrow">Batman Begins, 2005</span>
      <blockquote v-reveal:lines class="quote-text">
        « Ce n'est pas ce que je suis au fond de moi, mais ce que je fais qui me définit. »
      </blockquote>
    </section>

    <FilmTimeline :films="films" />

    <section class="explore">
      <div class="container">
        <span v-reveal class="eyebrow">Explorer</span>
        <h2 v-reveal:lines class="explore-title">Tout l'univers<br />du Chevalier Noir</h2>

        <ol class="index-list">
          <li v-for="(section, i) in sections" :key="section.to" v-reveal="i * 50">
            <RouterLink :to="section.to" class="row" data-cursor="Entrer">
              <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="row-title">{{ section.title }}</span>
              <span class="row-text">{{ section.text }}</span>
              <span class="arrow" aria-hidden="true">→</span>
            </RouterLink>
          </li>
        </ol>
      </div>
    </section>

    <TrailerModal v-model:open="trailerOpen" :video-id="featured.trailerId" title="The Batman" />
  </div>
</template>

<style scoped>
.quote {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  padding: 8rem 1.5rem;
  text-align: center;
}

.quote-text {
  max-width: 1000px;
  color: var(--color-white);
  font-size: clamp(22px, 3.6vw, 48px);
  font-weight: 200;
  line-height: 1.4;
  letter-spacing: 0.04em;
}

.explore {
  padding: 10rem 1.5rem 8rem;
}

.explore-title {
  margin-bottom: 4rem;
  font-size: clamp(28px, 4.5vw, 56px);
  font-weight: 200;
}

.index-list {
  border-top: 1px solid var(--color-border);
}

.index-list li {
  border-bottom: 1px solid var(--color-border);
}

.row {
  position: relative;
  display: grid;
  grid-template-columns: 4rem 1fr 1fr 2rem;
  align-items: center;
  gap: 1rem;
  padding: 1.75rem 0;
  color: var(--color-muted);
  text-decoration: none;
  overflow: hidden;
  isolation: isolate;
}

/* Bande blanche qui remplit la ligne au survol */
.row::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--color-white);
  transform: scaleY(0);
  transform-origin: bottom;
  transition: transform 0.6s cubic-bezier(0.7, 0, 0.2, 1);
}

.row:hover::before,
.row:focus-visible::before {
  transform: scaleY(1);
}

.row:hover,
.row:focus-visible {
  color: var(--color-black);
}

.num {
  padding-left: 1rem;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.15em;
}

.row-title {
  color: var(--color-white);
  font-size: clamp(18px, 2.4vw, 30px);
  font-weight: 200;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  transition:
    color 0.4s,
    transform 0.6s cubic-bezier(0.7, 0, 0.2, 1);
}

.row:hover .row-title,
.row:focus-visible .row-title {
  color: var(--color-black);
  transform: translateX(1rem);
}

.row-text {
  font-size: 13px;
}

.arrow {
  transform: translateX(-1rem);
  opacity: 0;
  transition:
    opacity 0.4s,
    transform 0.6s cubic-bezier(0.7, 0, 0.2, 1);
}

.row:hover .arrow,
.row:focus-visible .arrow {
  opacity: 1;
  transform: none;
}

@media (max-width: 700px) {
  .row {
    grid-template-columns: 3rem 1fr;
  }

  .row-text,
  .arrow {
    display: none;
  }
}
</style>
