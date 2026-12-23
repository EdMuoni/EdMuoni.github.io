<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { HeaderPhoto } from '@/data/photos'
import CircuitBackground from './CircuitBackground.vue'
import HeaderBackdrop from './HeaderBackdrop.vue'
import WaveEdge from './WaveEdge.vue'

// Top of every page: heading and lead.
// Optional: a small label (a school project's course), a back link and a header photo.
defineProps<{
  kicker?: string
  title: string
  lead?: string
  back?: { to: string; label: string }
  photo?: HeaderPhoto
}>()
</script>

<template>
  <section class="page-intro" :class="{ 'on-photo': photo }">
    <HeaderBackdrop v-if="photo" :photo="photo" />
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
    </div>
    <WaveEdge />
  </section>
</template>

<style scoped>
.page-intro {
  position: relative;
  overflow: hidden;
  padding: 48px 0 40px;
  background: linear-gradient(to bottom, var(--tint), var(--bg));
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
</style>
