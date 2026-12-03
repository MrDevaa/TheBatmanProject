<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { gsap, prefersReducedMotion } from '@/animations/gsap'
import { lockScroll } from '@/animations/smoothScroll'
import { usePreferencesStore } from '@/stores/preferences'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { searchAll } from '@/utils/search'

// Menu plein écran : le fond descend comme un rideau, puis les liens montent un par un.
const open = defineModel<boolean>('open', { default: false })
const root = useTemplateRef<HTMLElement>('root')
const prefs = usePreferencesStore()
// Au clavier, Tab reste dans le menu tant qu'il est ouvert (Échap ou « Fermer » pour sortir).
useFocusTrap(root, open)

const links = [
  { label: 'Accueil', to: '/', hint: 'Gotham City' },
  { label: 'Films', to: '/films', hint: '1989 — 2022' },
  { label: 'Réseau', to: '/reseau', hint: 'Qui est lié à qui' },
  { label: 'Ennemis', to: '/ennemis', hint: 'Les dossiers' },
  { label: 'Alliés', to: '/personnages', hint: 'La Bat-famille' },
  { label: 'Acteurs', to: '/acteurs', hint: 'Depuis 1943' },
  { label: 'Arsenal', to: '/arsenal', hint: 'Batmobiles & gadgets' },
  { label: 'Univers', to: '/univers', hint: 'Séries & jeux' },
  { label: 'Gotham', to: '/gotham', hint: 'La carte' },
  { label: 'Batcomputer', to: '/batcomputer', hint: 'Terminal' },
  { label: 'Quiz', to: '/quiz', hint: 'Les énigmes du Sphinx' },
]

// Recherche dans tout le site : remplace la liste des pages dès qu'on tape.
const query = ref('')
const results = computed(() => searchAll(query.value))
const searching = computed(() => query.value.trim().length >= 2)

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}

watch(open, async (isOpen) => {
  lockScroll(isOpen)
  if (!isOpen) query.value = ''
  prefs.play('whoosh')
  if (isOpen) window.addEventListener('keydown', onKeydown)
  else window.removeEventListener('keydown', onKeydown)

  await nextTick()
  const el = root.value
  if (!el) return
  const instant = prefersReducedMotion()
  gsap.killTweensOf(el.querySelectorAll('*'))

  if (isOpen) {
    gsap.set(el, { visibility: 'visible' })
    gsap
      .timeline()
      .fromTo(
        el,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: instant ? 0 : 0.9, ease: 'curtain' },
      )
      .fromTo(
        el.querySelectorAll('.item-inner'),
        { yPercent: 110 },
        { yPercent: 0, duration: instant ? 0 : 1, stagger: 0.05 },
        instant ? 0 : 0.35,
      )
      .fromTo(
        el.querySelector('.menu-footer'),
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.6 },
        '-=0.6',
      )
    el.querySelector<HTMLElement>('.search-input')?.focus({ preventScroll: true })
  } else {
    gsap
      .timeline({ onComplete: () => gsap.set(el, { visibility: 'hidden' }) })
      .to(el.querySelectorAll('.item-inner'), {
        yPercent: -110,
        duration: instant ? 0 : 0.5,
        stagger: 0.02,
        ease: 'power2.in',
      })
      .to(
        el,
        { clipPath: 'inset(100% 0 0% 0)', duration: instant ? 0 : 0.8, ease: 'curtain' },
        '-=0.25',
      )
  }
})
</script>

