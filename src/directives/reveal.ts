import type { Directive } from 'vue'
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from '@/animations/gsap'

/**
 * v-reveal            fondu + montée quand l'élément entre dans l'écran
 * v-reveal:lines      lignes qui sortent d'un masque (titres)
 * v-reveal:blur       lettres qui sortent du flou
 * v-reveal="200"      délai en millisecondes
 * Modificateur .now   joue l'animation tout de suite (sans attendre le scroll)
 */
type Kind = 'fade' | 'lines' | 'blur'

const cleanups = new WeakMap<HTMLElement, () => void>()

export const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    if (prefersReducedMotion()) return
    const kind = (binding.arg ?? 'fade') as Kind
    const delay = (binding.value ?? 0) / 1000
    const scrollTrigger = binding.modifiers.now
      ? undefined
      : { trigger: el, start: 'top 88%', once: true }

    let split: SplitText | null = null
    let tween: gsap.core.Animation

    if (kind === 'lines') {
      split = SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true })
      tween = gsap.from(split.lines, {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.12,
        delay,
        scrollTrigger,
      })
    } else if (kind === 'blur') {
      split = SplitText.create(el, { type: 'words,chars' })
      tween = gsap.from(split.chars, {
        opacity: 0,
        filter: 'blur(12px)',
        duration: 1.6,
        stagger: { each: 0.04, from: 'random' },
        delay,
        scrollTrigger,
      })
    } else {
      tween = gsap.from(el, { autoAlpha: 0, y: 40, duration: 1.1, delay, scrollTrigger })
    }

    cleanups.set(el, () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      split?.revert()
    })
  },
  unmounted(el) {
    cleanups.get(el)?.()
    cleanups.delete(el)
  },
}

export function refreshScrollTriggers() {
  ScrollTrigger.refresh()
}
