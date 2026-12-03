<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { gsap, SplitText, prefersReducedMotion } from '@/animations/gsap'
import { lockScroll } from '@/animations/smoothScroll'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { boardNodes, linksOf, nodeBySlug } from '@/data/rogues'
import { parseBio, yearOf } from '@/utils/board'
import { credits } from '@/data/portraits'
import { usePreferencesStore } from '@/stores/preferences'
import DossierPortrait from './DossierPortrait.vue'

/*
 * Dossier plein écran d'un personnage : son portrait en miroir sur les bords,
 * son nom, sa biographie (les noms liés sont entourés à la main et cliquables)
 * et une petite frise avec l'année de sa première apparition.
 */
const slug = defineModel<string | null>('slug', { default: null })
const prefs = usePreferencesStore()
const root = ref<HTMLElement | null>(null)
const open = computed(() => slug.value !== null && nodeBySlug.has(slug.value))
const node = computed(() => (slug.value ? nodeBySlug.get(slug.value) : undefined))
const index = computed(() => boardNodes.findIndex((n) => n.slug === slug.value))
const segments = computed(() => (node.value ? parseBio(node.value.bio) : []))
const credit = computed(() => (node.value ? credits[node.value.slug] : undefined))
const links = computed(() => (node.value ? linksOf(node.value.slug) : []))
const firstName = computed(() => node.value?.name.replace(/^(Le |La |L'|Mr\. )/, '').split(' ')[0])

const { focusFirst } = useFocusTrap(root, open)

function go(next: string) {
  prefs.play('whoosh')
  slug.value = next
}

function step(delta: number) {
  const i = (index.value + delta + boardNodes.length) % boardNodes.length
  go(boardNodes[i]!.slug)
}

function close() {
  slug.value = null
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
  else if (event.key === 'ArrowRight') step(1)
  else if (event.key === 'ArrowLeft') step(-1)
}

/* ---------- Animations ---------- */
let split: SplitText | undefined
let tl: gsap.core.Timeline | undefined

function playIntro() {
  const el = root.value
  if (!el || prefersReducedMotion()) return
  tl?.kill()
  split?.revert()
  split = SplitText.create(el.querySelector('.name'), { type: 'chars', mask: 'chars' })
  tl = gsap
    .timeline()
    .fromTo(
      el.querySelectorAll('.side'),
      { autoAlpha: 0, scale: 1.12 },
      { autoAlpha: 1, scale: 1, duration: 2.2, ease: 'power2.out' },
    )
    .fromTo(
      el.querySelector('.eyebrow'),
      { autoAlpha: 0, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.8 },
      0.2,
    )
    .from(split.chars, { yPercent: 110, duration: 1, stagger: 0.03 }, 0.25)
    .fromTo(
      el.querySelectorAll('.real, .bio, .links, .credit'),
      { autoAlpha: 0, y: 20, filter: 'blur(6px)' },
      { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, stagger: 0.12 },
      0.5,
    )
    .fromTo(
      el.querySelectorAll('.circle path'),
      { drawSVG: '0%' },
      { drawSVG: '100%', duration: 0.9, stagger: 0.25, ease: 'power2.inOut' },
      1.2,
    )
    .fromTo(
      el.querySelectorAll('.timeline > *'),
      { autoAlpha: 0, y: -10 },
      { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.12 },
      0.8,
    )
}

watch(
  slug,
  async (current, previous) => {
    if (!open.value) return
    await nextTick()
    playIntro()
    if (previous === null || previous === undefined) void nextTick(focusFirst)
    root.value?.querySelector('.text')?.scrollTo({ top: 0 })
  },
  { flush: 'post' },
)

watch(open, (isOpen) => {
  lockScroll(isOpen)
  if (isOpen) window.addEventListener('keydown', onKeydown)
  else window.removeEventListener('keydown', onKeydown)
})

function onEnter(el: Element, done: () => void) {
  if (prefersReducedMotion()) return done()
  gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, onComplete: done })
}

function onLeave(el: Element, done: () => void) {
  tl?.kill()
  split?.revert()
  if (prefersReducedMotion()) return done()
  gsap.to(el, { autoAlpha: 0, duration: 0.4, onComplete: done })
}

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  tl?.kill()
  split?.revert()
  if (open.value) lockScroll(false)
})
</script>

