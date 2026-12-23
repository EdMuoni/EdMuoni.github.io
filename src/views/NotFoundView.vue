<script setup lang="ts">
import { RouterLink } from 'vue-router'
import PageIntro from '@/components/PageIntro.vue'
</script>

<template>
  <PageIntro
    title="This page does not exist"
    lead="The link may be old or mistyped."
  >
    <RouterLink to="/" class="btn btn-primary">Go to the start page</RouterLink>
  </PageIntro>
</template>
