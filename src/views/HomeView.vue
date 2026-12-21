<script setup lang="ts">
import { RouterLink } from 'vue-router'
import CircuitBackground from '@/components/CircuitBackground.vue'
import ContactCta from '@/components/ContactCta.vue'
import HeroRotator from '@/components/HeroRotator.vue'
import OhmMascot from '@/components/OhmMascot.vue'
import RoleCards from '@/components/RoleCards.vue'
import SectionHeading from '@/components/SectionHeading.vue'
import TerminalWindow from '@/components/TerminalWindow.vue'
import TypeText from '@/components/TypeText.vue'
import WaveEdge from '@/components/WaveEdge.vue'
import WorkCollage from '@/components/WorkCollage.vue'
import HeaderBackdrop from '@/components/HeaderBackdrop.vue'
import { mascot } from '@/data/mascot'
import { headerPhotos } from '@/data/photos'
import { contactLinks, profile } from '@/data/profile'

const pitch =
  'I used to wire ships and buildings. That taught me to find the fault before I swap any parts. ' +
  'Now the parts are code.'
</script>

<template>
  <section class="hero on-photo">
    <HeaderBackdrop :photo="headerPhotos.home" />
    <span class="header-glow" aria-hidden="true"></span>
    <CircuitBackground seed="home" />
    <div class="container hero-grid">
      <div class="hero-text">
        <!-- The three roles, each in its own colour. -->
        <p class="hero-roles">
          <template v-for="(r, i) in profile.roles" :key="r.name">
            <template v-if="i"> · </template><span :class="`hue-${r.hue}`">{{ r.name }}</span>
          </template>
        </p>
        <p class="place">{{ profile.location }}</p>
        <TypeText as="h1" :text="profile.name" :speed="55" :delay="300" />
        <TypeText as="p" class="pitch" :text="pitch" :speed="9" :delay="900" />
        <HeroRotator
          :lines="[
            'I build web apps from the database up to the buttons.',
            'I work in Estonian, English or Russian, your pick.',
          ]"
        />
        <p class="latest">
          <RouterLink to="/projects/defence-forces-internship">
            Latest job: full-stack intern at the Estonian Defence Forces,
            <span class="nowrap">June–September 2026 <span aria-hidden="true">→</span></span>
          </RouterLink>
        </p>
        <div class="hero-actions">
          <div class="hero-buttons">
            <RouterLink to="/work" class="btn btn-primary btn-big">
              See my work <span aria-hidden="true">→</span>
            </RouterLink>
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
      <OhmMascot :lines="mascot.home.lines" />
    </div>
    <WaveEdge />
  </section>

  <WorkCollage />

  <section class="section">
    <div class="container">
      <SectionHeading kicker="What I do" title="Where I can help your team" />
      <RoleCards />
    </div>
  </section>

  <section class="section statement on-photo">
    <HeaderBackdrop :photo="headerPhotos.howIWork" below />
    <div class="container">
      <h2 class="kicker">How I work</h2>
      <p v-reveal class="statement-text">
        Reset a tripping breaker without finding out why, and you’ll be back tomorrow. I’d rather
        <mark>fix it once</mark>. Then a test keeps it fixed.
      </p>
      <p v-reveal class="statement-sub">
        Small changes, each one reviewed. I call it done when it runs in the real app and the tests
        are green.
      </p>
      <TerminalWindow v-reveal="1" class="statement-term" />
    </div>
  </section>

  <ContactCta />
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: 56px 0 48px;
  background: linear-gradient(to bottom, var(--tint), var(--bg));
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

.place {
  margin: 4px 0 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
}

.hero h1 {
  font-size: clamp(2.6rem, 9vw, 4.6rem);
  margin-bottom: 16px;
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

/* How I work: the band itself is in base.css. The short marked phrase stays on one line here. */
.statement mark {
  white-space: nowrap;
}

.statement-term {
  max-width: 620px;
  margin: 0 auto;
  text-align: left;
}

/* One big button for the main next step, the contact links as plain links under it. */
.btn-big {
  min-height: 52px;
  padding: 14px 30px;
  font-size: 1.1rem;
  box-shadow: 0 10px 28px -12px var(--accent);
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
  gap: 4px 24px;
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