<template>
  <Teleport to="body">
    <Transition :css="false" @enter="onEnter" @leave="onLeave">
      <div
        v-if="open && node"
        ref="root"
        class="dossier"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dossier-name"
        data-lenis-prevent
      >
        <!-- Fond : le portrait sur les deux bords, en miroir, et une grille fine -->
        <div class="backdrop" aria-hidden="true">
          <div class="side left">
            <DossierPortrait :key="node.slug" :slug="node.slug" :name="node.name" />
          </div>
          <div class="side right">
            <DossierPortrait :key="node.slug" :slug="node.slug" :name="node.name" />
          </div>
          <div class="grid-lines" />
          <div class="shade" />
        </div>

        <div class="content">
          <div :key="node.slug" class="text">
            <span class="eyebrow">{{ node.role }}</span>
            <h2 id="dossier-name" class="name">{{ node.name }}</h2>
            <p v-if="node.realName !== node.name" class="real">{{ node.realName }}</p>

            <p class="bio">
              <template v-for="(s, i) in segments" :key="i">
                <button
                  v-if="s.slug && s.slug !== node.slug"
                  type="button"
                  class="mention"
                  @click="go(s.slug)"
                >
                  {{ s.text }}
                  <svg class="circle" viewBox="0 0 100 36" preserveAspectRatio="none">
                    <path
                      d="M12 27C3 21 4 10 22 6c20-4 52-5 68 2 12 6 8 17-10 22-20 5-52 5-66-1C2 24 3 13 16 9"
                    />
                  </svg>
                </button>
                <template v-else>{{ s.text }}</template>
              </template>
            </p>

            <ul class="links" aria-label="Liens">
              <li v-for="l in links" :key="l.from + l.to">
                <button type="button" @click="go(l.other.slug)">
                  <span class="link-name">{{ l.other.name }}</span>
                  <span class="link-label">{{ l.label }}</span>
                </button>
              </li>
            </ul>

            <p v-if="credit" class="credit">
              <span class="played">
                Interprété par <strong>{{ credit.actor }}</strong> · {{ credit.film }}
              </span>
              <a :href="credit.source" target="_blank" rel="noopener">
                Photo : {{ credit.author }} · {{ credit.license }} · Wikimedia Commons
              </a>
            </p>
          </div>

          <!-- Petite frise : le personnage et l'année de sa première apparition -->
          <div class="timeline" aria-hidden="true">
            <span class="t-name">{{ firstName }}</span>
            <span class="t-dot" />
            <span class="t-line" />
            <span class="t-year">{{ yearOf(node.firstAppearance) }}</span>
          </div>
        </div>

        <footer class="bar">
          <p class="meta">
            <span v-if="node.threat" class="threat" :data-level="node.threat">
              Menace {{ node.threat.toLowerCase() }}
            </span>
            <span>{{ node.firstAppearance }}</span>
            <span v-if="node.status" class="muted">{{ node.status }}</span>
          </p>
          <div class="nav">
            <button type="button" class="nav-btn" @click="step(-1)">
              <span aria-hidden="true">←</span> Précédent
            </button>
            <button type="button" class="nav-btn" @click="step(1)">
              Suivant <span aria-hidden="true">→</span>
            </button>
            <button type="button" class="nav-btn close" data-cursor="Fermer" @click="close">
              Fermer <span aria-hidden="true">✕</span>
            </button>
          </div>
        </footer>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dossier {
  position: fixed;
  inset: 0;
  z-index: 140; /* sous le header (200) et le menu (150) */
  display: grid;
  grid-template-rows: 1fr auto;
  overflow: hidden;
  background: var(--color-black);
}

.backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.side {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 46vw;
  font-size: 4vw; /* taille des initiales du portrait de remplacement */
  filter: brightness(0.5) saturate(0.7);
}

.side.left {
  left: -8vw;
  mask-image: linear-gradient(to right, #000 35%, transparent 95%);
}

.side.right {
  right: -8vw;
  transform: scaleX(-1); /* le même portrait, en miroir */
  mask-image: linear-gradient(to right, #000 35%, transparent 95%);
}

.grid-lines {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 64px 64px;
}

.shade {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 50%, rgba(8, 8, 8, 0.2), rgba(8, 8, 8, 0.75) 80%),
    linear-gradient(to right, rgba(8, 8, 8, 0.55), transparent 45%);
}

.content {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 480px) 1fr;
  gap: 4rem;
  align-items: center;
  min-height: 0;
  padding: calc(var(--header-height) + 1.5rem) clamp(1.5rem, 6vw, 6rem) 1rem;
}

