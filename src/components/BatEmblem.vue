<script setup lang="ts">
// Emblème chauve-souris dessiné pour le site (tracé SVG simple, réutilisable).
defineProps<{ stroke?: boolean }>()
</script>

<template>
  <svg viewBox="0 0 64 40" class="bat-emblem" :class="{ stroke }" aria-hidden="true">
    <path
      class="bat-path"
      d="M32 8c-2 0-3 4-4 6-3-1-4-4-4-8-5 4-14 6-22 4 6 4 8 11 7 18 4-3 9-3 12 1 3-3 8-3 11 0l2 7 2-7c3-3 8-3 11 0 3-4 8-4 12-1-1-7 1-14 7-18-8 2-17 0-22-4 0 4-1 7-4 8-1-2-2-6-4-6z"
    />
  </svg>
</template>

<style scoped>
.bat-emblem {
  display: block;
  overflow: visible;
}

.bat-path {
  fill: currentColor;
}

.stroke .bat-path {
  fill: transparent;
  stroke: currentColor;
  stroke-width: 0.6;
  stroke-linejoin: round;
}
</style>
