<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { RouterLink } from 'vue-router'
import { allies, villains, characters } from '@/data/characters'
import { relations, relationKinds, type RelationKind } from '@/data/network'
import { layoutNetwork, connectionsOf, curvedPath } from '@/utils/network'
import { gsap, prefersReducedMotion } from '@/animations/gsap'
import { usePreferencesStore } from '@/stores/preferences'

const prefs = usePreferencesStore()
const nodes = layoutNetwork(allies, villains, 1000)
const position = new Map(nodes.map((n) => [n.slug, n]))
const bySlug = new Map(characters.map((c) => [c.slug, c]))

const links = relations.map((r, i) => ({
  ...r,
  id: i,
  d: curvedPath(position.get(r.from)!, position.get(r.to)!),
}))

const selected = ref('batman')
const hovered = ref<string | null>(null)
const kindFilter = ref<RelationKind | null>(null)

/** Le personnage mis en avant : celui survolé, sinon celui sélectionné. */
const focus = computed(() => hovered.value ?? selected.value)
const focusConnections = computed(() => connectionsOf(focus.value, relations))
const selectedCharacter = computed(() => bySlug.get(selected.value)!)
const selectedLinks = computed(() => connectionsOf(selected.value, relations).links)

function linkState(link: (typeof links)[number]) {
  if (kindFilter.value && link.kind !== kindFilter.value) return 'hidden'
  return link.from === focus.value || link.to === focus.value ? 'on' : 'off'
}

function nodeState(slug: string) {
  if (slug === focus.value) return 'focus'
  return focusConnections.value.neighbours.has(slug) ? 'near' : 'far'
}

function select(slug: string) {
  selected.value = slug
  prefs.play('key')
}

function other(link: { from: string; to: string }) {
  return bySlug.get(link.from === selected.value ? link.to : link.from)!
}

const svg = useTemplateRef<SVGSVGElement>('svg')
let ctx: gsap.Context | undefined

onMounted(() => {
  if (prefersReducedMotion() || !svg.value) return
  const el = svg.value
  ctx = gsap.context(() => {
    // Les nœuds apparaissent depuis le centre, puis les liens se tracent.
    // Joué par un IntersectionObserver (et non ScrollTrigger) : le recalcul de
    // ScrollTrigger pendant la transition de page interrompait l'animation.
    const tl = gsap.timeline({ paused: true })
    tl.fromTo(
      '.node',
      { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%' },
      {
        scale: 1,
        autoAlpha: 1,
        duration: 0.9,
        stagger: { each: 0.05, from: 'center' },
        ease: 'back.out(1.6)',
        clearProps: 'opacity,visibility,transform',
      },
    ).fromTo(
      '.link',
      { drawSVG: '0%' },
      { drawSVG: '100%', duration: 1.4, stagger: 0.03, ease: 'power2.inOut', clearProps: 'all' },
      0.3,
    )

    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        tl.play()
        observer?.disconnect()
      },
      { threshold: 0.2 },
    )
    observer.observe(el)
  }, el)
})

let observer: IntersectionObserver | undefined

onBeforeUnmount(() => {
  observer?.disconnect()
  ctx?.revert()
})
</script>

