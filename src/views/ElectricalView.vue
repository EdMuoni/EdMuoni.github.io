<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ContactCta from '@/components/ContactCta.vue'
import PageIntro from '@/components/PageIntro.vue'
import PhotoStrip from '@/components/PhotoStrip.vue'
import WiringFilm from '@/components/WiringFilm.vue'
import { headerPhotos } from '@/data/photos'

// My own photos. Left out on purpose: building plans, which belong to the client, and anything with other
// people's names.
const photos = [
  {
    file: 'board-wired',
    width: 900,
    height: 1200,
    alt: 'A short DIN rail on a workbench with a residual-current device, circuit breakers and two relays, all wired.',
    caption: 'Breakers, a residual-current device and two relays, wired on the bench.',
  },
  {
    file: 'distribution-board',
    width: 960,
    height: 720,
    alt: 'A new distribution board: a row of circuit breakers, a residual-current device and terminal blocks.',
    caption: 'A distribution board before the cables go in.',
  },
  {
    file: 'five-pole-plug',
    width: 960,
    height: 720,
    alt: 'A five-pole plug in a gloved hand, its pins marked N, earth, L1, L2 and L3.',
    caption: 'A five-pole plug: neutral, earth and three phases.',
  },
  {
    file: 'junction-box',
    width: 900,
    height: 1200,
    alt: 'An open junction box with several cables joined by lever connectors, and a pair of cutters next to it.',
    caption: 'A junction box, before the lid goes on.',
  },
  {
    file: 'relay-rig',
    width: 960,
    height: 720,
    alt: 'Cables, two lamps and two relays connected with lever connectors on a workbench.',
    caption: 'Lamps switched through relays, tested on the bench first.',
  },
  {
    file: 'sockets-switches',
    width: 900,
    height: 1200,
    alt: 'Two sockets and two switches on a workbench, wired to two cables.',
    caption: 'Sockets and switches, wired on the bench.',
  },
]
</script>

<template>
  <PageIntro
    title="Electrical work"
    lead="Before I wrote code I was an electrician. Mostly installation and testing, in shipbuilding, construction and manufacturing."
    :photo="headerPhotos.electrical"
  >
    <p>
      I learned the trade at Tallinna Ehituskool (indoor installations, level 4). VoltVibe, the web shop I am
      building now, puts prices on the same kind of parts.
    </p>
    <RouterLink to="/projects/voltvibe" class="btn btn-primary">See VoltVibe</RouterLink>
    <template #film><WiringFilm /></template>
  </PageIntro>

  <section class="section">
    <div class="container">
      <h2>Electrician CV</h2>
      <p>Download my electrician CV in Estonian or English.</p>
      <p class="btn-row">
        <a href="/Edgar_Muoni_Elektrik_ET.pdf" class="btn btn-primary" download lang="et">Elektriku CV (eesti keeles)</a>
        <a href="/Edgar_Muoni_Electrician_EN.pdf" class="btn" download>Electrician CV (English)</a>
      </p>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <h2>My own photos</h2>
      <div class="gallery">
        <figure v-for="(photo, i) in photos" :key="photo.file" v-reveal="i % 3">
          <img
            :src="`/img/electrical/${photo.file}.webp`"
            :width="photo.width"
            :height="photo.height"
            :alt="photo.alt"
            loading="lazy"
            decoding="async"
          />
          <figcaption>{{ photo.caption }}</figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <h2>Ships, buildings and factories</h2>
    </div>
    <PhotoStrip />
  </section>

  <ContactCta cv-label="Download my IT CV" />
</template>

<style scoped>
/* Photos keep their own shape, stacked in columns. */
.gallery {
  margin-top: 24px;
  column-gap: 24px;
}

figure {
  break-inside: avoid;
  margin: 0 0 26px;
}

figure img {
  width: 100%;
  border-radius: var(--radius);
}

figcaption {
  margin-top: 8px;
  font-size: 0.92rem;
  color: var(--muted);
}

@media (min-width: 640px) {
  .gallery {
    columns: 2;
  }
}

@media (min-width: 980px) {
  .gallery {
    columns: 3;
  }
}
</style>
