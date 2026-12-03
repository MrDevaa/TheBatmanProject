<script setup lang="ts">
import { ref, onMounted, useTemplateRef } from 'vue'
import { gsap, prefersReducedMotion } from '@/animations/gsap'
import BatEmblem from './BatEmblem.vue'

// Écran d'ouverture : l'emblème se dessine trait par trait, un compteur monte à 100,
// puis le rideau se lève.
const visible = ref(!prefersReducedMotion())
const count = ref(0)
const root = useTemplateRef<HTMLElement>('root')

function pageLoaded() {
  return new Promise<void>((resolve) => {
    if (document.readyState === 'complete') resolve()
    else window.addEventListener('load', () => resolve(), { once: true })
  })
}

onMounted(async () => {
  if (!visible.value || !root.value) return
  const el = root.value
  const counter = { value: 0 }
  const tl = gsap.timeline()
  tl.from(el.querySelector('.bat-path'), { drawSVG: 0, duration: 2.2, ease: 'power2.inOut' }, 0)
    .to(
      counter,
      {
        value: 100,
        duration: 2.2,
        ease: 'power2.inOut',
        onUpdate: () => (count.value = Math.round(counter.value)),
      },
      0,
    )
    .from(
      el.querySelectorAll('.loader-label span'),
      { yPercent: 100, stagger: 0.08, duration: 0.9 },
      0.2,
    )
  await Promise.all([tl.then(), pageLoaded()])

  gsap
    .timeline({ onComplete: () => (visible.value = false) })
    .to(el.querySelector('.bat-path'), { fill: '#ffffff', duration: 0.5, ease: 'none' })
    .to(el.querySelector('.loader-inner'), { autoAlpha: 0, scale: 1.08, duration: 0.6 }, '+=0.2')
    .to(el, { yPercent: -100, duration: 1.1, ease: 'curtain' }, '-=0.2')
})
</script>

<template>
  <div v-if="visible" ref="root" class="loader" role="status" aria-live="polite">
    <div class="loader-inner">
      <BatEmblem stroke class="emblem" />
      <p class="loader-label"><span>Gotham</span>&nbsp;<span>City</span></p>
      <p class="count" aria-hidden="true">{{ String(count).padStart(3, '0') }}</p>
      <span class="visually-hidden">Chargement de Gotham…</span>
    </div>
  </div>
</template>

<style scoped>
.loader {
  position: fixed;
  inset: 0;
  z-index: 5000;
  display: grid;
  place-items: center;
  background: var(--color-black);
}

.loader-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.emblem {
  width: min(260px, 50vw);
  color: var(--color-white);
}

.loader-label {
  display: flex;
  overflow: hidden;
  color: var(--color-muted);
  font-size: 11px;
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
}

.loader-label span {
  display: inline-block;
}

.count {
  position: fixed;
  right: 2rem;
  bottom: 1.5rem;
  color: var(--color-white);
  font-family: var(--font-display);
  font-size: 64px;
  line-height: 1;
}
</style>
