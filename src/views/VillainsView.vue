<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { gsap, prefersReducedMotion } from '@/animations/gsap'
import { usePanZoom } from '@/composables/usePanZoom'
import { boardLinks, boardNodes, nodeBySlug, WORLD } from '@/data/rogues'
import { CARD, centerOn, elbowPath } from '@/utils/board'
import { usePreferencesStore } from '@/stores/preferences'
import DossierPortrait from '@/components/villains/DossierPortrait.vue'
import VillainDossier from '@/components/villains/VillainDossier.vue'

/*
 * Le tableau d'enquête : tous les ennemis de Batman et leur entourage, reliés entre eux.
 * On le parcourt en glissant, on zoome à la molette (ou en pinçant), et un clic
 * sur un portrait ouvre son dossier. Le dossier ouvert est dans l'adresse (?dossier=joker).
 */
const route = useRoute()
const router = useRouter()
const prefs = usePreferencesStore()
const viewport = useTemplateRef<HTMLElement>('viewport')
const { view, limits, fit, zoomBy, focusOn, panBy } = usePanZoom(viewport, WORLD, () =>
  window.innerWidth < 700 ? 150 : 190,
)

const hovered = ref<string | null>(null)

const dossier = computed<string | null>({
  get: () => {
    const q = route.query.dossier
    return typeof q === 'string' && nodeBySlug.has(q) ? q : null
  },
  set: (slug) => {
    const last = dossier.value
    void router.replace({ query: slug ? { dossier: slug } : {} })
    // À la fermeture, le tableau se recentre sur le dernier dossier consulté.
    if (!slug && last) {
      const n = nodeBySlug.get(last)
      if (n) focusOn(n, Math.max(view.scale, limits.fit * 1.6))
    }
  },
})

function openDossier(slug: string) {
  prefs.play('whoosh')
  dossier.value = slug
}

const paths = computed(() =>
  boardLinks.map((l) => {
    const a = nodeBySlug.get(l.from)!
    const b = nodeBySlug.get(l.to)!
    return { ...l, ...elbowPath(a, b, CARD, l.route) }
  }),
)

const related = computed(() => {
  if (!hovered.value) return null
  const set = new Set([hovered.value])
  for (const l of boardLinks) {
    if (l.from === hovered.value) set.add(l.to)
    if (l.to === hovered.value) set.add(l.from)
  }
  return set
})

const linkState = (from: string, to: string) =>
  !hovered.value ? '' : from === hovered.value || to === hovered.value ? 'on' : 'dim'

const nodeState = (slug: string) =>
  !related.value ? '' : slug === hovered.value ? 'focus' : related.value.has(slug) ? 'near' : 'dim'

const worldStyle = computed(() => ({
  width: `${WORLD.width}px`,
  height: `${WORLD.height}px`,
  transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
}))

/** Le brouillard bouge un peu avec le tableau, pour donner de la profondeur. */
const smokeStyle = computed(() => ({
  transform: `translate3d(${view.x * 0.06}px, ${view.y * 0.06}px, 0)`,
}))

const zoomLabel = computed(() => `${Math.round((view.scale / limits.fit) * 100)} %`)

/** Au clavier : si le portrait qui reçoit le focus est hors de l'écran, on l'amène au centre. */
function onNodeFocus(slug: string, event: FocusEvent) {
  hovered.value = slug
  if (!event.target || !viewport.value) return
  const rect = (event.target as HTMLElement).getBoundingClientRect()
  const box = viewport.value.getBoundingClientRect()
  const visible =
    rect.left >= box.left &&
    rect.right <= box.right &&
    rect.top >= box.top &&
    rect.bottom <= box.bottom
  if (!visible) focusOn(nodeBySlug.get(slug)!, Math.max(view.scale, limits.fit * 1.4))
}

function onViewportKeydown(event: KeyboardEvent) {
  if (event.target !== viewport.value) return
  const step = 120
  const keys: Record<string, () => void> = {
    ArrowLeft: () => panBy(step, 0),
    ArrowRight: () => panBy(-step, 0),
    ArrowUp: () => panBy(0, step),
    ArrowDown: () => panBy(0, -step),
    '+': () => zoomBy(1.3),
    '=': () => zoomBy(1.3),
    '-': () => zoomBy(1 / 1.3),
    '0': () => fit(),
  }
  const action = keys[event.key]
  if (!action) return
  event.preventDefault()
  action()
}

/* ---------- Apparition ---------- */
let intro: gsap.core.Timeline | undefined

