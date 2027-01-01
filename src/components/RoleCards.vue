<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SiteIcon from './SiteIcon.vue'

// The three roles from the title, each with an icon, one line and a project that shows it.
const roles = [
  {
    title: 'Full-Stack Developer',
    text: 'C# / .NET and TypeScript in VoltVibe, Vue 3 and Rust at the Defence Forces.',
    to: '/projects/voltvibe',
    link: 'See VoltVibe',
    icon: 'stack',
    hue: 'gold',
  },
  {
    title: 'AI Integrator',
    text: 'A nurse asks in English, French or Italian. The AI answers from the patient’s data and the help guides.',
    to: '/projects/achiral-nurse-assistant',
    link: 'See the nurse assistant',
    icon: 'chip',
    hue: 'green',
  },
  {
    title: 'QA Tester',
    text: 'I blocked a race condition in a team’s app, then wrote a Playwright test that checks it.',
    to: '/projects/defence-forces-internship',
    link: 'See the internship',
    icon: 'shield',
    hue: 'gold',
  },
] as const
</script>

<template>
  <ul class="roles">
    <li v-for="(role, i) in roles" :key="role.title" v-reveal="i" class="role lift" :class="`hue-${role.hue}`">
      <SiteIcon :name="role.icon" class="icon" draw />
      <h3>{{ role.title }}</h3>
      <p>{{ role.text }}</p>
      <RouterLink :to="role.to" class="role-link">{{ role.link }}</RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.roles {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 16px;
}

.role {
  position: relative;
  padding: 24px;
  border: 1px solid var(--border);
  border-top: 4px solid var(--hue);
  border-radius: var(--radius);
  background: var(--surface-raised);
  box-shadow: var(--shadow);
}

.role h3 {
  margin: 14px 0 6px;
}

.role p {
  margin: 0 0 14px;
  color: var(--muted);
}

.role-link {
  font-weight: 600;
  color: var(--hue-text);
}

.role-link::after {
  content: '';
  position: absolute;
  inset: 0;
}

.icon {
  width: 56px;
  height: 56px;
  padding: 8px;
  border-radius: 14px;
  background: var(--hue);
  fill: none;
  stroke: #fff;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* The icon draws itself again when the card is pointed at. */
.role:hover .icon :deep(*),
.role:focus-within .icon :deep(*) {
  stroke-dasharray: 1;
  animation: icon-draw 0.9s ease-out;
}

@keyframes icon-draw {
  from {
    stroke-dashoffset: 1;
  }
}

@media (min-width: 860px) {
  .roles {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
