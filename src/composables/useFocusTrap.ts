import { watch, onBeforeUnmount, type Ref } from 'vue'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, iframe, [tabindex]:not([tabindex="-1"])'

/**
 * Tant que `active` est vrai, la touche Tab reste dans `container`.
 * À la fermeture, le focus revient sur l'élément qui l'avait avant l'ouverture.
 */
export function useFocusTrap(container: Ref<HTMLElement | null>, active: Ref<boolean>) {
  let previous: HTMLElement | null = null

  function focusables(): HTMLElement[] {
    if (!container.value) return []
    return [...container.value.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => el.offsetParent !== null || el.tagName === 'IFRAME',
    )
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Tab') return
    const items = focusables()
    if (!items.length) return
    const first = items[0]!
    const last = items[items.length - 1]!
    const current = document.activeElement
    const outside = !container.value?.contains(current)
    if (event.shiftKey && (current === first || outside)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (current === last || outside)) {
      event.preventDefault()
      first.focus()
    }
  }

  watch(
    active,
    (isActive) => {
      if (isActive) {
        previous = document.activeElement as HTMLElement | null
        document.addEventListener('keydown', onKeydown)
      } else {
        document.removeEventListener('keydown', onKeydown)
        previous?.focus({ preventScroll: true })
        previous = null
      }
    },
    { flush: 'post' },
  )

  onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))

  return { focusFirst: () => focusables()[0]?.focus({ preventScroll: true }) }
}
