<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { findProject, hueOf, projectPath } from '@/application/projects'
import ThemedImage from './ThemedImage.vue'

// Four screenshots of my own work on a deep green panel. Each opens its project.
// Only projects whose first picture is a screen: a diagram's text is too small to read here.
// `label` is a short name when the title would not fit a tile.
const picks = [
  { slug: 'voltvibe' },
  { slug: 'panel-calculator-thesis', label: 'Thesis calculator' },
  { slug: 'bicycle-website' },
  { slug: 'space-invaders' },
]
  // Match each chosen slug to its full project so the tile can link to it.
  .map((pick) => ({ ...pick, project: findProject(pick.slug)! }))
  // The label on the picture names the link, so the picture itself stays silent.
  .map(({ project, label = project.title }) => ({
    project,
    shot: { ...project.screenshots[0]!, alt: '' },
    label,
  }))
</script>

<template>
  <section class="section">
    <div class="container">
      <div class="panel">
        <div class="intro">
          <h2>My work</h2>
          <ul class="featured" aria-label="Featured projects">
            <li><RouterLink to="/projects/voltvibe">VoltVibe</RouterLink></li>
            <li><RouterLink to="/projects/defence-forces-internship">KOLT-chat</RouterLink></li>
            <li><RouterLink to="/projects/bill-watcher">Bill Watcher</RouterLink></li>
            <li><RouterLink to="/projects/achiral-nurse-assistant">aChiral Nurse Assistant</RouterLink></li>
          </ul>
          <RouterLink to="/software" class="btn">See my main projects</RouterLink>
        </div>
        <ul class="collage">
          <li v-for="({ project, shot, label }, i) in picks" :key="project.slug" v-reveal="i" :class="`hue-${hueOf(project)}`">
            <RouterLink :to="projectPath(project)" class="tile">
              <ThemedImage :shot="shot" />
              <span class="label">{{ label }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Deep green in both themes, white text and a gold label on it. */
.panel {
  /* The bright gold, so the focus ring stands out on the deep green in both themes. */
  --accent: var(--gold-bright);
  display: grid;
  gap: 28px;
  padding: 28px 20px 32px;
  border-radius: 18px;
  background: var(--deep);
  color: #fff;
}

.intro {
  align-self: center;
}

.featured {
  display: grid;
  gap: 8px;
  margin: 0 0 24px;
  padding-left: 1.2em;
}

.featured a {
  color: inherit;
  font-weight: 600;
}

.collage {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

/* Straight, with a thin gold edge; rises a little when pointed at. */
.tile {
  position: relative;
  display: block;
  overflow: hidden;
  border: 1px solid rgb(227 194 120 / 0.35);
  border-radius: 10px;
  box-shadow: 0 10px 26px rgb(4 20 15 / 0.45);
  transition:
    transform 0.25s ease-out,
    border-color 0.25s ease-out;
}

.tile:hover,
.tile:focus-visible {
  transform: translateY(-4px);
  border-color: var(--gold-bright);
}

.tile :deep(img) {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  object-position: top;
  background: #fff;
}

.label {
  position: absolute;
  left: 8px;
  bottom: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
  max-width: calc(100% - 16px);
  padding: 3px 10px 3px 8px;
  border-radius: 999px;
  background: rgb(4 20 15 / 0.88);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 600;
  white-space: nowrap;
}

.label::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--hue-bright);
}

@media (min-width: 860px) {
  .panel {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: 40px;
    padding: 44px 40px 48px;
  }

  .collage {
    gap: 18px;
  }

  .label {
    font-size: 0.85rem;
  }
}
</style>
