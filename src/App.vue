<script setup lang="ts">
import { nextTick, onMounted, useTemplateRef } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import PageLoader from '@/components/PageLoader.vue'
import CookieConsent from '@/components/CookieConsent.vue'
import BatSignal from '@/components/BatSignal.vue'
import CustomCursor from '@/components/CustomCursor.vue'
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/animations/gsap'
import { initSmoothScroll, scrollToTop, scrollToElement } from '@/animations/smoothScroll'
import { usePreferencesStore } from '@/stores/preferences'

// Instancié tôt pour appliquer le thème et le curseur dès le premier rendu.
usePreferencesStore()
const route = useRoute()
const curtain = useTemplateRef<HTMLElement>('curtain')

/*
 * Transition entre les pages : un rideau noir monte et couvre l'écran, la page
 * change pendant qu'il est fermé, puis il repart vers le haut.
 * Le rideau n'est retiré que s'il a été fermé : le premier affichage de la page
 * déclenche aussi « enter », sans « leave » avant.
 */
let curtainClosed = false

onMounted(() => {
  initSmoothScroll()
  if (curtain.value) gsap.set(curtain.value, { yPercent: 100, autoAlpha: 0 })
})

function onLeave(_el: Element, done: () => void) {
  if (prefersReducedMotion() || !curtain.value) return done()
  curtainClosed = true
  gsap.fromTo(
    curtain.value,
    { yPercent: 100, autoAlpha: 1 },
    { yPercent: 0, duration: 0.7, ease: 'curtain', onComplete: done },
  )
}

async function onEnter(_el: Element, done: () => void) {
  if (curtainClosed) scrollToTop(true)
  await nextTick()
  ScrollTrigger.refresh()
  if (route.hash) {
    const target = document.querySelector<HTMLElement>(route.hash)
    if (target) setTimeout(() => scrollToElement(target), 400)
  }
  if (!curtainClosed || !curtain.value) return done()
  curtainClosed = false
  gsap.to(curtain.value, {
    yPercent: -100,
    duration: 0.9,
    ease: 'curtain',
    onComplete: () => {
      gsap.set(curtain.value, { yPercent: 100, autoAlpha: 0 })
      done()
    },
  })
}
</script>

<template>
  <a href="#main" class="skip-link">Aller au contenu</a>
  <PageLoader />
  <AppHeader />

  <main id="main" tabindex="-1">
    <RouterView v-slot="{ Component, route: r }">
      <Transition mode="out-in" :css="false" @leave="onLeave" @enter="onEnter">
        <component :is="Component" :key="r.path" />
      </Transition>
    </RouterView>
  </main>

  <AppFooter v-if="!route.meta.fullscreen" />
  <CookieConsent />
  <BatSignal />
  <CustomCursor />

  <div ref="curtain" class="curtain" aria-hidden="true">
    <svg viewBox="0 0 64 40" class="curtain-emblem">
      <path
        d="M32 8c-2 0-3 4-4 6-3-1-4-4-4-8-5 4-14 6-22 4 6 4 8 11 7 18 4-3 9-3 12 1 3-3 8-3 11 0l2 7 2-7c3-3 8-3 11 0 3-4 8-4 12-1-1-7 1-14 7-18-8 2-17 0-22-4 0 4-1 7-4 8-1-2-2-6-4-6z"
      />
    </svg>
  </div>
</template>

<style scoped>
.curtain {
  position: fixed;
  inset: 0;
  z-index: 4000;
  display: grid;
  place-items: center;
  background: var(--color-black);
  visibility: hidden; /* GSAP le montre pendant les transitions */
  pointer-events: none;
}

.curtain-emblem {
  width: 70px;
  fill: var(--accent);
}
</style>
