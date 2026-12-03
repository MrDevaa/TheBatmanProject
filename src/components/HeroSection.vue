<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/animations/gsap'
import type { BatSignalScene } from '@/three/batSignalScene'

defineProps<{
  title: string
  synopsis: string
}>()

const emit = defineEmits<{ 'watch-trailer': [] }>()
const root = useTemplateRef<HTMLElement>('root')
let ctx: gsap.Context | undefined

/*
 * Bat-signal en 3D (WebGL). three.js est chargé à la demande, seulement ici.
 * Tant qu'il n'est pas prêt, ou si WebGL manque, le faisceau en CSS reste affiché.
 */
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const webgl = ref(false)
let scene: BatSignalScene | null = null
let visibility: IntersectionObserver | undefined
let disposed = false
let scrollLink: ScrollTrigger | undefined

function onPointerMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  scene?.setPointer(
    (event.clientX / window.innerWidth) * 2 - 1,
    -((event.clientY / window.innerHeight) * 2 - 1),
  )
}

function onVisibilityChange() {
  scene?.setActive(!document.hidden)
}

async function startWebGL() {
  if (!canvas.value || !root.value) return
  const { createBatSignalScene } = await import('@/three/batSignalScene')
  if (disposed || !canvas.value) return
  scene = createBatSignalScene(canvas.value, {
    lite: window.matchMedia('(max-width: 700px)').matches,
    onReady: () => {
      webgl.value = true
      gsap.fromTo(
        canvas.value,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 2.5, ease: 'power2.out' },
      )
    },
  })
  if (!scene) return
  // Pause quand l'ouverture n'est plus à l'écran
  visibility = new IntersectionObserver(([entry]) =>
    scene?.setActive(!!entry?.isIntersecting && !document.hidden),
  )
  visibility.observe(root.value)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('visibilitychange', onVisibilityChange)
  scrollLink = ScrollTrigger.create({
    trigger: root.value,
    start: 'top top',
    end: 'bottom top',
    onUpdate: (self) => scene?.setProgress(self.progress),
  })
}

onMounted(() => {
  if (prefersReducedMotion() || !root.value) return
  ctx = gsap.context(() => {
    // Lent zoom arrière de l'image à l'arrivée, puis parallaxe au scroll.
    gsap.fromTo('.hero-bg', { scale: 1.25 }, { scale: 1.05, duration: 3.5, ease: 'power2.out' })
    gsap.to('.hero-bg-wrap', {
      yPercent: 25,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom top', scrub: true },
    })
    // Le contenu s'efface en remontant quand on quitte la section.
    gsap.to('.hero-content', {
      yPercent: -30,
      autoAlpha: 0,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top top', end: '70% top', scrub: true },
    })
    gsap.from('.hero-meta > *', { autoAlpha: 0, y: 20, stagger: 0.15, delay: 1.6, duration: 1.2 })
  }, root.value)
  void startWebGL()
})

onBeforeUnmount(() => {
  disposed = true
  ctx?.revert()
  visibility?.disconnect()
  scrollLink?.kill()
  window.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  scene?.dispose()
})
</script>

<template>
  <section ref="root" class="hero" :class="{ 'has-webgl': webgl }">
    <div class="hero-bg-wrap" aria-hidden="true">
      <div class="hero-bg" />
    </div>
    <canvas ref="canvas" class="webgl" aria-hidden="true" />
    <div v-if="!webgl" class="beam" aria-hidden="true"><div class="signal" /></div>
    <div v-if="!webgl" class="rain" aria-hidden="true" />
    <div class="lightning" aria-hidden="true" />
    <div class="vignette" aria-hidden="true" />

    <div class="hero-content">
      <span v-reveal:lines.now="400" class="eyebrow">Gotham City · Année deux</span>
      <h1 v-reveal:blur.now="200" class="title">{{ title }}</h1>
      <p v-reveal:lines.now="900" class="synopsis">{{ synopsis }}</p>
      <div class="hero-meta">
        <button type="button" class="btn" data-cursor="Lecture" @click="emit('watch-trailer')">
          <span aria-hidden="true">▶</span> Bande-annonce
        </button>
        <RouterLink to="/films/the-batman-2022" class="btn">Fiche du film</RouterLink>
      </div>
    </div>

    <div class="scroll-hint hint">Faire défiler</div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 100svh;
  padding: var(--header-height) 1.5rem 7rem;
  overflow: hidden;
  text-align: center;
}

