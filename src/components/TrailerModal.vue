<script setup lang="ts">
import { computed, nextTick, watch, onBeforeUnmount, ref } from 'vue'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { lockScroll } from '@/animations/smoothScroll'
import { setAmbient } from '@/utils/sound'
import { usePreferencesStore } from '@/stores/preferences'

const prefs = usePreferencesStore()

const props = defineProps<{ videoId: string; title: string }>()
const open = defineModel<boolean>('open', { default: false })
const dialog = ref<HTMLElement | null>(null)
const { focusFirst } = useFocusTrap(dialog, open)

const src = computed(() => `https://www.youtube-nocookie.com/embed/${props.videoId}?autoplay=1`)

function close() {
  open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

watch(open, (isOpen) => {
  lockScroll(isOpen)
  // On coupe l'ambiance de Gotham pendant la bande-annonce.
  if (prefs.sound) setAmbient(!isOpen)
  if (isOpen) {
    window.addEventListener('keydown', onKeydown)
    void nextTick(focusFirst)
  } else window.removeEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  if (open.value) lockScroll(false)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="open"
        ref="dialog"
        class="backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="`Bande-annonce : ${title}`"
        @click.self="close"
      >
        <button type="button" class="close" aria-label="Fermer" @click="close">✕</button>
        <div class="player">
          <iframe
            :src="src"
            :title="`Bande-annonce ${title}`"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowfullscreen
          />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.88);
}

.player {
  width: min(960px, 100%);
  aspect-ratio: 16 / 9;
}

.player iframe {
  width: 100%;
  height: 100%;
  border: 0;
}

.close {
  position: absolute;
  top: 20px;
  right: 20px;
  border: 0;
  background: transparent;
  color: var(--color-white);
  font-size: 30px;
  font-weight: bold;
  cursor: pointer;
}

.close:hover {
  color: var(--accent);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
