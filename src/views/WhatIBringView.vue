<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ContactCta from '@/components/ContactCta.vue'
import PageIntro from '@/components/PageIntro.vue'
import SectionHeading from '@/components/SectionHeading.vue'
import TimelineList from '@/components/TimelineList.vue'
import { education, experience, languages, outcomes, skillGroups, strengths } from '@/data/career'
import { mascot } from '@/data/mascot'
import { headerPhotos, sidePhoto, withReferral } from '@/data/photos'

// Three steps from electrician to developer, each a badge with its own icon and colour.
const path = [
  {
    period: '2015 – 2025',
    title: 'Electrician',
    text: 'Shipbuilding, construction and manufacturing.',
    icon: 'bolt',
    hue: 'gold',
  },
  {
    period: '2024 – 2026',
    title: 'Software development',
    text: 'Tallinna Tehnoloogiakolledž. My thesis grew into VoltVibe.',
    icon: 'cap',
    hue: 'green',
  },
  {
    period: '2026',
    title: 'Internships',
    text: 'An AI nurse assistant in Sicily, then a Defence Forces messaging app.',
    icon: 'globe',
    hue: 'gold',
  },
]

// Off the keyboard, each with an icon.
const hobbies = [
  { label: 'Disc golf', icon: 'disc' },
  { label: 'Swimming', icon: 'wave' },
  { label: 'Long walks', icon: 'path' },
  { label: 'Board games', icon: 'die' },
  { label: 'Books', icon: 'book' },
]
</script>

<template>
  <PageIntro
    kicker="What I bring"
    title="What your team gets"
    lead="What I can do for your team, where I learned it and the tools I have used."
    :mascot="mascot.whatIBring"
    :photo="headerPhotos.whatIBring"
  />

  <section class="section">
    <div class="container">
      <h2 class="sr-only">In short</h2>
      <ul class="outcomes">
        <li v-for="(item, i) in outcomes" :key="item.title" v-reveal="i" :class="i % 2 ? 'hue-gold' : 'hue-green'">
          <h3 class="outcome-title">{{ item.title }}</h3>
          <p class="outcome-text">{{ item.text }}</p>
        </li>
      </ul>
    </div>
  </section>

  <section class="section path-band">
    <div class="container">
      <SectionHeading kicker="My path" title="From electrician to developer" />
      <ol class="path">
        <li v-for="(step, i) in path" :key="step.period" v-reveal="i" :class="`hue-${step.hue}`">
          <svg class="badge" viewBox="0 0 48 48" aria-hidden="true">
            <path v-if="step.icon === 'bolt'" d="M27 5 11 27h12l-3 16 17-23H25Z" />
            <template v-else-if="step.icon === 'cap'">
              <path d="M4 18 24 9l20 9-20 9Z" />
              <path d="M12 22v9c0 3 5 6 12 6s12-3 12-6v-9M44 18v11" />
            </template>
            <template v-else>
              <circle cx="24" cy="24" r="18" />
              <path d="M6 24h36M24 6c-7 7-7 29 0 36M24 6c7 7 7 29 0 36" />
            </template>
          </svg>
          <span class="period">{{ step.period }}</span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.text }}</p>
        </li>
      </ol>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <SectionHeading kicker="Strengths" title="What I am good at" />
      <div class="strengths-wrap">
        <ol class="strengths">
          <li v-for="(item, i) in strengths" :key="item.title" v-reveal>
            <span class="num" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.text }}</p>
              <p class="evidence">{{ item.evidence }}</p>
            </div>
          </li>
        </ol>
        <figure v-reveal class="side-photo hue-green">
          <div class="side-frame">
            <img
              :src="sidePhoto.src"
              :srcset="`${sidePhoto.srcSmall} 640w, ${sidePhoto.src} 1280w`"
              sizes="(min-width: 960px) 420px, 100vw"
              :width="sidePhoto.width"
              :height="sidePhoto.height"
              alt=""
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption>
            Photo: <a :href="withReferral(sidePhoto.url)">{{ sidePhoto.author }}</a> /
            <a :href="withReferral('https://unsplash.com/')">Unsplash</a>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <SectionHeading kicker="Skills" title="What I have used in real projects" />
      <p class="muted intro">
        You can find all of these in my projects under
        <RouterLink to="/now-building">Now building</RouterLink> and
        <RouterLink to="/work">Finished work</RouterLink>.
      </p>
      <dl class="skills">
        <div v-for="group in skillGroups" :key="group.name" v-reveal class="skill-group">
          <dt>{{ group.name }}</dt>
          <dd>
            <ul class="chips">
              <li v-for="skill in group.skills" :key="skill">{{ skill }}</li>
            </ul>
          </dd>
        </div>
      </dl>
    </div>
  </section>

  <section class="section">
    <div class="container columns">
      <div>
        <SectionHeading kicker="Experience" title="Where I have worked" />
        <TimelineList :entries="experience" />
      </div>
      <div>
        <SectionHeading kicker="Education" title="What I have learned" />
        <TimelineList :entries="education" />
        <p><strong>Languages:</strong> {{ languages }}</p>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container outside">
      <SectionHeading kicker="Outside work" title="Off the keyboard" />
      <p v-reveal>I volunteer with older people through Seltsilised.</p>
      <ul class="hobbies" aria-label="Hobbies">
        <li v-for="(hobby, i) in hobbies" :key="hobby.label" v-reveal="i" :class="i % 2 ? 'hue-gold' : 'hue-green'">
          <svg class="hobby-icon" viewBox="0 0 48 48" aria-hidden="true">
            <template v-if="hobby.icon === 'disc'">
              <ellipse cx="24" cy="26" rx="18" ry="7" />
              <path d="M8 24c3-5 29-5 32 0M14 12c4-2 8-3 12-3" />
            </template>
            <path
              v-else-if="hobby.icon === 'wave'"
              d="M4 20c5 0 5-4 10-4s5 4 10 4 5-4 10-4 5 4 10 4M4 31c5 0 5-4 10-4s5 4 10 4 5-4 10-4 5 4 10 4"
            />
            <template v-else-if="hobby.icon === 'path'">
              <path d="M16 43c0-8 18-8 18-16S16 19 16 11" />
              <circle cx="16" cy="7" r="2" />
            </template>
            <template v-else-if="hobby.icon === 'die'">
              <rect x="9" y="9" width="30" height="30" rx="6" />
              <path d="M17 17h.01M31 17h.01M24 24h.01M17 31h.01M31 31h.01" class="pip" />
            </template>
            <template v-else>
              <path d="M6 12c6-2 12-2 18 2 6-4 12-4 18-2v26c-6-2-12-2-18 2-6-4-12-4-18-2Z" />
              <path d="M24 14v26" />
            </template>
          </svg>
          {{ hobby.label }}
        </li>
      </ul>
    </div>
  </section>

  <ContactCta />
