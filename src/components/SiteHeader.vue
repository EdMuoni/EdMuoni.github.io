<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import MotionToggle from './MotionToggle.vue'
import ThemeToggle from './ThemeToggle.vue'
import { profile } from '@/data/profile'

// Menu order.
const pages = [
  { to: '/', label: 'Home' },
  { to: '/software', label: 'Projects' },
  { to: '/what-i-bring', label: 'Experience & skills' },
  { to: '/school', label: 'School projects' },
  { to: '/electrical-work', label: 'Electrical' },
]

// The phone menu closes when the page changes.
const menu = ref<HTMLDetailsElement>()
const route = useRoute()
// Close the details element if it exists; this is also used when the route changes.
const closeMenu = () => {
  if (menu.value) menu.value.open = false
}
// Watch the route's path and close the menu whenever navigation changes it.
watch(() => route.path, closeMenu)

// Escape closes the phone menu and returns keyboard focus to its button.
const onEscape = (event: KeyboardEvent) => {
  if (event.key !== 'Escape' || !menu.value?.open) return
  closeMenu()
  menu.value.querySelector('summary')?.focus()
}

// Closing hides the link that was used, so the focus goes on to the page instead of getting lost.
const onLink = () => {
  if (!menu.value?.open) return
  closeMenu()
  document.getElementById('main')?.focus({ preventScroll: true })
}
</script>

<template>
  <div class="info-bar">
    <p class="container info">
      <span><span class="dot" aria-hidden="true"></span>Open to a developer job</span>
      <span class="info-wide">{{ profile.location }}</span>
      <span>Anywhere or remote</span>
      <a :href="`mailto:${profile.email}`" class="info-wide info-mail">{{ profile.email }}</a>
    </p>
  </div>
  <header class="site-header" @keydown="onEscape">
    <div class="container bar">
      <RouterLink to="/" class="brand">{{ profile.name }}</RouterLink>
      <div class="tools">
        <MotionToggle />
        <ThemeToggle />
      </div>
      <!-- Phones: opens the links below. <details> also works before the app starts and with JS off. -->
      <details ref="menu" class="menu">
        <summary aria-controls="main-navigation">Menu</summary>
      </details>
      <!-- RouterLink adds aria-current="page" to the link of the page you are on. -->
      <nav id="main-navigation" class="nav" aria-label="Pages" @click="onLink">
        <RouterLink v-for="page in pages" :key="page.to" :to="page.to" class="nav-link">
          {{ page.label }}
        </RouterLink>
        <a :href="route.name === 'not-found' ? '/#contact' : '#contact'" class="nav-link">Contact</a>
      </nav>
    </div>
  </header>
</template>

<style scoped>
/* A thin deep green line above the header, the same in both themes. It scrolls away; the header stays. */
.info-bar {
  /* The bright gold, so the focus ring stands out on the deep green in both themes. */
  --accent: var(--gold-bright);
  background: var(--deep);
  color: #efe7d2;
  font-size: 0.8rem;
}

.info {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2px 18px;
  margin: 0 auto;
  padding-top: 6px;
  padding-bottom: 6px;
}

.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 8px;
  border-radius: 50%;
  background: var(--green-bright);
}

/* Phones: one short line. The place is in the footer, the email in the contact block. */
.info-wide {
  display: none;
}

.info-mail {
  color: var(--gold-bright);
}

@media (min-width: 720px) {
  .info {
    justify-content: flex-start;
  }

  .info-wide {
    display: inline;
  }

  .info-mail {
    margin-left: auto;
  }
}

/* Sticky only on wide screens. On smaller ones it scrolls away and leaves the height to the page. */
.site-header {
  background: var(--bg);
  border-bottom: 1px solid var(--border);
}

@media (min-width: 1024px) {
  .site-header {
    position: sticky;
    top: 0;
    z-index: 10;
  }
}

/* Phone: everything on one row, the links under it when the menu is open. */
.bar {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: 6px 8px;
  padding-top: 10px;
  padding-bottom: 6px;
}

.brand {
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 1.2rem;
  line-height: 1.15;
  color: var(--ink);
  text-decoration: none;
}

/* Looks like the two buttons beside it. */
.menu summary {
  display: grid;
  place-items: center;
  height: 44px;
  padding: 0 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface-raised);
  color: var(--ink);
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
}

.menu summary::-webkit-details-marker {
  display: none;
}

.menu summary:hover,
.menu[open] summary {
  border-color: var(--ink);
}

.nav {
  grid-column: 1 / -1;
  display: grid;
}

@media (max-width: 719.98px) {
  .menu:not([open]) ~ .nav {
    display: none;
  }

  /* In line with the name above. */
  .nav .nav-link {
    padding-inline: 0;
  }
}

.tools {
  display: flex;
  gap: 8px;
}

/* Tablets: the links in one row under the name. */
@media (min-width: 720px) {
  .bar {
    grid-template-columns: 1fr auto;
    column-gap: 16px;
  }

  .menu {
    display: none;
  }

  .nav {
    display: flex;
    flex-wrap: wrap;
  }
}

.nav-link {
  flex: none;
  padding: 8px 10px;
  border-bottom: 3px solid transparent;
  color: var(--muted);
  font-weight: 500;
  font-size: 0.95rem;
  text-decoration: none;
  white-space: nowrap;
}

.nav-link:hover {
  color: var(--ink);
}

.nav-link[aria-current='page'] {
  color: var(--ink);
  border-bottom-color: var(--accent);
}

/* Wide screens: everything on one row, links before the buttons. */
@media (min-width: 1200px) {
  .bar {
    grid-template-columns: auto 1fr auto;
    padding-top: 12px;
    padding-bottom: 12px;
  }

  .nav {
    grid-column: 2;
    grid-row: 1;
    justify-content: flex-end;
  }

  .tools {
    grid-column: 3;
    grid-row: 1;
  }
}
</style>
