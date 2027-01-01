<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { dataSaverEnabled } from '@/composables/dataSaver'
import { motionAllowed, useMotion } from '@/composables/useMotion'
import { photoWidths, withReferral, type HeaderPhoto } from '@/data/photos'

// Header photo under a dark shade, with a slow zoom. It is decoration (empty alt), the credit
// below it is real text. The parent needs the class "on-photo".
// below: the photo sits further down the page, or is hidden while a film plays, so it loads lazily.
const props = defineProps<{ photo: HeaderPhoto; below?: boolean }>()

// Build the local image path for one available width of the selected header photo.
const file = (width: number) => `/img/headers/${props.photo.name}-${width}.jpg`
// List each image and its width so the browser can pick a suitable size for the screen.
const srcset = computed(() => photoWidths.map((width) => `${file(width)} ${width}w`).join(', '))

// The video only starts in the browser, on wide screens, with animations on and no data saver.
// Everyone else (and the pre-rendered page) keeps the photo. A backdrop further down waits until
// it comes near the screen, so its video doesn't download for someone who never scrolls there.
const playVideo = ref(false)
const ready = ref(false)
const box = ref<HTMLElement | null>(null)
let near = !props.below
let observer: IntersectionObserver | undefined
let widthQuery: MediaQueryList | undefined
const { motionOn } = useMotion()
// Recheck the screen, data and motion settings; until video is ready the photo remains visible.
function decide() {
  const shouldPlay = near && !!props.photo.video && motionAllowed() && !dataSaverEnabled() && !!widthQuery?.matches
  if (shouldPlay !== playVideo.value) {
    ready.value = false
    playVideo.value = shouldPlay
  }
}
// After mounting, watch a below-the-fold backdrop or decide immediately for an initial header.
onMounted(() => {
  if (props.photo.video) {
    widthQuery = window.matchMedia('(min-width: 900px)')
    widthQuery.addEventListener('change', decide)
  }
  if (!near && box.value && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      // Once the backdrop approaches the viewport, stop watching and reconsider video playback.
      (entries) => {
        // Proceed only if at least one reported entry is near the visible area.
        if (!entries.some((entry) => entry.isIntersecting)) return
        near = true
        observer?.disconnect()
        decide()
      },
      { rootMargin: '400px' },
    )
    observer.observe(box.value)
  } else near = true
  decide()
})
// Stop watching the element and screen width when this backdrop leaves the page.
onBeforeUnmount(() => {
  observer?.disconnect()
  widthQuery?.removeEventListener('change', decide)
})
watch(motionOn, decide)

// A video that was taken off the page (animations off) can still finish loading. That one doesn't count.
function showVideo(event: Event) {
  if ((event.target as Element).isConnected) ready.value = true
}

// Names what shows: the photo stays until the video can play, or for good if it never loads.
const credit = computed(() =>
  ready.value && props.photo.video
    ? { kind: 'Video', author: props.photo.video.author, url: props.photo.video.url, site: 'Pexels', home: 'https://www.pexels.com/' }
    : { kind: 'Photo', author: props.photo.author, url: withReferral(props.photo.url), site: 'Unsplash', home: withReferral('https://unsplash.com/') },
)
</script>

<template>
  <div ref="box" class="backdrop" :class="{ 'has-video': ready }" aria-hidden="true">
    <img
      class="backdrop-photo"
      :src="file(1280)"
      :srcset="srcset"
      sizes="100vw"
      :width="photo.width"
      :height="photo.height"
      alt=""
      :loading="below ? 'lazy' : 'eager'"
      :fetchpriority="below ? 'auto' : 'high'"
      decoding="async"
    />
    <video
      v-if="playVideo && photo.video"
      class="backdrop-video"
      :class="{ ready }"
      :src="photo.video.file"
      autoplay
      muted
      loop
      playsinline
      @canplay="showVideo"
    ></video>
    <span class="backdrop-shade"></span>
  </div>
  <p class="photo-credit">
    {{ credit.kind }}:
    <a :href="credit.url">{{ credit.author }}</a>
    /
    <a :href="credit.home">{{ credit.site }}</a>
  </p>
</template>

<style scoped>
.backdrop {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.backdrop-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform-origin: 60% 40%;
  /* Ken Burns: a slow zoom in and back out. At rest (animations off) the photo simply stands. */
  animation: photo-zoom 28s ease-in-out infinite alternate;
}

/* Fades in over the photo once it can play, so there is never a black frame. */
.backdrop-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.8s ease-out;
}

.backdrop-video.ready {
  opacity: 1;
}

/* Darkest on the left, where the text is; lighter towards the right, where Ohm stands. */
.backdrop-shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to top, rgb(var(--shade-rgb) / 0.55), transparent 45%),
    linear-gradient(90deg, rgb(var(--shade-rgb) / 0.93) 0%, rgb(var(--shade-rgb) / 0.86) 50%, rgb(var(--shade-rgb) / 0.7) 100%);
}

/* With the video playing, the right side (behind Ohm) is lighter so the motion shows. */
.has-video .backdrop-shade {
  background:
    linear-gradient(to top, rgb(9 9 11 / 0.5), transparent 40%),
    linear-gradient(90deg, rgb(9 9 11 / 0.92) 0%, rgb(9 9 11 / 0.84) 50%, rgb(9 9 11 / 0.35) 100%);
}

/* Phones: the text runs the full width, so the shade is strong everywhere. */
@media (max-width: 899px) {
  .backdrop-shade {
    background: rgb(9 9 11 / 0.88);
  }
}

.photo-credit {
  position: absolute;
  right: 12px;
  bottom: clamp(26px, 4vw, 50px);
  z-index: 1;
  margin: 0;
  font-size: 0.72rem;
  color: var(--muted);
}

.photo-credit a {
  color: inherit;
}

.photo-credit a:hover {
  color: var(--ink);
}

@keyframes photo-zoom {
  to {
    transform: scale(1.1);
  }
}
</style>
