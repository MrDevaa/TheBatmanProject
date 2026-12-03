<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { usePreferencesStore } from '@/stores/preferences'

const prefs = usePreferencesStore()
const visible = ref(false)
const showDetails = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  // Apparition après 2 s, seulement si le choix n'a pas encore été fait.
  if (prefs.cookiesAccepted) return
  timer = setTimeout(() => (visible.value = true), 2000)
})

onBeforeUnmount(() => clearTimeout(timer))

function accept() {
  prefs.cookiesAccepted = true
  visible.value = false
}
</script>

<template>
  <Transition name="slide-up">
    <div v-if="visible" class="cookie" role="dialog" aria-labelledby="cookie-title">
      <button type="button" class="close" aria-label="Fermer" @click="visible = false">✕</button>
      <span class="eyebrow">Batcave</span>
      <h2 id="cookie-title">Alfred a préparé des cookies</h2>
      <p>Ce site mémorise quelques préférences pour que votre visite à Gotham se passe au mieux.</p>
      <p v-if="showDetails" class="details">
        Le site enregistre uniquement dans votre navigateur : ce choix, vos réglages (ambiance,
        curseur, son), vos films favoris, votre meilleur score au quiz et votre vote. Rien n'est
        envoyé à un serveur. La bande-annonce est fournie par YouTube (mode confidentialité
        renforcée), qui peut déposer ses propres cookies au lancement de la vidéo.
      </p>
      <div class="actions">
        <button type="button" class="btn" @click="accept">Merci Alfred</button>
        <button type="button" class="more" @click="showDetails = !showDetails">
          {{ showDetails ? 'Masquer' : 'En savoir plus' }}
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.cookie {
  position: fixed;
  left: clamp(1rem, 3vw, 2.5rem);
  bottom: clamp(1rem, 3vw, 2.5rem);
  z-index: 500;
  width: min(380px, calc(100% - 2rem));
  padding: 2rem;
  border: 1px solid var(--color-border);
  background: rgba(8, 8, 8, 0.92);
  backdrop-filter: blur(10px);
}

h2 {
  font-size: 14px;
  font-weight: 400;
}

p {
  margin: 0.75rem 0 1.5rem;
  color: var(--color-muted);
  font-size: 13px;
}

.details {
  margin-top: -0.75rem;
  font-size: 12px;
}

.close {
  position: absolute;
  top: 1rem;
  right: 1.25rem;
  border: 0;
  background: transparent;
  color: var(--color-muted);
  font-size: 14px;
  cursor: pointer;
}

.close:hover {
  color: var(--color-white);
}

.actions {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.more {
  border: 0;
  border-bottom: 1px solid var(--color-border-strong);
  background: transparent;
  color: var(--color-light);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: var(--tracking);
  text-transform: uppercase;
  cursor: pointer;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition:
    opacity 0.6s ease,
    transform 0.6s cubic-bezier(0.2, 1, 0.3, 1);
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(30px);
}

/* Sur téléphone : bandeau compact collé en bas, qui ne masque pas la page */
@media (max-width: 600px) {
  .cookie {
    right: 0.75rem;
    bottom: 0.75rem;
    left: 0.75rem;
    width: auto;
    padding: 1.25rem 1.25rem 1rem;
  }

  .eyebrow {
    display: none;
  }

  h2 {
    padding-right: 1.5rem;
    font-size: 12px;
  }

  p {
    margin: 0.4rem 0 1rem;
    font-size: 12px;
    line-height: 1.5;
  }

  .btn {
    padding: 12px 18px;
  }
}
</style>