</template>

<style scoped>
/* One column on phones, three in a row on wider screens. */
.outcomes {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 12px;
}

.outcomes li {
  padding: 20px;
  border-radius: var(--radius);
  border-top: 4px solid var(--hue);
  background: var(--hue-tint);
}

.outcome-title {
  font-size: 1.2rem;
  margin: 0 0 8px;
}

.outcome-text {
  margin: 0;
  font-size: 0.97rem;
  color: var(--muted);
}

@media (min-width: 800px) {
  .outcomes {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.strengths {
  list-style: none;
  padding: 0;
  margin: 24px 0 0;
  display: grid;
  gap: 28px;
}

.strengths li {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 16px;
  max-width: 820px;
}

/* The strengths next to a photo with a coloured block behind it; the photo goes under them on phones. */
.strengths-wrap {
  display: grid;
  gap: 40px;
  margin-top: 24px;
}

.strengths-wrap .strengths {
  margin: 0;
}

.side-photo {
  margin: 0 14px 0 0;
}

.side-frame {
  position: relative;
}

.side-frame::before {
  content: '';
  position: absolute;
  inset: 14px -14px -14px 14px;
  border-radius: var(--radius);
  background: var(--hue);
}

.side-frame img {
  position: relative;
  width: 100%;
  border-radius: var(--radius);
}

.side-photo figcaption {
  margin-top: 22px;
  font-size: 0.75rem;
  color: var(--muted);
}

.side-photo figcaption a {
  color: inherit;
}

@media (min-width: 960px) {
  .strengths-wrap {
    grid-template-columns: minmax(0, 1fr) 380px;
    align-items: start;
  }

  .side-photo {
    position: sticky;
    top: 96px;
  }
}

.num {
  font-family: var(--font-mono);
  font-weight: 500;
  color: var(--accent-text);
  padding-top: 4px;
}

.strengths h3 {
  margin-bottom: 6px;
}

.strengths p {
  margin: 0 0 8px;
}

.evidence {
  font-size: 0.95rem;
  color: var(--muted);
  padding-left: 12px;
  border-left: 3px solid var(--accent);
}

.intro {
  margin-bottom: 24px;
}

.skills {
  margin: 0;
  display: grid;
  gap: 18px;
}

.skill-group dt {
  font-weight: 600;
  margin-bottom: 6px;
}

.skill-group dd {
  margin: 0;
}

.columns {
  display: grid;
  gap: 40px;
}

@media (min-width: 720px) {
  .skill-group {
    display: grid;
    grid-template-columns: 200px 1fr;
    align-items: start;
  }
}

@media (min-width: 960px) {
  .columns {
    grid-template-columns: 1fr 1fr;
    gap: 56px;
  }
}

/* My path: a band of three round badges joined by a line. */
.path-band {
  background: var(--surface);
}

.path {
  position: relative;
  list-style: none;
  padding: 0;
  margin: 28px 0 0;
  display: grid;
  gap: 28px;
  text-align: center;
}

.path li {
  position: relative;
  display: grid;
  align-content: start;
  justify-items: center;
}

.badge,
.hobby-icon {
  border: 3px solid var(--hue);
  border-radius: 50%;
  background: var(--hue-tint);
  fill: none;
  stroke: var(--hue-text);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.badge {
  width: 84px;
  height: 84px;
  padding: 18px;
  margin-bottom: 12px;
}

.path h3 {
  margin: 4px 0 4px;
}

.path p {
  margin: 0;
  max-width: 30ch;
  color: var(--muted);
}

.period {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--hue-text);
}

@media (min-width: 860px) {
  .path {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  /* The line through the middle of the badges, behind them. */
  .path::before {
    content: '';
    position: absolute;
    top: 42px;
    left: 16%;
    right: 16%;
    border-top: 2px dashed var(--border);
  }
}

.outside p {
  max-width: var(--reading);
  margin: 0;
}

.hobbies {
  list-style: none;
  padding: 0;
  margin: 20px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 16px 20px;
}

.hobbies li {
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 6px;
  width: 88px;
  text-align: center;
  font-size: 0.9rem;
}

.hobby-icon {
  width: 60px;
  height: 60px;
  padding: 12px;
}

.hobby-icon .pip {
  stroke-width: 5;
}
</style>
