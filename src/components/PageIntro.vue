<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { HeaderPhoto } from '@/data/photos'
import CircuitBackground from './CircuitBackground.vue'
import HeaderBackdrop from './HeaderBackdrop.vue'
import WaveEdge from './WaveEdge.vue'

// Top of every page: heading and lead.
// Optional: a small label (a school project's course), a back link, a header photo, something beside the text
// (side) and a film, which takes the place of the photo and the moving background while animations are on.
defineProps<{
  kicker?: string
  title: string
  lead?: string
  back?: { to: string; label: string }
  photo?: HeaderPhoto
}>()
</script>

<template>
  <section class="page-intro" :class="{ 'on-photo': photo, 'has-film': $slots.film, 'has-side': $slots.side }">
    <HeaderBackdrop v-if="photo" :photo="photo" :below="!!$slots.film" />
    <!-- Moving background: a soft drifting light and circuit traces that draw themselves. -->
    <span class="header-glow" aria-hidden="true"></span>
    <CircuitBackground :seed="title" />
    <div class="container intro-grid">
      <div class="intro-text">
        <RouterLink v-if="back" :to="back.to" class="back">
          <span aria-hidden="true">←</span> {{ back.label }}
        </RouterLink>
        <span v-if="kicker" class="kicker">{{ kicker }}</span>
        <h1>{{ title }}</h1>
        <p v-if="lead" class="lead">{{ lead }}</p>
        <slot />
      </div>
      <slot name="side" />
      <slot name="film" />
    </div>
    <WaveEdge />
  </section>
</template>

<style scoped>
.page-intro {
  position: relative;
  overflow: hidden;
  padding: 48px 0 40px;
  background: var(--surface);
}

.page-intro h1 {
  max-width: 20ch;
}

/* Above the moving background. */
.intro-grid {
  position: relative;
  display: grid;
  gap: 28px;
}

.back {
  display: table;
  margin-bottom: 18px;
  font-weight: 500;
  font-size: 0.95rem;
  text-decoration: none;
}

.back:hover {
  text-decoration: underline;
}

@media (min-width: 720px) {
  .page-intro {
    padding: 72px 0 56px;
  }
}

/* Room for the photo's credit under what is beside the text. */
.has-side {
  padding-bottom: 72px;
}

/* Beside the text on wide screens, and never taller than the screen. */
@media (min-width: 900px) {
  .has-side .intro-grid {
    grid-template-columns: minmax(0, 1fr) clamp(300px, min(40vw, 80vh - 170px), 440px);
    align-items: center;
    gap: 56px;
  }

  /* On the left, away from the text under the picture. */
  .has-side :deep(.photo-credit) {
    right: auto;
    left: 12px;
  }
}

/* The same condition as in WiringFilm.vue. */
@media screen {
  :root.js[data-motion='on'] .has-film :is(.header-glow, :deep(.circuit), :deep(.backdrop), :deep(.photo-credit)) {
    display: none;
  }

  :root.js[data-motion='on'] .has-film {
    background: var(--bg);
  }
}

/* Text and film side by side. The film is never taller than the screen. */
@media screen and (min-width: 900px) {
  :root.js[data-motion='on'] .has-film {
    padding: 40px 0 48px;
  }

  :root.js[data-motion='on'] .has-film .intro-grid {
    grid-template-columns: minmax(0, 1fr) clamp(320px, min(78vw - 360px, 84vh - 180px), 500px);
    align-items: center;
    gap: 40px;
  }
}
</style>
