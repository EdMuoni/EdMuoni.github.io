<script setup lang="ts">

// A section's small label and heading. Both type themselves when the section scrolls into view.
defineProps<{ kicker?: string; title: string }>()
</script>

<template>
  <span v-if="kicker" class="kicker">{{ kicker }}</span>
  <h2>{{ title }}</h2>
</template>
