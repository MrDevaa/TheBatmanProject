<script setup lang="ts">
import { RouterLink } from 'vue-router'
import BatEmblem from './BatEmblem.vue'

const year = new Date().getFullYear()
</script>

<template>
  <footer id="contact" class="footer">
    <div class="container">
      <BatEmblem v-reveal class="emblem" />
      <h2 v-reveal:lines class="title">Allumez le Bat-signal</h2>
      <p v-reveal="150" class="text">
        Une idée, une erreur repérée dans Gotham ? Ouvrez une issue sur le
        <a href="https://github.com/MrDevaa/TheBatmanProject/issues" target="_blank" rel="noopener"
          >dépôt GitHub du projet</a
        >.
      </p>

      <nav aria-label="Liens secondaires" class="links">
        <RouterLink to="/films">Films</RouterLink>
        <RouterLink to="/reseau">Réseau</RouterLink>
        <RouterLink to="/ennemis">Ennemis</RouterLink>
        <RouterLink to="/gotham">Gotham</RouterLink>
        <RouterLink to="/batcomputer">Batcomputer</RouterLink>
        <RouterLink to="/quiz">Quiz</RouterLink>
      </nav>

      <small class="legal">
        © {{ year }} TheBatmanProject — site de fan créé pour apprendre, sans lien avec DC Comics ni
        Warner Bros. Batman et les personnages associés appartiennent à DC Comics.
      </small>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  padding: 8rem 1.5rem 3rem;
  border-top: 1px solid var(--color-border);
  text-align: center;
}

.emblem {
  width: 56px;
  margin: 0 auto 2rem;
  color: var(--accent);
}

.title {
  font-size: clamp(24px, 4vw, 48px);
  font-weight: 200;
  letter-spacing: 0.22em;
}

.text {
  max-width: 520px;
  margin: 1.5rem auto 4rem;
  color: var(--color-muted);
  font-size: 14px;
}

.text a {
  color: var(--color-white);
}

.links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem 2.5rem;
  padding: 2rem 0;
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

.links a {
  color: var(--color-light);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: var(--tracking-wide);
  text-decoration: none;
  text-transform: uppercase;
  transition: color 0.3s;
}

.links a:hover {
  color: var(--accent);
}

.legal {
  display: block;
  max-width: 600px;
  margin: 2rem auto 0;
  color: var(--color-muted);
  font-size: 11px;
  letter-spacing: 0.05em;
}
</style>
