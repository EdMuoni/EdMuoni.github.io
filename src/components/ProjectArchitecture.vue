<script setup lang="ts">
import type { ProjectArchitecture } from '@/domain/projects'

defineProps<{ architecture: ProjectArchitecture }>()
</script>

<template>
  <section class="architecture" aria-labelledby="architecture-title">
    <h2 id="architecture-title">{{ architecture.title || 'How a request moves through the app' }}</h2>
    <p>{{ architecture.intro }}</p>
    <ol class="steps">
      <li v-for="step in architecture.steps" :key="step.title">
        <h3>{{ step.title }}</h3>
        <p>{{ step.description }}</p>
      </li>
    </ol>
    <ul class="notes">
      <li v-for="note in architecture.notes" :key="note">{{ note }}</li>
    </ul>
  </section>
</template>

<style scoped>
.architecture {
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid var(--border);
}

.architecture > p {
  max-width: var(--reading);
}

.steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 16px;
  margin: 24px 0;
  padding-left: 24px;
}

.steps li {
  padding: 16px;
  border: 1px solid var(--border);
  border-top: 3px solid var(--hue);
  border-radius: var(--radius);
  background: var(--surface-raised);
}

.steps li::marker {
  color: var(--hue-text);
  font-weight: 700;
}

.steps h3 {
  margin: 0 0 8px;
  font-size: 1rem;
}

.steps p {
  margin: 0;
}

.notes {
  max-width: var(--reading);
  padding-left: 24px;
}

.notes li + li {
  margin-top: 8px;
}
</style>