onMounted(async () => {
  await nextTick()
  const el = viewport.value
  if (!el) return
  // Sur téléphone, le tableau entier serait illisible : on démarre zoomé sur Batman.
  if (el.clientWidth < 700) {
    Object.assign(
      view,
      centerOn(
        nodeBySlug.get('batman')!,
        { width: el.clientWidth, height: el.clientHeight },
        limits.fit * 2.6,
      ),
    )
  }
  if (prefersReducedMotion()) return
  const center = nodeBySlug.get('batman')!
  const nodes = [...el.querySelectorAll<HTMLElement>('.node')]
  // Les portraits apparaissent du centre vers l'extérieur, puis les liens se tracent.
  const delay = (n: HTMLElement) => {
    const node = nodeBySlug.get(n.dataset.slug!)!
    return Math.hypot(node.x - center.x, node.y - center.y) / 1400
  }
  const start = { ...view }
  intro = gsap
    .timeline({ delay: 0.5 })
    .fromTo(
      view,
      {
        scale: start.scale * 0.82,
        x: start.x + (WORLD.width * start.scale * 0.18) / 2,
        y: start.y + (WORLD.height * start.scale * 0.18) / 2,
      },
      { ...start, duration: 2.4, ease: 'power3.out' },
      0,
    )
    .fromTo(
      nodes,
      { autoAlpha: 0, y: 20 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 1.2,
        delay: (i) => delay(nodes[i]!),
        clearProps: 'opacity,visibility,transform',
      },
      0,
    )
    .fromTo(
      el.querySelectorAll('.link'),
      { drawSVG: '0%' },
      { drawSVG: '100%', duration: 1.4, stagger: 0.05, ease: 'power2.inOut', clearProps: 'all' },
      0.8,
    )
    .fromTo(
      el.querySelectorAll('.arrowhead'),
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.6, clearProps: 'all' },
      2,
    )
})

onBeforeUnmount(() => intro?.kill())
</script>

<template>
  <div class="board-page">
    <header class="board-head">
      <span class="eyebrow">Dossiers du GCPD · {{ boardNodes.length }} fiches</span>
      <h1 class="board-title">La galerie des ennemis</h1>
    </header>

    <div
      ref="viewport"
      class="viewport"
      tabindex="0"
      role="application"
      aria-roledescription="tableau"
      aria-label="Tableau des ennemis de Batman. Flèches pour se déplacer, plus et moins pour zoomer, Tab pour parcourir les fiches."
      data-lenis-prevent
      @keydown="onViewportKeydown"
    >
      <div class="smoke" :style="smokeStyle" aria-hidden="true"><span /><span /><span /></div>

      <div class="world" :style="worldStyle">
        <svg
          class="links"
          :viewBox="`0 0 ${WORLD.width} ${WORLD.height}`"
          :width="WORLD.width"
          :height="WORLD.height"
          aria-hidden="true"
        >
          <g
            v-for="p in paths"
            :key="p.from + p.to"
            :class="['link-group', linkState(p.from, p.to)]"
          >
            <path class="link" :d="p.d" />
            <!-- pointe de flèche à l'arrivée -->
            <path class="arrowhead" :d="p.d" marker-end="url(#arrow)" stroke="transparent" />
            <text :x="p.mid.x" :y="p.mid.y" :text-anchor="p.anchor" class="link-label">
              {{ p.label }}
            </text>
          </g>
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0 1 L9 5 L0 9" class="arrow-tip" />
            </marker>
          </defs>
        </svg>

        <button
          v-for="(n, i) in boardNodes"
          :key="n.slug"
          type="button"
          class="node"
          :class="{ minor: !n.major, center: n.slug === 'batman' }"
          :data-slug="n.slug"
          :data-state="nodeState(n.slug)"
          :style="{
            left: `${n.x - CARD.width / 2}px`,
            top: `${n.y - CARD.height / 2}px`,
            width: `${CARD.width}px`,
          }"
          data-cursor="Dossier"
          :aria-label="`${n.name} : ouvrir le dossier`"
          @click="openDossier(n.slug)"
          @mouseenter="hovered = n.slug"
          @mouseleave="hovered = null"
          @focus="onNodeFocus(n.slug, $event)"
          @blur="hovered = null"
        >
          <span class="photo" :style="{ height: `${CARD.height}px` }">
            <DossierPortrait :slug="n.slug" :name="n.name" :index="i + 1" />
          </span>
          <span class="node-name">{{ n.name }}</span>
        </button>
      </div>
    </div>

    <div class="controls" role="group" aria-label="Zoom">
      <button type="button" class="ctrl" aria-label="Dézoomer" @click="zoomBy(1 / 1.4)">−</button>
      <span class="zoom" aria-live="polite">{{ zoomLabel }}</span>
      <button type="button" class="ctrl" aria-label="Zoomer" @click="zoomBy(1.4)">+</button>
      <button type="button" class="ctrl wide" @click="fit()">Tout voir</button>
    </div>

    <p class="help" aria-hidden="true">
      Glisser pour explorer · Molette pour zoomer · Clic pour ouvrir
    </p>

    <VillainDossier v-model:slug="dossier" />
  </div>
</template>

<style scoped>
.board-page {
  position: relative;
  height: 100svh;
  overflow: hidden;
  background: var(--color-black);
}