.text {
  max-height: 100%;
  overflow-y: auto;
  padding-right: 0.5rem;
  text-align: center;
}

.eyebrow {
  display: block;
  margin-bottom: 1rem;
}

.name {
  margin-bottom: 0.75rem;
  font-size: clamp(32px, 4.2vw, 58px);
  font-weight: 200;
  letter-spacing: 0.2em;
  line-height: 1.15;
}

.real {
  margin-bottom: 2rem;
  color: var(--color-muted);
  font-size: 11px;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
}

.bio {
  color: var(--color-light);
  font-size: 15px;
  letter-spacing: 0.04em;
  line-height: 1.9;
  text-align: justify;
  hyphens: auto;
}

/* Nom lié dans le texte, entouré d'un trait dessiné à la main */
.mention {
  position: relative;
  display: inline;
  padding: 0 0.1em;
  border: 0;
  background: none;
  color: var(--color-white);
  font: inherit;
  letter-spacing: inherit;
  cursor: pointer;
}

.circle {
  position: absolute;
  inset: -0.35em -0.6em;
  width: calc(100% + 1.2em);
  height: calc(100% + 0.7em);
  overflow: visible;
  pointer-events: none;
}

.circle path {
  fill: none;
  stroke: rgba(255, 255, 255, 0.75);
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
  transition: stroke 0.3s;
}

.mention:hover .circle path,
.mention:focus-visible .circle path {
  stroke: var(--accent);
}

.links {
  display: grid;
  gap: 0;
  margin-top: 2.5rem;
  border-top: 1px solid var(--color-border);
  text-align: left;
}

.links button {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  padding: 0.7rem 0;
  border: 0;
  border-bottom: 1px solid var(--color-border);
  background: none;
  color: var(--color-muted);
  font: inherit;
  cursor: pointer;
  transition: color 0.3s;
}

.links button:hover,
.links button:focus-visible {
  color: var(--color-white);
}

.link-name {
  text-align: left;
  font-size: 11px;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
}

.link-label {
  font-size: 12px;
  text-align: right;
}

.credit {
  display: grid;
  gap: 0.35rem;
  margin-top: 2rem;
  color: var(--color-muted);
  font-size: 11px;
  text-align: left;
}

.played {
  letter-spacing: 0.08em;
}

.played strong {
  color: var(--color-light);
  font-weight: 400;
}

.credit a {
  color: inherit;
  font-size: 10px;
  text-decoration: underline;
  text-decoration-color: var(--color-border-strong);
  text-underline-offset: 3px;
}

.credit a:hover {
  color: var(--color-white);
}

.timeline {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-self: center;
  gap: 0.5rem;
}

.t-name,
.t-year {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.t-dot {
  width: 16px;
  height: 16px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  background: radial-gradient(circle, var(--color-white) 25%, rgba(255, 255, 255, 0.25) 30%);
}

.t-line {
  width: 1px;
  height: 90px;
  background: repeating-linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.6) 0 2px,
    transparent 2px 6px
  );
}

.bar {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.25rem clamp(1.5rem, 6vw, 6rem) 1.5rem;
  border-top: 1px solid var(--color-border);
  background: rgba(8, 8, 8, 0.6);
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  align-items: center;
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.threat {
  padding: 4px 10px;
  border: 1px solid var(--color-border-strong);
}

.threat[data-level='Extrême'] {
  border-color: var(--accent);
  background: var(--accent);
}

.nav {
  display: flex;
  gap: 0.5rem;
}

.nav-btn {
  padding: 10px 16px;
  border: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-light);
  font: inherit;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
  cursor: pointer;
  transition:
    border-color 0.3s,
    color 0.3s;
}

.nav-btn:hover,
.nav-btn:focus-visible {
  border-color: var(--color-white);
  color: var(--color-white);
}

@media (max-width: 800px) {
  .content {
    grid-template-columns: 1fr;
    align-items: start;
    overflow-y: auto;
  }

  .text {
    max-height: none;
    overflow: visible;
  }

  .timeline {
    display: none;
  }

  .side {
    width: 80vw;
    opacity: 0.6;
  }

  .side.right {
    display: none;
  }

  .nav-btn:not(.close) {
    padding: 10px 12px;
  }
}
</style>
