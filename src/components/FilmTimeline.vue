<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import { RouterLink } from 'vue-router'
import type { Film } from '@/types'
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/animations/gsap'

/*
 * Frise horizontale : la section est épinglée et le défilement vertical
 * fait glisser les films de gauche à droite (ScrollTrigger + scrub).
 */
const props = defineProps<{ films: Film[] }>()

const section = useTemplateRef<HTMLElement>('section')
const track = useTemplateRef<HTMLElement>('track')
const progress = ref(0)
const activeYear = ref(props.films[0]?.year ?? 0)
const animated = ref(false)
let ctx: gsap.Context | undefined

onMounted(() => {
  if (prefersReducedMotion() || !section.value || !track.value) return
  animated.value = true
  const trackEl = track.value

  ctx = gsap.context(() => {
    const distance = () => trackEl.scrollWidth - window.innerWidth

    const scroll = gsap.to(trackEl, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section.value,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progress.value = self.progress
          const index = Math.round(self.progress * (props.films.length - 1))
          activeYear.value = props.films[index]?.year ?? activeYear.value
        },
      },
    })

    // Chaque affiche se découvre (masque) quand elle entre dans l'écran, en horizontal.
    gsap.utils.toArray<HTMLElement>('.slide').forEach((slide) => {
      gsap.from(slide.querySelector('.poster'), {
        clipPath: 'inset(0 100% 0 0)',
        scale: 1.2,
        duration: 1.4,
        scrollTrigger: { trigger: slide, containerAnimation: scroll, start: 'left 85%' },
      })
      gsap.from(slide.querySelector('.year'), {
        xPercent: 40,
        ease: 'none',
        scrollTrigger: {
          trigger: slide,
          containerAnimation: scroll,
          start: 'left right',
          end: 'right left',
          scrub: true,
        },
      })
    })
  }, section.value)

  ScrollTrigger.refresh()
})

onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <section ref="section" class="timeline" :class="{ animated }" aria-label="Chronologie des films">
    <div class="timeline-header">
      <span class="eyebrow">Chronologie</span>
      <p class="active-year" aria-hidden="true">{{ activeYear }}</p>
    </div>

    <ol ref="track" class="track">
      <li class="intro">
        <h2 v-reveal:lines>Trente-trois ans<br />de Chevalier Noir</h2>
        <p class="muted">
          Onze films, cinq réalisateurs, six visages sous le masque. Faites défiler pour remonter le
          temps, de Tim Burton à Matt Reeves.
        </p>
      </li>
      <li v-for="(film, i) in films" :key="film.slug" class="slide">
        <span class="year" aria-hidden="true">{{ film.year }}</span>
        <RouterLink :to="`/films/${film.slug}`" class="card-link" data-cursor="Voir">
          <div class="poster-wrap">
            <img
              :src="film.poster"
              :alt="`Affiche de ${film.title}`"
              class="poster"
              loading="lazy"
            />
          </div>
          <div class="meta">
            <span class="index">{{ String(i + 1).padStart(2, '0') }}</span>
            <h3>{{ film.title }}</h3>
            <p class="muted">{{ film.director }} · {{ film.batman }}</p>
          </div>
        </RouterLink>
      </li>
    </ol>

    <div class="progress" aria-hidden="true">
      <span class="progress-bar" :style="{ transform: `scaleX(${progress})` }" />
      <ul class="ticks">
        <li v-for="film in films" :key="film.slug" :class="{ active: film.year === activeYear }">
          {{ film.year }}
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.timeline {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 100vh;
  overflow: hidden;
  background: var(--color-black);
}

.timeline-header {
  position: absolute;
  top: calc(var(--header-height) + 1rem);
  left: clamp(1.5rem, 5vw, 5rem);
  right: clamp(1.5rem, 5vw, 5rem);
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.active-year {
  color: var(--color-white);
  font-family: var(--font-display);
  font-size: 32px;
  letter-spacing: 0.1em;
}

.track {
  display: flex;
  align-items: center;
  gap: clamp(3rem, 8vw, 9rem);
  width: max-content;
  padding: 0 clamp(1.5rem, 8vw, 10rem);
}

/* Sans animation (mouvement réduit) : défilement horizontal classique */
.timeline:not(.animated) .track {
  width: auto;
  padding-block: 9rem 6rem;
  overflow-x: auto;
}

.intro {
  flex: 0 0 min(440px, 80vw);
}

.intro h2 {
  margin-bottom: 1.5rem;
  font-size: clamp(28px, 3.5vw, 46px);
  font-weight: 200;
}

.slide {
  position: relative;
  flex: 0 0 auto;
}

.year {
  position: absolute;
  top: -0.55em;
  left: -0.35em;
  z-index: 0;
  color: transparent;
  font-family: var(--font-display);
  font-size: clamp(120px, 18vw, 260px);
  line-height: 1;
  -webkit-text-stroke: 1px rgba(255, 255, 255, 0.18);
  pointer-events: none;
}

.card-link {
  position: relative;
  z-index: 1;
  display: block;
  width: clamp(220px, 24vw, 320px);
  color: inherit;
  text-decoration: none;
}

.poster-wrap {
  overflow: hidden;
}

.poster {
  width: 100%;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  filter: grayscale(1) contrast(1.1);
  transition:
    filter 0.8s,
    transform 1.2s cubic-bezier(0.2, 1, 0.3, 1);
}

.card-link:hover .poster,
.card-link:focus-visible .poster {
  filter: grayscale(0);
  transform: scale(1.04);
}

.meta {
  padding-top: 1.25rem;
}

.index {
  display: block;
  margin-bottom: 0.4rem;
  color: var(--accent);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.15em;
}

.meta h3 {
  font-size: 14px;
  font-weight: 400;
}

.meta p {
  font-size: 12px;
}

.progress {
  position: absolute;
  right: clamp(1.5rem, 5vw, 5rem);
  bottom: 2.5rem;
  left: clamp(1.5rem, 5vw, 5rem);
}

.timeline:not(.animated) .progress {
  display: none;
}

.progress-bar {
  display: block;
  height: 1px;
  background: var(--color-white);
  transform-origin: left;
}

.progress::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: var(--color-border);
}

.ticks {
  display: flex;
  justify-content: space-between;
  margin-top: 0.75rem;
  color: var(--color-muted);
  font-size: 10px;
  letter-spacing: 0.1em;
}

.ticks li {
  transition: color 0.3s;
}

.ticks li.active {
  color: var(--color-white);
}

@media (max-width: 700px) {
  .ticks li:not(.active) {
    visibility: hidden;
  }
}
</style>
