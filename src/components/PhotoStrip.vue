<script setup lang="ts">
import { creditUrl, stripPhotos } from '@/data/photos'

// Stock photos in one row across the page, with their credits.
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
  <p class="strip-credit container">
    Photos by
    <template v-for="(photo, i) in stripPhotos" :key="photo.file"
      ><template v-if="i">{{ i === stripPhotos.length - 1 ? ' and ' : ', ' }}</template
      ><a :href="creditUrl(photo)">{{ photo.author }}</a></template
    >, from Unsplash and Pexels.
  </p>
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

.strip-credit {
  margin-top: 10px;
  font-size: 0.75rem;
  color: var(--muted);
}

.strip-credit a {
  color: inherit;
}

@media (min-width: 900px) {
  .photo-strip {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}
</style>
