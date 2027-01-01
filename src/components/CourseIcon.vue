<script setup lang="ts">
import type { CourseIconName } from '@/domain/projects'
import SiteIcon from './SiteIcon.vue'

// A line icon for a course on the School page. It takes the text colour of where it sits.
defineProps<{ name: CourseIconName }>()
</script>

<template>
  <SiteIcon :name="name" class="course-icon" />
</template>

<style scoped>
.course-icon {
  fill: none;
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
