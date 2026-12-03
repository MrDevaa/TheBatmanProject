<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import { storeToRefs } from 'pinia'
import { gsap } from '@/animations/gsap'
import { usePreferencesStore } from '@/stores/preferences'

// Curseur : un point qui suit la souris et un anneau qui le rattrape avec inertie.
// L'anneau grossit sur les éléments cliquables et affiche un libellé avec data-cursor="…".
const { customCursor } = storeToRefs(usePreferencesStore())
const dot = useTemplateRef<HTMLElement>('dot')
const ring = useTemplateRef<HTMLElement>('ring')
const label = ref('')
const hovering = ref(false)
const enabled = typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches

let moveDot: ((x: number) => void)[] = []
let moveRing: ((x: number) => void)[] = []

function onMove(e: PointerEvent) {
  moveDot[0]?.(e.clientX)
  moveDot[1]?.(e.clientY)
  moveRing[0]?.(e.clientX)
  moveRing[1]?.(e.clientY)
}

function onOver(e: PointerEvent) {
  const target = (e.target as HTMLElement).closest<HTMLElement>(
    'a, button, [role="button"], input, select, label, [data-cursor]',
  )
  hovering.value = !!target
  label.value = target?.dataset.cursor ?? ''
}

onMounted(() => {
  if (!enabled || !dot.value || !ring.value) return
  moveDot = [
    gsap.quickTo(dot.value, 'x', { duration: 0.1 }),
    gsap.quickTo(dot.value, 'y', { duration: 0.1 }),
  ]
  moveRing = [
    gsap.quickTo(ring.value, 'x', { duration: 0.55, ease: 'power3' }),
    gsap.quickTo(ring.value, 'y', { duration: 0.55, ease: 'power3' }),
  ]
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerover', onOver)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerover', onOver)
})
</script>

<template>
  <div v-if="enabled" v-show="customCursor" class="cursor" aria-hidden="true">
    <div ref="ring" class="ring" :class="{ hovering, labelled: !!label }">
      <span v-if="label" class="label">{{ label }}</span>
    </div>
    <div ref="dot" class="dot" />
  </div>
</template>

<style scoped>
.cursor {
  position: fixed;
  inset: 0;
  z-index: 6000;
  pointer-events: none;
  mix-blend-mode: difference;
}

.dot,
.ring {
  position: fixed;
  top: 0;
  left: 0;
  border-radius: 50%;
  transform: translate(-100px, -100px);
}

.dot {
  width: 6px;
  height: 6px;
  margin: -3px 0 0 -3px;
  background: var(--color-white);
}

.ring {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  margin: -18px 0 0 -18px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  transition:
    width 0.4s cubic-bezier(0.7, 0, 0.2, 1),
    height 0.4s cubic-bezier(0.7, 0, 0.2, 1),
    margin 0.4s cubic-bezier(0.7, 0, 0.2, 1),
    background-color 0.4s;
}

.ring.hovering {
  width: 64px;
  height: 64px;
  margin: -32px 0 0 -32px;
  border-color: var(--color-white);
}

.ring.labelled {
  width: 96px;
  height: 96px;
  margin: -48px 0 0 -48px;
  background: var(--color-white);
}

.label {
  color: var(--color-black);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
}
</style>