<template>
  <div class="page">
    <div class="container">
      <span v-reveal class="eyebrow">Le réseau de Gotham</span>
      <h1 v-reveal:lines class="page-title">Qui est lié<br />à qui</h1>
      <p v-reveal="200" class="page-intro">
        Famille, alliés, amours impossibles et ennemis jurés. Survolez un personnage pour voir ses
        liens, cliquez pour ouvrir son dossier.
      </p>

      <div class="legend" role="group" aria-label="Filtrer les liens">
        <button
          type="button"
          class="chip"
          :aria-pressed="kindFilter === null"
          @click="kindFilter = null"
        >
          Tous les liens
        </button>
        <button
          v-for="(label, kind) in relationKinds"
          :key="kind"
          type="button"
          class="chip"
          :aria-pressed="kindFilter === kind"
          @click="kindFilter = kindFilter === kind ? null : kind"
        >
          <span class="swatch" :data-kind="kind" aria-hidden="true" />
          {{ label }}
        </button>
      </div>

      <div class="layout">
        <svg
          ref="svg"
          class="network"
          viewBox="0 0 1000 1000"
          role="group"
          aria-label="Réseau des personnages"
        >
          <circle cx="500" cy="500" r="200" class="orbit" />
          <circle cx="500" cy="500" r="400" class="orbit" />

          <path
            v-for="link in links"
            :key="link.id"
            :d="link.d"
            class="link"
            :data-kind="link.kind"
            :data-state="linkState(link)"
          />

          <g
            v-for="node in nodes"
            :key="node.slug"
            class="node"
            :data-state="nodeState(node.slug)"
            :class="{
              selected: node.slug === selected,
              villain: bySlug.get(node.slug)?.side === 'ennemi',
            }"
            role="button"
            tabindex="0"
            :aria-label="bySlug.get(node.slug)?.name"
            :aria-pressed="node.slug === selected"
            data-cursor="Dossier"
            @click="select(node.slug)"
            @keydown.enter.prevent="select(node.slug)"
            @keydown.space.prevent="select(node.slug)"
            @pointerenter="hovered = node.slug"
            @pointerleave="hovered = null"
            @focus="hovered = node.slug"
            @blur="hovered = null"
          >
            <circle
              :cx="node.x"
              :cy="node.y"
              :r="node.slug === 'batman' ? 46 : 30"
              class="node-circle"
            />
            <!-- Batman : l'emblème (viewBox 64x40, centré et agrandi) ; les autres : un monogramme -->
            <path
              v-if="node.slug === 'batman'"
              class="node-bat"
              :transform="`translate(${node.x - 26} ${node.y - 17}) scale(0.82)`"
              d="M32 8c-2 0-3 4-4 6-3-1-4-4-4-8-5 4-14 6-22 4 6 4 8 11 7 18 4-3 9-3 12 1 3-3 8-3 11 0l2 7 2-7c3-3 8-3 11 0 3-4 8-4 12-1-1-7 1-14 7-18-8 2-17 0-22-4 0 4-1 7-4 8-1-2-2-6-4-6z"
            />
            <text v-else :x="node.x" :y="node.y + 1" class="node-symbol">
              {{ bySlug.get(node.slug)?.symbol }}
            </text>
            <text :x="node.x" :y="node.y + (node.slug === 'batman' ? 72 : 54)" class="node-name">
              {{ bySlug.get(node.slug)?.name }}
            </text>
          </g>
        </svg>

        <aside class="dossier" aria-live="polite" data-lenis-prevent>
          <span class="eyebrow">{{
            selectedCharacter.side === 'ennemi' ? 'Criminel' : 'Allié'
          }}</span>
          <h2>{{ selectedCharacter.name }}</h2>
          <p class="muted real">{{ selectedCharacter.realName }}</p>
          <p class="description">{{ selectedCharacter.description }}</p>

          <h3 class="links-title">Liens ({{ selectedLinks.length }})</h3>
          <ul class="links-list">
            <li v-for="link in selectedLinks" :key="`${link.from}-${link.to}`">
              <button type="button" class="link-row" @click="select(other(link).slug)">
                <span class="swatch" :data-kind="link.kind" aria-hidden="true" />
                <span class="link-name">{{ other(link).name }}</span>
                <span class="link-label">{{ link.label }}</span>
              </button>
            </li>
          </ul>

          <RouterLink
            :to="
              selectedCharacter.side === 'ennemi'
                ? `/ennemis?dossier=${selected}`
                : `/personnages#${selected}`
            "
            class="btn"
          >
            Ouvrir la fiche
          </RouterLink>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.legend .chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.swatch {
  display: inline-block;
  width: 18px;
  height: 0;
  border-top: 1px solid;
}

.swatch[data-kind='famille'] {
  border-color: var(--color-white);
  border-top-width: 2px;
}
.swatch[data-kind='allié'] {
  border-color: #9a9aa6;
}
.swatch[data-kind='amour'] {
  border-color: #ff8fb1;
  border-top-style: dashed;
}
.swatch[data-kind='complice'] {
  border-color: #b48cff;
  border-top-style: dotted;
  border-top-width: 2px;
}
.swatch[data-kind='rupture'] {
  border-color: #ff9f1a;
  border-top-style: dashed;
}
.swatch[data-kind='ennemi'] {
  border-color: var(--accent);
}

.layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 3rem;
  align-items: start;
}

.network {
  width: 100%;
  overflow: visible;
}

.orbit {
  fill: none;
  stroke: var(--color-border);
  stroke-dasharray: 2 8;
}

.link {
  fill: none;
  stroke-width: 1.5;
  transition:
    opacity 0.5s,
    stroke-width 0.5s;
}

.link[data-kind='famille'] {
  stroke: #fff;
  stroke-width: 2.5;
}
.link[data-kind='allié'] {
  stroke: #9a9aa6;
}
.link[data-kind='amour'] {
  stroke: #ff8fb1;
  stroke-dasharray: 8 6;
}
.link[data-kind='complice'] {
  stroke: #b48cff;
  stroke-dasharray: 2 5;
  stroke-width: 2.5;
}
.link[data-kind='rupture'] {
  stroke: #ff9f1a;
  stroke-dasharray: 10 5;
}
.link[data-kind='ennemi'] {
  stroke: var(--accent);
}

.link[data-state='off'] {
  opacity: 0.12;
}

.link[data-state='on'] {
  opacity: 1;
  stroke-width: 3;
}

.link[data-state='hidden'] {
  opacity: 0;
}

.node {
  cursor: pointer;
  outline: none;
  transition: opacity 0.5s;
}

.node[data-state='far'] {
  opacity: 0.3;
}

.node-circle {
  fill: var(--color-black);
  stroke: rgba(255, 255, 255, 0.5);
  stroke-width: 1.5;
  transition:
    fill 0.4s,
    stroke 0.4s;
}

.villain .node-circle {
  stroke: color-mix(in srgb, var(--accent) 70%, transparent);
}

.node[data-state='focus'] .node-circle,
.node:focus-visible .node-circle {
  fill: var(--color-white);
  stroke: var(--color-white);
}

.node.selected .node-circle {
  stroke: var(--accent);
  stroke-width: 4;
}

.node-symbol {
  fill: var(--color-white);
  font-family: var(--font-display);
  font-size: 22px;
  letter-spacing: 0.05em;
  text-anchor: middle;
  dominant-baseline: central;
  pointer-events: none;
}

.node-bat {
  fill: var(--color-white);
  pointer-events: none;
}

.node[data-state='focus'] .node-bat,
.node[data-state='focus'] .node-symbol {
  fill: var(--color-black);
}

.node-name {
  fill: var(--color-light);
  font-size: 15px;
  letter-spacing: 0.15em;
  text-anchor: middle;
  text-transform: uppercase;
  paint-order: stroke;
  stroke: var(--color-black);
  stroke-width: 5px;
  pointer-events: none;
}

.dossier {
  position: sticky;
  top: calc(var(--header-height-compact) + 2rem);
  max-height: calc(100vh - var(--header-height-compact) - 4rem);
  overflow-y: auto;
  padding: 2rem;
  border: 1px solid var(--color-border);
}

.dossier h2 {
  font-size: 22px;
  font-weight: 300;
}

.real {
  font-size: 13px;
}

.description {
  margin: 1.25rem 0 2rem;
  font-size: 14px;
}

.links-title {
  margin-bottom: 0.75rem;
  color: var(--color-muted);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: var(--tracking-wide);
}

.links-list {
  margin-bottom: 2rem;
  border-top: 1px solid var(--color-border);
}

.link-row {
  display: grid;
  grid-template-columns: 22px 1fr;
  gap: 0 0.75rem;
  align-items: center;
  width: 100%;
  padding: 0.7rem 0;
  border: 0;
  border-bottom: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-light);
  text-align: left;
  cursor: pointer;
}

.link-row:hover .link-name {
  color: var(--accent);
}

.link-name {
  color: var(--color-white);
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition: color 0.3s;
}

.link-label {
  grid-column: 2;
  color: var(--color-muted);
  font-size: 12px;
}

@media (max-width: 1000px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .dossier {
    position: static;
    max-height: none;
  }

  .node-name {
    font-size: 20px;
  }
}
</style>