.board-head {
  position: absolute;
  top: calc(var(--header-height) + 0.5rem);
  left: clamp(1.25rem, 3vw, 2.5rem);
  z-index: 2;
  pointer-events: none;
}

.board-title {
  margin-top: 0.4rem;
  font-size: clamp(18px, 2vw, 26px);
  font-weight: 200;
  letter-spacing: 0.3em;
}

.viewport {
  position: absolute;
  inset: 0;
  overflow: hidden;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.viewport:active {
  cursor: grabbing;
}

.viewport:focus-visible {
  outline: 1px solid rgba(255, 255, 255, 0.3);
  outline-offset: -1px;
}

/* Brouillard : quelques nappes floues qui dérivent lentement */
.smoke {
  position: absolute;
  inset: -20%;
  pointer-events: none;
}

.smoke span {
  position: absolute;
  width: 60vw;
  height: 30vw;
  border-radius: 50%;
  background: radial-gradient(ellipse, rgba(140, 150, 170, 0.07), transparent 65%);
  filter: blur(30px);
  animation: drift 38s ease-in-out infinite alternate;
}

.smoke span:nth-child(1) {
  top: 20%;
  left: 10%;
}

.smoke span:nth-child(2) {
  top: 55%;
  left: 45%;
  animation-duration: 52s;
  animation-delay: -12s;
}

.smoke span:nth-child(3) {
  top: 10%;
  left: 60%;
  background: radial-gradient(ellipse, rgba(227, 19, 15, 0.05), transparent 65%);
  animation-duration: 44s;
  animation-delay: -20s;
}

@keyframes drift {
  to {
    transform: translate(12vw, 6vw) rotate(12deg) scale(1.2);
  }
}

.world {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
}

.links {
  position: absolute;
  inset: 0;
  overflow: visible;
}

.link {
  fill: none;
  stroke: rgba(255, 255, 255, 0.32);
  stroke-width: 1.2;
  transition:
    stroke 0.4s,
    opacity 0.4s;
}

.arrowhead {
  fill: none;
}

.arrow-tip {
  fill: none;
  stroke: rgba(255, 255, 255, 0.55);
  stroke-width: 1.4;
}

.link-label {
  fill: var(--color-light);
  font-size: 13px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0;
  transition: opacity 0.4s;
  pointer-events: none;
}

.link-group.on .link {
  stroke: var(--color-white);
  stroke-width: 1.6;
}

.link-group.on .link-label {
  opacity: 1;
}

.link-group.dim {
  opacity: 0.15;
}

.link-group {
  transition: opacity 0.4s;
}

/* Portraits */
.node {
  position: absolute;
  display: block;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-light);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: opacity 0.4s;
}

.photo {
  display: block;
  font-size: 18px; /* taille des initiales du portrait de remplacement */
  outline: 1px solid rgba(255, 255, 255, 0.08);
  transition:
    outline-color 0.4s,
    transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.node-name {
  display: block;
  margin-top: 12px;
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0.22em;
  line-height: 1.5;
  text-transform: uppercase;
  white-space: normal;
}

.minor {
  opacity: 0.55;
}

.minor .node-name {
  color: var(--color-muted);
}

.center .photo {
  outline-color: rgba(255, 255, 255, 0.35);
}

.node:hover .photo,
.node:focus-visible .photo,
.node[data-state='focus'] .photo {
  outline-color: var(--color-white);
  transform: scale(1.06);
}

.node:hover :deep(img),
.node:focus-visible :deep(img) {
  filter: none;
}

.node:focus-visible {
  outline: none;
}

.node[data-state='focus'],
.node[data-state='near'] {
  opacity: 1;
}

.node[data-state='dim'] {
  opacity: 0.2;
}

/* Barre de zoom */
.controls {
  position: absolute;
  bottom: 1.5rem;
  left: clamp(1.25rem, 3vw, 2.5rem);
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.ctrl {
  min-width: 38px;
  height: 38px;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  background: rgba(8, 8, 8, 0.6);
  color: var(--color-light);
  font: inherit;
  font-size: 16px;
  cursor: pointer;
  transition:
    border-color 0.3s,
    color 0.3s;
}

.ctrl.wide {
  margin-left: 0.5rem;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
}

.ctrl:hover,
.ctrl:focus-visible {
  border-color: var(--color-white);
  color: var(--color-white);
}

.zoom {
  min-width: 56px;
  color: var(--color-muted);
  font-size: 10px;
  letter-spacing: 0.15em;
  text-align: center;
}

.help {
  position: absolute;
  right: clamp(1.25rem, 3vw, 2.5rem);
  bottom: 1.5rem;
  z-index: 2;
  color: var(--color-muted);
  font-size: 10px;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
  pointer-events: none;
}

@media (max-width: 700px) {
  .help {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .smoke span {
    animation: none;
  }
}
</style>