.hero-bg-wrap {
  position: absolute;
  inset: 0;
}

.hero-bg {
  position: absolute;
  inset: 0;
  background: url('@/assets/background.webp') center bottom / cover no-repeat;
  filter: grayscale(0.6) brightness(0.55) contrast(1.1);
  transform: scale(1.05);
}

.webgl {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  visibility: hidden; /* révélé en fondu une fois la scène prête */
}

/* Avec la 3D, la photo de fond s'efface derrière la ville dessinée en WebGL. */
.has-webgl .hero-bg {
  opacity: 0.25;
  transition: opacity 2.5s;
}

.vignette {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at center, transparent 30%, rgba(8, 8, 8, 0.85) 100%),
    linear-gradient(
      to bottom,
      rgba(8, 8, 8, 0.4),
      transparent 30%,
      transparent 70%,
      var(--color-black)
    );
  pointer-events: none;
}

.rain {
  position: absolute;
  inset: -100px 0 0;
  background-image: repeating-linear-gradient(
    100deg,
    transparent 0 16px,
    rgba(220, 225, 255, 0.12) 16px 17px,
    transparent 17px 44px
  );
  background-size: 130px 260px;
  animation: rain 0.5s linear infinite;
  pointer-events: none;
  mix-blend-mode: screen;
}

@keyframes rain {
  to {
    background-position: -45px 260px;
  }
}

.lightning {
  position: absolute;
  inset: 0;
  background: rgba(220, 230, 255, 0.8);
  opacity: 0;
  animation: lightning 13s infinite;
  pointer-events: none;
}

@keyframes lightning {
  0%,
  89%,
  92%,
  95%,
  100% {
    opacity: 0;
  }
  90%,
  93% {
    opacity: 0.25;
  }
  94% {
    opacity: 0.08;
  }
}

/* Faisceau du Bat-signal, discret, qui balaie le ciel */
.beam {
  position: absolute;
  left: 12%;
  bottom: 0;
  width: 220px;
  height: 120%;
  transform-origin: bottom center;
  background: linear-gradient(to top, rgba(255, 224, 102, 0.2), rgba(255, 224, 102, 0.02) 85%);
  clip-path: polygon(46% 100%, 54% 100%, 100% 0, 0 0);
  animation: sweep 12s ease-in-out infinite alternate;
  pointer-events: none;
  mix-blend-mode: screen;
}

.signal {
  position: absolute;
  top: 2%;
  left: 50%;
  width: 200px;
  height: 110px;
  border-radius: 50%;
  transform: translateX(-50%);
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 40'%3E%3Cpath fill='%23111' d='M32 8c-2 0-3 4-4 6-3-1-4-4-4-8-5 4-14 6-22 4 6 4 8 11 7 18 4-3 9-3 12 1 3-3 8-3 11 0l2 7 2-7c3-3 8-3 11 0 3-4 8-4 12-1-1-7 1-14 7-18-8 2-17 0-22-4 0 4-1 7-4 8-1-2-2-6-4-6z'/%3E%3C/svg%3E")
      center / 70% no-repeat,
    radial-gradient(ellipse, rgba(255, 224, 102, 0.5), rgba(255, 224, 102, 0.05) 70%);
  filter: blur(1.5px);
}

@keyframes sweep {
  from {
    transform: rotate(8deg);
  }
  to {
    transform: rotate(24deg);
  }
}

.hero-content {
  position: relative;
  z-index: 1;
  max-width: 820px;
}

.title {
  margin-bottom: 2rem;
  font-size: clamp(44px, 10vw, 140px);
  font-weight: 200;
  letter-spacing: 0.25em;
  line-height: 1;
  /* compense l'espacement après la dernière lettre */
  margin-right: -0.25em;
}

.synopsis {
  max-width: 620px;
  margin: 0 auto 2.5rem;
  color: var(--color-light);
  font-size: 15px;
}

.hero-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
}

.hint {
  position: absolute;
  bottom: 2rem;
  left: 50%;
  z-index: 1;
  transform: translateX(-50%);
}

@media (max-width: 700px) {
  /* Sur téléphone : résumé limité à 4 lignes */
  .synopsis {
    display: -webkit-box;
    overflow: hidden;
    font-size: 14px;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
  }

  .beam {
    left: -10%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rain,
  .lightning {
    display: none;
  }
}
</style>
