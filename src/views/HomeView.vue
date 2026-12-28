<script setup lang="ts">
import { RouterLink } from 'vue-router'
import CircuitBackground from '@/components/CircuitBackground.vue'
import ContactCta from '@/components/ContactCta.vue'
import OhmMascot from '@/components/OhmMascot.vue'
import RoleCards from '@/components/RoleCards.vue'
import WaveEdge from '@/components/WaveEdge.vue'
import WorkCollage from '@/components/WorkCollage.vue'
import HeaderBackdrop from '@/components/HeaderBackdrop.vue'
import { headerPhotos } from '@/data/photos'
import { contactLinks, cvFile, profile } from '@/data/profile'

const pitch =
  'I’m a developer and a qualified electrician. I’m building VoltVibe, a web shop that turns a ' +
  'building’s details into a priced list of breakers and cable.'
</script>

<template>
  <section class="hero on-photo">
    <HeaderBackdrop :photo="headerPhotos.home" />
    <span class="header-glow" aria-hidden="true"></span>
    <CircuitBackground seed="home" />
    <div class="container hero-grid">
      <div class="hero-text">
        <!-- Full-stack developer first and biggest, the other two under it. -->
        <p class="hero-roles">
          <template v-for="(r, i) in profile.roles" :key="r.name">
            <template v-if="i > 1"> · </template><span :class="[`hue-${r.hue}`, { main: !i }]">{{ r.name }}</span>
          </template>
        </p>
        <p class="place">{{ profile.location }}</p>
        <h1>{{ profile.name }}</h1>
        <p class="pitch">{{ pitch }}</p>
        <p class="hero-lines">
          It grew out of my diploma thesis. I work on the whole app, from the database to the buttons. I
          speak Estonian, English and Russian.
        </p>
        <p class="latest">
          <RouterLink to="/projects/defence-forces-internship">
            Latest job: full-stack intern at the Estonian Defence Forces,
            <span class="nowrap">June–September 2026</span>
          </RouterLink>
        </p>
        <div class="hero-actions">
          <div class="hero-buttons">
            <RouterLink to="/software" class="btn btn-primary btn-big">
              See my work
            </RouterLink>
            <a :href="cvFile" class="btn btn-big" download>Download my CV</a>
            <RouterLink to="/what-i-bring" class="hero-more">What I bring</RouterLink>
          </div>
          <p class="hero-links">
            <template v-for="(link, i) in contactLinks" :key="link.label">
              <a :href="link.href">{{ link.label }}</a
              ><span v-if="i < contactLinks.length - 1" aria-hidden="true"> · </span>
            </template>
          </p>
        </div>
      </div>
      <OhmMascot />
    </div>
    <WaveEdge />
  </section>

  <WorkCollage />

  <section class="section">
    <div class="container">
      <h2>What I do</h2>
      <RoleCards />
    </div>
  </section>

  <section class="section statement on-photo">
    <HeaderBackdrop :photo="headerPhotos.code" below />
    <div class="container">
      <h2 class="kicker">How I work</h2>
      <p v-reveal class="statement-text">
        At the Defence Forces I found a bug: the same action could run twice at the same time. I put in
        a guard that stops the second run, then wrote a Playwright test that checks it.
      </p>
      <p v-reveal class="statement-sub">
        Small changes, each one reviewed. I call it done when it runs in the real app and the tests
        are green.
      </p>
    </div>
  </section>

  <ContactCta />
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: 56px 0 48px;
}

/* Above the moving background. */
.hero-grid {
  position: relative;
  display: grid;
  gap: 32px;
}

@media (min-width: 900px) {
  .hero-grid {
    grid-template-columns: minmax(0, 1fr) 280px;
    align-items: center;
    gap: 48px;
  }
}

/* Small spaced capitals, like the labels on a watch maker's site. Each role in its colour. */
.hero-roles,
.place {
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}

.hero-roles [class^='hue-'] {
  color: var(--hue-bright);
  white-space: nowrap;
}

.hero-roles {
  margin: 0;
}

.hero-roles .main {
  display: block;
  margin-bottom: 4px;
  font-size: clamp(1.15rem, 5vw, 1.5rem);
  line-height: 1.3;
}

.place {
  margin: 4px 0 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
}

.hero h1 {
  font-size: clamp(2.6rem, 9vw, 4.6rem);
  margin-bottom: 16px;
}

.hero-lines {
  max-width: 46ch;
  color: var(--muted);
}

.pitch {
  font-size: clamp(1.15rem, 2.4vw, 1.4rem);
  max-width: 40ch;
  line-height: 1.5;
}

/* The newest real job, one click from the first screen. Weight 500 is preloaded, so the line
   wraps the same before and after the font arrives and nothing below it jumps. */
.latest {
  margin: 16px 0 0;
  max-width: 44ch;
  font-weight: 500;
}

.nowrap {
  white-space: nowrap;
}

.hero-actions {
  margin-top: 28px;
}

/* One bright button for the main next step, the CV beside it, the contact links as plain links under them. */
.btn-big {
  min-height: 52px;
  padding: 14px 30px;
  font-size: 1.1rem;
}

.hero-links {
  margin: 14px 0 0;
  font-weight: 600;
}

.hero-links a {
  display: inline-block;
  padding: 8px 0;
}

.hero-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 24px;
}

/* Weight 500: it's in the first screen, and only 400 and 500 are preloaded. */
.hero-more {
  padding: 10px 0;
  font-weight: 500;
}

@media (max-width: 560px) {
  .btn-big {
    width: 100%;
    justify-content: center;
  }
}

@media (min-width: 720px) {
  .hero {
    padding: 96px 0 72px;
  }
}
</style>
