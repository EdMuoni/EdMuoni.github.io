<script setup lang="ts">
import type { Project } from '@/domain/projects'
import ThemedImage from './ThemedImage.vue'

// Top of a project card: the first screenshot, or a stock photo if there is none. Decoration only.
defineProps<{ project: Project }>()
</script>

<template>
  <div v-if="project.screenshots[0]" class="cover" aria-hidden="true">
    <ThemedImage :shot="project.screenshots[0]" />
  </div>
  <div v-else-if="project.photo" class="cover photo" aria-hidden="true">
    <img :src="project.photo.file" width="960" height="600" alt="" loading="lazy" decoding="async" />
  </div>
</template>

<style scoped>
.cover {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 6;
  border-radius: calc(var(--radius) - 3px);
  background: var(--forest-950);
  border: 1px solid #1f3d32;
}

.cover :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top left;
}

/* A photo is cropped around its middle, a screenshot from its top left corner. */
.cover.photo img {
  object-position: center;
}
</style>
