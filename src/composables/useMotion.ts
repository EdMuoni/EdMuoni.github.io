import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

const STORAGE_KEY = 'motion' // index.html uses the same key
const reduceQuery = '(prefers-reduced-motion: reduce)'

/** False during the build and when reduced motion is on. */
export function motionAllowed(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.motion !== 'reduced'
}

// Storage can be blocked; in that case there is no saved choice to override the system setting.
function storedChoice(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

// Keep the CSS setting and Vue's shared state in agreement when motion is changed.
function applyMotion(on: boolean) {
  document.documentElement.dataset.motion = on ? 'on' : 'reduced'
  motionOn.value = on
}

// Starts as true to match the pre-rendered HTML; the real value is read in onMounted.
const motionOn = ref(true)
let followingSystem = false
let chosenDuringVisit = false

// Share one motion preference across components, while listening to the system only once.
export function useMotion() {
  // When the component reaches the browser, sync with the setting applied before Vue started.
  onMounted(() => {
    motionOn.value = motionAllowed()

    // Follow the system setting if it changes, unless the visitor used the motion button.
    if (!followingSystem) {
      followingSystem = true
      // Apply the new system motion setting only if the visitor has not chosen one explicitly.
      window.matchMedia(reduceQuery).addEventListener('change', (event) => {
        if (!chosenDuringVisit && storedChoice() === null) applyMotion(!event.matches)
      })
    }
  })

  // Flip the current setting and try to remember it; the button still works if storage is blocked.
  function toggle() {
    chosenDuringVisit = true
    applyMotion(!motionOn.value)
    try {
      localStorage.setItem(STORAGE_KEY, motionOn.value ? 'on' : 'off')
    } catch {
      // storage can be blocked (private window)
    }
  }

  return { motionOn, toggle }
}

/** Pauses CSS animations inside `target` while it is far off screen. */
export function usePauseOffscreen(target: Ref<HTMLElement | null>) {
  let observer: IntersectionObserver | undefined

  // Start watching only after the element exists; unsupported browsers simply keep animating.
  onMounted(() => {
    const el = target.value
    if (!el || !('IntersectionObserver' in window)) return
    observer = new IntersectionObserver(
      // The CSS class pauses the animation until the element approaches the viewport again.
      ([entry]) => el.classList.toggle('offscreen', !entry?.isIntersecting),
      { rootMargin: '200px' },
    )
    observer.observe(el)
  })

  // Release the observer when its component leaves the page.
  onBeforeUnmount(() => observer?.disconnect())
}
