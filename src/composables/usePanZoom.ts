import { onBeforeUnmount, onMounted, reactive, type Ref } from 'vue'
import { gsap, prefersReducedMotion } from '@/animations/gsap'
import { centerOn, fitView, zoomAt, type Point, type Size, type View } from '@/utils/board'

/**
 * Déplacer et zoomer un « monde » dans un cadre : glisser (souris ou doigt), molette,
 * pincement à deux doigts, et méthodes pour les boutons et le clavier.
 * La vue (x, y, scale) est appliquée en transform CSS par le composant.
 */
export function usePanZoom(
  viewport: Ref<HTMLElement | null>,
  world: Size,
  /** Place réservée en haut de l'écran (titre), en pixels. */
  topInset = () => 48,
) {
  const view = reactive<View>({ x: 0, y: 0, scale: 1 })
  const limits = { min: 0.2, max: 2.4, fit: 1 }
  /** Vrai si le dernier geste a déplacé le tableau : le clic qui suit est alors ignoré. */
  let dragged = false

  const screen = (): Size => ({
    width: viewport.value?.clientWidth ?? 1,
    height: viewport.value?.clientHeight ?? 1,
  })

  function animateTo(target: View, duration = 0.9) {
    gsap.to(view, {
      ...target,
      duration: prefersReducedMotion() ? 0 : duration,
      ease: 'power3.out',
      overwrite: true,
    })
  }

  function fit(animate = true) {
    const target = fitView(world, screen(), 48, topInset())
    limits.fit = target.scale
    limits.min = target.scale * 0.8
    if (animate) animateTo(target)
    else Object.assign(view, target)
  }

  function zoomBy(factor: number, at?: Point) {
    const s = screen()
    const p = at ?? { x: s.width / 2, y: s.height / 2 }
    animateTo(zoomAt(view, factor, p.x, p.y, limits.min, limits.max), 0.6)
  }

  /** Centre un point du monde (ex. une carte), en zoomant au moins jusqu'à `scale`. */
  function focusOn(point: Point, scale = Math.max(view.scale, 0.9)) {
    animateTo(centerOn(point, screen(), Math.min(scale, limits.max)))
  }

  function panBy(dx: number, dy: number) {
    animateTo({ ...view, x: view.x + dx, y: view.y + dy }, 0.5)
  }

  /* ---------- Gestes ---------- */
  const pointers = new Map<number, Point>()
  let start = { x: 0, y: 0, viewX: 0, viewY: 0 }
  let pinch = { distance: 0, scale: 1 }
  let velocity = { x: 0, y: 0, t: 0 }

  function local(event: PointerEvent): Point {
    const rect = viewport.value!.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return
    gsap.killTweensOf(view)
    pointers.set(event.pointerId, local(event))
    dragged = false
    const p = local(event)
    start = { x: p.x, y: p.y, viewX: view.x, viewY: view.y }
    velocity = { x: 0, y: 0, t: performance.now() }
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()] as [Point, Point]
      pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), scale: view.scale }
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (!pointers.has(event.pointerId)) return
    const p = local(event)
    const previous = pointers.get(event.pointerId)!
    pointers.set(event.pointerId, p)

    if (pointers.size === 2) {
      // Pincement : zoom autour du milieu des deux doigts
      const [a, b] = [...pointers.values()] as [Point, Point]
      const distance = Math.hypot(a.x - b.x, a.y - b.y)
      const target = (pinch.scale * distance) / pinch.distance
      Object.assign(
        view,
        zoomAt(view, target / view.scale, (a.x + b.x) / 2, (a.y + b.y) / 2, limits.min, limits.max),
      )
      dragged = true
      return
    }

    const dx = p.x - start.x
    const dy = p.y - start.y
    if (!dragged && Math.hypot(dx, dy) < 6) return // simple clic
    if (!dragged) viewport.value?.setPointerCapture(event.pointerId)
    dragged = true
    view.x = start.viewX + dx
    view.y = start.viewY + dy
    const now = performance.now()
    const dt = Math.max(1, now - velocity.t)
    velocity = { x: ((p.x - previous.x) / dt) * 16, y: ((p.y - previous.y) / dt) * 16, t: now }
  }

  function onPointerUp(event: PointerEvent) {
    pointers.delete(event.pointerId)
    if (pointers.size === 1) {
      // On repasse d'un pincement à un glisser : on repart de la position actuelle
      const p = [...pointers.values()][0]!
      start = { x: p.x, y: p.y, viewX: view.x, viewY: view.y }
      return
    }
    // Inertie : le tableau continue sur sa lancée
    if (dragged && !prefersReducedMotion() && performance.now() - velocity.t < 80) {
      gsap.to(view, {
        x: view.x + velocity.x * 14,
        y: view.y + velocity.y * 14,
        duration: 1.1,
        ease: 'power3.out',
      })
    }
  }

  function onWheel(event: WheelEvent) {
    event.preventDefault()
    const rect = viewport.value!.getBoundingClientRect()
    // Pavé tactile : deux doigts = déplacer, pincer (ctrlKey) = zoomer
    if (
      !event.ctrlKey &&
      event.deltaMode === 0 &&
      Math.abs(event.deltaX) > Math.abs(event.deltaY)
    ) {
      gsap.killTweensOf(view)
      view.x -= event.deltaX
      view.y -= event.deltaY
      return
    }
    const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0018))
    const target = zoomAt(
      view,
      factor,
      event.clientX - rect.left,
      event.clientY - rect.top,
      limits.min,
      limits.max,
    )
    gsap.to(view, { ...target, duration: 0.35, ease: 'power2.out', overwrite: true })
  }

  /** Empêche le clic qui termine un glisser d'ouvrir une fiche. */
  function onClickCapture(event: MouseEvent) {
    if (!dragged) return
    event.stopPropagation()
    event.preventDefault()
    dragged = false
  }

  let resizeObserver: ResizeObserver | undefined
  onMounted(() => {
    const el = viewport.value
    if (!el) return
    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerUp)
    el.addEventListener('pointercancel', onPointerUp)
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('click', onClickCapture, true)
    fit(false)
    // Écran redimensionné (rotation du téléphone…) : on recadre tout le tableau.
    let first = true
    resizeObserver = new ResizeObserver(() => {
      if (first) return void (first = false)
      fit(false)
    })
    resizeObserver.observe(el)
  })

  onBeforeUnmount(() => {
    resizeObserver?.disconnect()
    gsap.killTweensOf(view)
  })

  return { view, limits, fit, zoomBy, focusOn, panBy }
}
