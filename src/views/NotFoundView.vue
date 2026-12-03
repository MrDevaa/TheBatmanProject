<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="page not-found">
    <div class="container">
      <p class="code" aria-hidden="true">404</p>
      <h1 v-reveal:lines class="page-title">Perdu dans Gotham</h1>
      <p v-reveal="200" class="page-intro">
        Cette page a disparu plus vite que Batman pendant une conversation avec Gordon.
      </p>
      <RouterLink to="/" class="btn">Retour à la Batcave</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  display: grid;
  place-items: center;
  text-align: center;
}

.code {
  color: var(--color-border);
  font-family: var(--font-display);
  font-size: 180px;
  line-height: 1;
}

.page-intro {
  margin-inline: auto;
}
</style>
