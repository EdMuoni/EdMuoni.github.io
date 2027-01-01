<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { findProject, hueOf, projectPath } from '@/application/projects'
import ProjectCover from './ProjectCover.vue'

// Keep the most relevant work first; each tile links to its full project story.
const picks = [
  { slug: 'voltvibe', label: 'VoltVibe', status: 'Solo project · not online yet' },
  { slug: 'defence-forces-internship', label: 'KOLT-chat', status: 'Internship · internal project' },
  { slug: 'bill-watcher', label: 'Bill Watcher', status: 'Solo project · no customer screens yet' },
  { slug: 'achiral-nurse-assistant', label: 'aChiral Nurse Assistant', status: 'Internship prototype · fictitious patients', pictureNote: 'Early plan' },
].map((pick) => {
  // Stop the build if a featured project is renamed or removed, rather than silently making a broken tile.
  const project = findProject(pick.slug)
  if (!project) throw new Error(`Featured project not found: ${pick.slug}`)
  return { ...pick, project }
})
</script>

<template>
  <section class="section">
    <div class="container">
      <div class="panel">
        <div class="intro">
          <h2>My work</h2>
          <RouterLink to="/software" class="btn">See my main projects</RouterLink>
        </div>
        <ul class="featured" aria-label="Featured projects">
          <li v-for="({ project, label, status, pictureNote }, i) in picks" :key="project.slug" v-reveal="i" :class="`hue-${hueOf(project)}`">
            <RouterLink :to="projectPath(project)" class="tile">
              <ProjectCover :project="project" />
              <span class="tile-text">
                <strong>{{ label }}</strong>
                <span>{{ status }}</span>
                <small v-if="pictureNote || (!project.screenshots.length && project.photo)">{{ pictureNote || 'Illustrative photo' }}</small>
              </span>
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
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}

/* Straight, with a thin gold edge; rises a little when pointed at. */
.tile {
  position: relative;
  display: block;
  height: 100%;
  overflow: hidden;
  border: 1px solid rgb(227 194 120 / 0.35);
  border-radius: 10px;
  color: #fff;
  text-decoration: none;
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

.tile :deep(.cover) {
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: 0;
}

.tile-text {
  display: grid;
  gap: 4px;
  padding: 12px 14px 14px;
}

.tile-text strong {
  font-size: 1rem;
}

.tile-text span,
.tile-text small {
  font-size: 0.85rem;
}

@media (min-width: 600px) {
  .featured {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 860px) {
  .panel {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: 40px;
    padding: 44px 40px 48px;
  }

  .featured {
    gap: 18px;
  }
}
</style>
