<script setup lang="ts">
import { computed } from 'vue'
import { portraits } from '@/data/portraits'
import BatEmblem from '../BatEmblem.vue'

const props = defineProps<{ slug: string; name: string; index?: number }>()

const photo = computed(() => portraits[props.slug])
const initials = computed(() =>
  props.name
    .replace(/^(Le |La |L'|Mr\. )/, '')
    .split(/[\s-]+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase(),
)
</script>

<template>
  <div class="portrait" :class="{ placeholder: !photo }">
    <img v-if="photo" :src="photo" alt="" loading="lazy" decoding="async" draggable="false" />
    <template v-else>
      <!-- Pas encore de photo : silhouette façon fiche de police -->
      <BatEmblem v-if="slug === 'batman'" class="bat" />
      <template v-else>
        <span class="initials">{{ initials }}</span>
        <svg class="silhouette" viewBox="0 0 100 130" aria-hidden="true">
          <path
            d="M50 22c12 0 20 9 20 22s-6 25-20 25-20-12-20-25 8-22 20-22zM12 130c0-27 15-44 38-44s38 17 38 44z"
          />
        </svg>
      </template>
      <span v-if="index !== undefined" class="file">N° {{ String(index).padStart(3, '0') }}</span>
    </template>
  </div>
</template>

<style scoped>
.portrait {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #111114;
}

img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.55) brightness(0.85) contrast(1.05);
  transition: filter 0.6s;
  user-select: none;
}

.placeholder {
  background:
    radial-gradient(ellipse at 50% 30%, rgba(255, 255, 255, 0.08), transparent 70%),
    linear-gradient(to bottom, #18181d, #0c0c0f);
}

.silhouette {
  position: absolute;
  inset: auto 0 0;
  width: 100%;
  fill: #050507;
  opacity: 0.9;
}

.initials {
  position: absolute;
  inset: 12% 0 auto;
  color: rgba(255, 255, 255, 0.07);
  font-family: var(--font-display);
  font-size: 3.4em;
  line-height: 1;
  text-align: center;
}

.bat {
  position: absolute;
  inset: 0;
  width: 70%;
  margin: auto;
  color: rgba(255, 255, 255, 0.85);
}

.file {
  position: absolute;
  top: 6%;
  left: 8%;
  color: rgba(255, 255, 255, 0.3);
  font-size: 0.55em;
  letter-spacing: 0.15em;
}
</style>