<template>
  <nav
    id="main-menu"
    ref="root"
    class="menu"
    :aria-hidden="!open"
    :inert="!open"
    aria-label="Navigation principale"
  >
    <button type="button" class="visually-hidden-focusable" @click="open = false">
      Fermer le menu
    </button>
    <div class="search">
      <label for="site-search" class="visually-hidden">Rechercher dans le site</label>
      <input
        id="site-search"
        v-model="query"
        type="search"
        class="search-input"
        placeholder="Rechercher un film, un ennemi, un lieu…"
        autocomplete="off"
      />
    </div>

    <div v-if="searching" class="results" aria-live="polite">
      <p class="results-count">
        <template v-if="results.length">
          {{ results.length }} résultat{{ results.length > 1 ? 's' : '' }}
        </template>
        <template v-else>Aucun résultat : même le Batcomputer sèche.</template>
      </p>
      <ul>
        <li v-for="r in results" :key="r.kind + r.title">
          <RouterLink :to="r.to" class="result" @click="open = false">
            <span class="result-kind">{{ r.kind }}</span>
            <span class="result-title">{{ r.title }}</span>
            <span class="result-sub">{{ r.subtitle }}</span>
          </RouterLink>
        </li>
      </ul>
    </div>

    <ol v-show="!searching" class="list">
      <li v-for="(link, i) in links" :key="link.to" class="item">
        <RouterLink :to="link.to" class="link" @click="open = false">
          <span class="item-inner">
            <span class="index">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="label">{{ link.label }}</span>
            <span class="hint">{{ link.hint }}</span>
          </span>
        </RouterLink>
      </li>
    </ol>

    <p class="menu-footer">Gotham a besoin de vous. Choisissez votre destination.</p>
  </nav>
</template>

<style scoped>
.visually-hidden-focusable:not(:focus) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

.visually-hidden-focusable:focus {
  position: absolute;
  top: calc(var(--header-height) + 0.5rem);
  left: clamp(1.5rem, 8vw, 8rem);
  padding: 8px 16px;
  border: 1px solid var(--color-white);
  background: transparent;
  color: var(--color-white);
  font-size: 10px;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
}

.search {
  margin-bottom: 2.5rem;
}

.search-input {
  width: 100%;
  max-width: 640px;
  padding: 0.75rem 0;
  border: 0;
  border-bottom: 1px solid var(--color-border-strong);
  background: transparent;
  color: var(--color-white);
  font: inherit;
  font-size: 14px;
  font-weight: 300;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  transition: border-color 0.4s;
}

.search-input::placeholder {
  color: var(--color-muted);
}

.search-input:focus {
  outline: none;
  border-color: var(--color-white);
}

.results-count {
  margin-bottom: 1rem;
  color: var(--color-muted);
  font-size: 10px;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
}

.result {
  display: grid;
  grid-template-columns: 90px 1fr auto;
  gap: 1.5rem;
  align-items: baseline;
  padding: 0.9rem 0;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-muted);
  text-decoration: none;
  transition: color 0.3s;
}

.result:hover,
.result:focus-visible {
  color: var(--color-white);
}

.result-kind {
  color: var(--accent);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.result-title {
  font-size: clamp(16px, 2vw, 22px);
  font-weight: 200;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.result-sub {
  font-size: 11px;
}

@media (max-width: 600px) {
  .result {
    grid-template-columns: 1fr;
    gap: 0.25rem;
  }
}

.menu {
  position: fixed;
  inset: 0;
  z-index: 150;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: calc(var(--header-height) + 1rem) clamp(1.5rem, 8vw, 8rem) 2rem;
  overflow-y: auto;
  background: var(--color-black);
  visibility: hidden;
  clip-path: inset(0 0 100% 0);
}

.list {
  columns: 2;
  column-gap: 6rem;
}

.item {
  break-inside: avoid;
  overflow: hidden;
  border-bottom: 1px solid var(--color-border);
}

.link {
  display: block;
  padding: 0.7rem 0;
  color: var(--color-muted);
  text-decoration: none;
  transition: color 0.4s;
}

.item-inner {
  display: flex;
  align-items: baseline;
  gap: 1.25rem;
}

.index {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.1em;
}

.label {
  font-size: clamp(22px, 3vw, 36px);
  font-weight: 200;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  transition: transform 0.5s cubic-bezier(0.7, 0, 0.2, 1);
}

.hint {
  margin-left: auto;
  font-size: 10px;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
  opacity: 0;
  transform: translateX(-10px);
  transition:
    opacity 0.4s,
    transform 0.4s;
}

.link:hover,
.link:focus-visible,
.link.router-link-exact-active {
  color: var(--color-white);
}

.link:hover .label,
.link:focus-visible .label {
  transform: translateX(12px);
}

.link:hover .hint,
.link:focus-visible .hint {
  opacity: 1;
  transform: none;
}

.link.router-link-exact-active .index {
  color: var(--accent);
}

.menu-footer {
  margin-top: 3rem;
  color: var(--color-muted);
  font-size: 11px;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
}

@media (max-width: 900px) {
  .list {
    columns: 1;
  }

  .hint {
    display: none;
  }
}
</style>
