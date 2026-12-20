<script setup lang="ts">
import { RouterLink } from 'vue-router'

// The three roles from the title, each with an icon, one line and a project that shows it.
const roles = [
  {
    title: 'Full-Stack Developer',
    text: 'Vue 3 and TypeScript in the browser, C# / .NET and Rust on the server.',
    to: '/projects/voltvibe',
    link: 'See VoltVibe',
    icon: 'stack',
    hue: 'gold',
  },
  {
    title: 'AI Integrator',
    text: 'A nurse asks in English, French or Italian. The AI answers from the patient data and the care guide.',
    to: '/projects/achiral-nurse-assistant',
    link: 'See the nurse assistant',
    icon: 'chip',
    hue: 'green',
  },
  {
    title: 'QA Tester',
    text: 'I blocked a race condition in a team’s app. My Playwright test makes sure it stays blocked.',
    to: '/projects/defence-forces-internship',
    link: 'See the internship',
    icon: 'check',
    hue: 'gold',
  },
]
</script>

<template>
  <ul class="roles">
    <li v-for="(role, i) in roles" :key="role.title" v-reveal="i" class="role lift" :class="`hue-${role.hue}`">
      <svg class="icon" viewBox="0 0 48 48" aria-hidden="true">
        <template v-if="role.icon === 'stack'">
          <path pathLength="1" d="M24 6 42 15 24 24 6 15Z" />
          <path pathLength="1" d="M6 24l18 9 18-9" />
          <path pathLength="1" d="M6 33l18 9 18-9" />
        </template>
        <template v-else-if="role.icon === 'chip'">
          <rect pathLength="1" x="13" y="13" width="22" height="22" rx="4" />
          <path pathLength="1" d="M19 6v7M29 6v7M19 35v7M29 35v7M6 19h7M6 29h7M35 19h7M35 29h7" />
          <path pathLength="1" d="M26 18l-5 7h6l-5 7" />
        </template>
        <template v-else>
          <path pathLength="1" d="M24 5 40 11v12c0 10-7 17-16 20C15 40 8 33 8 23V11Z" />
          <path pathLength="1" d="M16 24l6 6 11-12" />
        </template>
      </svg>
      <h3>{{ role.title }}</h3>
      <p>{{ role.text }}</p>
      <RouterLink :to="role.to" class="role-link">{{ role.link }} <span aria-hidden="true">→</span></RouterLink>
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
  background: linear-gradient(to bottom, var(--hue-tint), var(--surface-raised) 60%);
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
  text-decoration: none;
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
.role:hover .icon *,
.role:focus-within .icon * {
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
