<script setup lang="ts">
import type { IconName } from './icon-names'

defineProps<{ name: IconName; draw?: boolean }>()
</script>

<template>
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <template v-if="name === 'stack' || name === 'layers'">
      <path :pathLength="draw ? 1 : undefined" d="M24 6 42 15 24 24 6 15Z" />
      <template v-if="name === 'stack'">
        <path :pathLength="draw ? 1 : undefined" d="M6 24l18 9 18-9" />
        <path :pathLength="draw ? 1 : undefined" d="M6 33l18 9 18-9" />
      </template>
      <path v-else d="M6 24l18 9 18-9M6 33l18 9 18-9" />
    </template>
    <template v-else-if="name === 'chip'">
      <rect :pathLength="draw ? 1 : undefined" x="13" y="13" width="22" height="22" rx="4" />
      <path :pathLength="draw ? 1 : undefined" d="M19 6v7M29 6v7M19 35v7M29 35v7M6 19h7M6 29h7M35 19h7M35 29h7" />
      <path :pathLength="draw ? 1 : undefined" d="M26 18l-5 7h6l-5 7" />
    </template>
    <template v-else-if="name === 'shield'">
      <path :pathLength="draw ? 1 : undefined" d="M24 5 40 11v12c0 10-7 17-16 20C15 40 8 33 8 23V11Z" />
      <path :pathLength="draw ? 1 : undefined" d="M16 24l6 6 11-12" />
    </template>
    <template v-else-if="name === 'lock'">
      <rect x="11" y="21" width="26" height="20" rx="4" />
      <path d="M17 21v-6a7 7 0 0 1 14 0v6M24 29v5" />
    </template>
    <template v-else-if="name === 'branch'">
      <circle cx="14" cy="10" r="4" />
      <circle cx="14" cy="38" r="4" />
      <circle cx="34" cy="14" r="4" />
      <path d="M14 14v20M34 18c0 9-10 9-18 17" />
    </template>
    <template v-else-if="name === 'page'">
      <path d="M12 5h17l9 9v29H12Z" />
      <path d="M29 5v9h9M18 24h14M18 31h14M18 38h8" />
    </template>
    <path v-else-if="name === 'bolt'" d="M27 5 11 27h12l-3 16 17-23H25Z" />
    <template v-else-if="name === 'browser'">
      <rect x="5" y="9" width="38" height="30" rx="4" />
      <path d="M5 17h38M17 25l-5 4 5 4M31 25l5 4-5 4" />
    </template>
    <template v-else-if="name === 'board'">
      <rect x="5" y="7" width="38" height="34" rx="4" />
      <path d="M18 7v34M31 7v34M9 14h5M22 14h5M35 14h4M9 21h5M22 21h5" />
    </template>
    <path v-else-if="name === 'code'" d="M17 14 7 24l10 10M31 14l10 10-10 10M27 9l-6 30" />
    <template v-else-if="name === 'phone'">
      <rect x="14" y="4" width="20" height="40" rx="4" />
      <path d="M21 38h6" />
    </template>
    <template v-else-if="name === 'database'">
      <ellipse cx="24" cy="11" rx="15" ry="5" />
      <path d="M9 11v26c0 3 7 5 15 5s15-2 15-5V11M9 24c0 3 7 5 15 5s15-2 15-5" />
    </template>
    <template v-else-if="name === 'gamepad'">
      <path d="M14 16h20a9 9 0 0 1 9 9v2a7 7 0 0 1-12 5l-2-2H19l-2 2a7 7 0 0 1-12-5v-2a9 9 0 0 1 9-9Z" />
      <path d="M14 21v7M10.5 24.5h7M31 23h.01M35 27h.01" />
    </template>
    <template v-else-if="name === 'cap'">
      <path d="M4 18 24 9l20 9-20 9Z" />
      <path d="M12 22v9c0 3 5 6 12 6s12-3 12-6v-9M44 18v11" />
    </template>
    <template v-else-if="name === 'globe'">
      <circle cx="24" cy="24" r="18" />
      <path d="M6 24h36M24 6c-7 7-7 29 0 36M24 6c7 7 7 29 0 36" />
    </template>
    <template v-else-if="name === 'disc'">
      <ellipse cx="24" cy="26" rx="18" ry="7" />
      <path d="M8 24c3-5 29-5 32 0M14 12c4-2 8-3 12-3" />
    </template>
    <path v-else-if="name === 'wave'" d="M4 20c5 0 5-4 10-4s5 4 10 4 5-4 10-4 5 4 10 4M4 31c5 0 5-4 10-4s5 4 10 4 5-4 10-4 5 4 10 4" />
    <template v-else-if="name === 'path'">
      <path d="M16 43c0-8 18-8 18-16S16 19 16 11" />
      <circle cx="16" cy="7" r="2" />
    </template>
    <template v-else-if="name === 'die'">
      <rect x="9" y="9" width="30" height="30" rx="6" />
      <path d="M17 17h.01M31 17h.01M24 24h.01M17 31h.01M31 31h.01" class="pip" />
    </template>
    <template v-else-if="name === 'book'">
      <path d="M6 12c6-2 12-2 18 2 6-4 12-4 18-2v26c-6-2-12-2-18 2-6-4-12-4-18-2Z" />
      <path d="M24 14v26" />
    </template>
  </svg>
</template>
