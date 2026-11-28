<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ContactCta from '@/components/ContactCta.vue'
import PageIntro from '@/components/PageIntro.vue'
import { mascot } from '@/data/mascot'
import { headerPhotos } from '@/data/photos'

// The facts from my electrician years (the same as on What I bring), as three badges.
const facts = [
  { icon: 'bolt', hue: 'yellow', top: '2015 – 2025', text: 'Electrician' },
  { icon: 'ship', hue: 'blue', top: 'Where', text: 'Shipbuilding, construction, manufacturing' },
  { icon: 'badge', hue: 'green', top: 'Qualified', text: 'Electrician, indoor installations, level 4' },
]

// My own photos from my electrician years, each framed in one colour. Kept out on purpose:
// building plans (the client's) and anything with other people's names.
const photos = [
  {
    file: 'distribution-board',
    hue: 'orange',
    width: 1280,
    height: 960,
    alt: 'A new distribution board: a residual-current device, a row of circuit breakers and terminal blocks.',
    caption: 'A distribution board before the cables go in.',
  },
  {
    file: 'board-wired',
    hue: 'blue',
    width: 900,
    height: 1200,
    alt: 'A short DIN rail on a workbench with a residual-current device, circuit breakers and two relays, all wired.',
    caption: 'Breakers, a residual-current device and two relays, wired on the bench.',
  },
  {
    file: 'relay-rig',
    hue: 'violet',
    width: 1280,
    height: 960,
    alt: 'Cables, two lamps and two relays connected with push-in connectors on a workbench.',
    caption: 'Lamps switched through relays, tested on the bench first.',
  },
  {
    file: 'junction-box',
    hue: 'green',
    width: 900,
    height: 1200,
    alt: 'An open junction box with several cables joined by push-in connectors.',
    caption: 'A junction box, before the lid goes on.',
  },
  {
    file: 'sockets-switches',
    hue: 'pink',
    width: 900,
    height: 1200,
    alt: 'Two sockets and two switches connected to one cable.',
    caption: 'Sockets and switches on one circuit.',
  },
  {
    file: 'five-pole-plug',
    hue: 'teal',
    width: 1280,
    height: 960,
    alt: 'A five-pole plug in a gloved hand, its pins marked N, earth, L1, L2 and L3.',
    caption: 'A five-pole plug: neutral, earth and three phases.',
  },
]
</script>

<template>
  <PageIntro
    kicker="Electrician"
    title="Electrical work"
    lead="Before I wrote code, I wired buildings and ships. A few pieces from the bench."
    :mascot="mascot.electrical"
    :photo="headerPhotos.electrical"
  />

  <section class="section">
    <div class="container">
      <ul class="facts">
        <li v-for="(fact, i) in facts" :key="fact.icon" v-reveal="i" :class="`hue-${fact.hue}`">
          <svg class="fact-icon" viewBox="0 0 48 48" aria-hidden="true">
            <path v-if="fact.icon === 'bolt'" d="M27 5 11 27h12l-3 16 17-23H25Z" />
            <template v-else-if="fact.icon === 'ship'">
              <path d="M6 30h36l-5 11H11Z" />
              <path d="M12 30V20h24v10M18 20v-8h12v8M24 12V6" />
            </template>
            <template v-else>
              <circle cx="24" cy="19" r="12" />
              <path d="M18 29l-3 14 9-5 9 5-3-14M19 19l3 3 7-7" />
            </template>
          </svg>
          <span class="fact-top">{{ fact.top }}</span>
          <span class="fact-text">{{ fact.text }}</span>
        </li>
      </ul>

      <div class="gallery">
        <figure v-for="(photo, i) in photos" :key="photo.file" v-reveal="i % 3" :class="`hue-${photo.hue}`">
          <a :href="`/img/electrical/${photo.file}.jpg`" class="offset-pic">
            <img
              :src="`/img/electrical/${photo.file}.jpg`"
              :width="photo.width"
              :height="photo.height"
              :alt="photo.alt"
              loading="lazy"
              decoding="async"
            />
          </a>
          <figcaption>{{ photo.caption }}</figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section class="section statement on-photo">
    <div class="container">
      <h2 class="kicker">From the bench to code</h2>
      <p v-reveal class="statement-text">
        VoltVibe prices exactly these parts: breakers, cable and enclosures. I have <mark>fitted them myself</mark>.
      </p>
      <RouterLink to="/projects/voltvibe" class="btn btn-primary">See VoltVibe <span aria-hidden="true">→</span></RouterLink>
    </div>
  </section>

  <ContactCta />
</template>

<style scoped>
/* Three facts as round coloured badges. */
.facts {
  list-style: none;
  padding: 0;
  margin: 0 0 48px;
  display: grid;
  gap: 24px;
  text-align: center;
}

.facts li {
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 4px;
}

.fact-icon {
  width: 76px;
  height: 76px;
  padding: 16px;
  margin-bottom: 8px;
  border: 3px solid var(--hue);
  border-radius: 50%;
  background: var(--hue-tint);
  fill: none;
  stroke: var(--hue-text);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.fact-top {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--hue-text);
}

.fact-text {
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 1.1rem;
  max-width: 24ch;
}

/* Photos keep their own shape, stacked in columns, each on a block of its colour. */
.gallery {
  columns: 1;
  column-gap: 28px;
}

figure {
  break-inside: avoid;
  margin: 0 0 30px;
}

img {
  width: 100%;
  border-radius: var(--radius);
}

figcaption {
  margin-top: 4px;
  font-size: 0.92rem;
  color: var(--muted);
}

.statement mark {
  white-space: nowrap;
}

.statement .btn {
  margin-top: 8px;
}

@media (min-width: 640px) {
  .facts {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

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
