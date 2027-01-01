<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { dataSaverEnabled } from '@/composables/dataSaver'
import { motionAllowed, useMotion } from '@/composables/useMotion'

// A silent recording of the real VoltVibe. It plays once by itself when it is in view, unless animations are
// off or the visitor saves data. The browser's own buttons always work, also without JavaScript.
const video = ref<HTMLVideoElement | null>(null)
const { motionOn } = useMotion()
let observer: IntersectionObserver | undefined
let inView = false
let finished = false // it reached its end, or the visitor paused it: from then on the buttons decide
let pausing = false // the next pause is ours

// Start automatically only when the recording is visible and motion and data settings allow it.
function update() {
  const el = video.value
  if (!el) return
  if (inView && motionAllowed()) {
    // A browser may refuse to start it. The failure callback leaves the controls available for a click.
    if (!finished && !dataSaverEnabled()) el.play().catch(() => {})
  } else if (!el.paused) {
    pausing = true
    el.pause()
  }
}

// A visitor's pause is a choice: do not automatically restart the recording afterwards.
function onPause() {
  if (!pausing) finished = true
  pausing = false
}

// When the video exists, watch how much of it is visible before allowing automatic playback.
onMounted(() => {
  if (!video.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(
    // Update playback when the visible half of the video enters or leaves the screen.
    ([entry]) => {
      inView = !!entry?.isIntersecting && entry.intersectionRatio >= 0.5
      // With animations off, only leaving the screen stops a video the visitor started.
      if (!entry?.isIntersecting || motionAllowed()) update()
    },
    { threshold: [0, 0.5] },
  )
  observer.observe(video.value)
})
// Stop observing a video that has been removed from the page.
onBeforeUnmount(() => observer?.disconnect())
watch(motionOn, update)
</script>

<template>
  <figure>
    <video
      ref="video"
      src="/video/voltvibe.mp4"
      poster="/img/voltvibe-recording.webp"
      width="1120"
      height="1400"
      controls
      muted
      playsinline
      preload="none"
      aria-label="VoltVibe in use: a house with 5 rooms, 20 sockets, 12 lights and an electric cooker goes in, and a list of breakers and cable with prices comes out, 669,10 € in total. No sound."
      @pause="onPause"
    ></video>
    <figcaption><slot /></figcaption>
  </figure>
</template>

<style scoped>
/* No bigger than this, or a phone lying down never shows the half of it that starts it. */
figure {
  max-width: 440px;
  margin: 0;
}

video {
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid var(--accent);
  border-radius: 14px;
  background: #0f1513;
}

figcaption {
  margin-top: 8px;
  font-size: 0.9rem;
  color: var(--muted);
}
</style>
