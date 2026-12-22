<script setup lang="ts">
import { creditUrl, stripPhotos, type StockPhoto } from '@/data/photos'

// Photos above the footer on every page, each with a line in one colour. Decoration only, so
// screen readers skip the photos; the credit line under them is normal text.
const stock = stripPhotos.filter((photo): photo is typeof photo & StockPhoto => !!photo.author)
</script>

<template>
  <div class="photo-strip" aria-hidden="true">
    <img
      v-for="photo in stripPhotos"
      :key="photo.file"
      :src="photo.file"
      :class="`hue-${photo.hue}`"
      width="640"
      height="480"
      alt=""
      loading="lazy"
      decoding="async"
    />
  </div>
  <p class="strip-credit">
    The photos by
    <template v-for="(photo, i) in stock" :key="photo.file"
      ><template v-if="i">{{ i === stock.length - 1 ? ' and ' : ', ' }}</template
      ><a :href="creditUrl(photo)">{{ photo.author }}</a></template
    > are from Unsplash and Pexels. The rest are my own.
  </p>
</template>

<style scoped>
.photo-strip {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  background: var(--forest-950);
}

img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-bottom: 5px solid var(--hue);
}

/* Same colours as the footer below it, so it reads as the footer's first line. */
.strip-credit {
  margin: 0;
  padding: 10px 20px 0;
  font-size: 0.75rem;
  color: var(--muted);
  background: var(--surface);
}

.strip-credit a {
  color: inherit;
}

@media (min-width: 720px) {
  img {
    aspect-ratio: 4 / 3;
  }
}
</style>
