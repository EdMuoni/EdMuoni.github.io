<script setup lang="ts">
import { contactLinks, cvFile } from '@/data/profile'

// The closing block on a page: one sentence and the ways to reach me.
withDefaults(defineProps<{ cvLabel?: string }>(), {
  cvLabel: 'Download my CV',
})
</script>

<template>
  <section id="contact" class="section contact-cta on-photo" tabindex="-1">
    <span class="ohm" aria-hidden="true">Ω</span>
    <div class="container">
      <h2>Let’s talk</h2>
      <p class="lead">
        I’m looking for a developer job in Estonia, elsewhere in the EU or anywhere in the world.
        Email is the quickest way to reach me.
      </p>
      <ul v-reveal class="contact-list">
        <li v-for="link in contactLinks" :key="link.label">
          <span class="label">{{ link.label }}</span>
          <a :href="link.href">{{ link.detail }}</a>
        </li>
      </ul>
      <p class="btn-row cv"><a :href="cvFile" class="btn" download>{{ cvLabel }}</a></p>
    </div>
  </section>
</template>

<style scoped>
/* A dark closing band in both themes, with a big faded Ω behind the text. */
.contact-cta {
  position: relative;
  overflow: hidden;
  border-top: 0;
  scroll-margin-top: 96px;
}

.ohm {
  position: absolute;
  right: 0.04em;
  bottom: -0.16em;
  font-family: var(--font-serif);
  font-size: clamp(14rem, 42vw, 28rem);
  line-height: 1;
  color: var(--gold-bright);
  opacity: 0.08;
  pointer-events: none;
  user-select: none;
}

.contact-cta .container {
  position: relative;
}

.contact-list {
  list-style: none;
  padding: 0;
  margin: 8px 0 0;
  display: grid;
  gap: 10px;
}

.contact-list li {
  display: grid;
  gap: 0 16px;
}

.label {
  font-size: 0.95rem;
  color: var(--muted);
}

.cv {
  margin: 24px 0 0;
}

.contact-list a {
  font-weight: 500;
  overflow-wrap: anywhere;
}

@media (min-width: 560px) {
  .contact-list li {
    grid-template-columns: 90px 1fr;
    align-items: baseline;
  }
}
</style>
