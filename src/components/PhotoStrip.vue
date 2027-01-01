<script setup lang="ts">
import { stripPhotos } from '@/data/photos'
</script>

<template>
  <div class="photo-strip">
    <img
      v-for="photo in stripPhotos"
      :key="photo.file"
      :src="photo.file"
      width="640"
      height="480"
      :alt="photo.alt"
      loading="lazy"
      decoding="async"
    />
  </div>
</template>

<style scoped>
.photo-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

@media (min-width: 900px) {
  .photo-strip {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>
