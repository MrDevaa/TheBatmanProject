import { ref, onMounted, onBeforeUnmount } from 'vue'

/** Position de scroll réactive (en px et en % de la page). */
export function useScroll() {
  const y = ref(0)
  const percent = ref(0)

  function update() {
    y.value = window.scrollY
    const max = document.documentElement.scrollHeight - window.innerHeight
    percent.value = max > 0 ? (window.scrollY / max) * 100 : 0
  }

  onMounted(() => {
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', update)
    window.removeEventListener('resize', update)
  })

  return { y, percent }
}
