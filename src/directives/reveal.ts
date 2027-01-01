import type { Directive } from 'vue'
import { motionAllowed } from '@/composables/useMotion'

// v-reveal: fades and slides an element in the first time it scrolls into view.
// Elements that are already on screen at start are left alone. v-reveal="i" staggers a row.

const DURATION = 600 // same as the transition in motion.css
let observer: IntersectionObserver | undefined

// Once visible, stop watching this element and remove the temporary animation classes.
function show(el: HTMLElement) {
  observer?.unobserve(el)
  el.classList.remove('reveal-hidden')
  // Remove the reveal class afterwards so its delay doesn't affect hover effects.
  const delay = parseFloat(el.style.getPropertyValue('--reveal-delay')) || 0
  window.setTimeout(() => el.classList.remove('reveal'), DURATION + delay + 50)
}

// All reveal elements share one observer instead of starting one watcher per element.
function getObserver(): IntersectionObserver {
  observer ??= new IntersectionObserver(
    // Reveal only the elements that have entered the visible area.
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) show(entry.target as HTMLElement)
    },
    { rootMargin: '0px 0px -6% 0px' },
  )
  return observer
}

export const reveal: Directive<HTMLElement, number | undefined> = {
  // The server adds no animation attributes; the browser decides whether animation is appropriate.
  getSSRProps: () => ({}),

  // Watch elements below the screen only when motion is allowed and the browser supports observing them.
  mounted(el, binding) {
    if (!motionAllowed() || !('IntersectionObserver' in window)) return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    el.style.setProperty('--reveal-delay', `${Math.min(binding.value ?? 0, 5) * 80}ms`)
    el.classList.add('reveal', 'reveal-hidden')
    getObserver().observe(el)
  },

  // Stop watching an element when Vue removes it from the page.
  beforeUnmount(el) {
    observer?.unobserve(el)
  },
}

declare module 'vue' {
  interface GlobalDirectives {
    vReveal: typeof reveal
  }
}
