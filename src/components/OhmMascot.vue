<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { AnimationItem } from 'lottie-web'
import { motionAllowed } from '@/composables/useMotion'
import { script, type Move } from '@/data/mascot'

// Ohm, the mascot: a gold Shiba who sits still until he is clicked. A click shows his next line and
// plays the move that goes with it once. The player and the moves load on the first click.
// The bubble is sized for the longest line, so nothing jumps.
const index = ref(0)
const line = computed(() => script[index.value]!.line)
const bubbleHidden = ref(false)

const stage = ref<HTMLElement | null>(null)
const playing = ref(false)
let animation: AnimationItem | undefined

function stop() {
  playing.value = false
  animation?.destroy()
  animation = undefined
}

async function play(move: Move) {
  const { default: lottie } = await import('lottie-web/build/player/lottie_light')
  // Another click may have come while the player was loading.
  if (!stage.value || script[index.value]!.move !== move) return
  stop()
  animation = lottie.loadAnimation({ container: stage.value, loop: false, path: `/img/ohm/${move}.json` })
  // The still picture stays until the move is ready to draw.
  animation.addEventListener('DOMLoaded', () => (playing.value = true))
  animation.addEventListener('complete', stop)
}

function next() {
  if (bubbleHidden.value) bubbleHidden.value = false
  else index.value = (index.value + 1) % script.length
  // If the player can't load, Ohm just sits still and says his line.
  if (motionAllowed()) play(script[index.value]!.move).catch(() => {})
}

onBeforeUnmount(stop)
</script>

<template>
  <aside class="mascot" aria-label="Ohm, the site’s puppy">
    <div class="bubble" :class="{ 'bubble-hidden': bubbleHidden }">
      <!-- Every line sits invisibly in the same spot, so the bubble fits the longest one. CSS draws
           them from data-line, so they take space but aren't part of the page's text. -->
      <span v-for="(ghost, i) in script" :key="i" class="ghost" :data-line="ghost.line" aria-hidden="true"></span>
      <p class="said" aria-hidden="true">{{ line }}</p>
      <!-- Screen readers get each new line once. -->
      <p class="sr-only" aria-live="polite">{{ line }}</p>
      <button
        type="button"
        class="bubble-hide needs-js"
        aria-label="Hide Ohm’s message"
        title="Hide"
        @click="bubbleHidden = true"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>

    <button
      type="button"
      class="ohm-button"
      :aria-label="bubbleHidden ? 'Show Ohm’s message' : 'Ohm: say something else'"
      @click="next"
    >
      <span class="ohm" :class="{ playing }" aria-hidden="true">
        <img src="/img/ohm/still.svg" width="512" height="512" alt="" />
        <span ref="stage"></span>
      </span>
    </button>
  </aside>
</template>

<style scoped>
/* Phones: Ohm on the left and the bubble on the right. Wide screens: bubble above Ohm. */
.mascot {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  align-items: center;
  gap: 4px 14px;
}

.bubble {
  order: 2;
  position: relative;
  display: grid;
  padding: 12px 34px 12px 14px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface-raised);
  box-shadow: var(--shadow);
  font-size: 0.95rem;
  line-height: 1.45;
}

.bubble-hidden {
  visibility: hidden;
}

/* The bubble's tail, pointing at Ohm. */
.bubble::before {
  content: '';
  position: absolute;
  left: -7px;
  top: 50%;
  width: 12px;
  height: 12px;
  margin-top: -6px;
  background: inherit;
  border-left: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  transform: rotate(45deg);
}

.ghost,
.said {
  grid-area: 1 / 1;
  margin: 0;
}

.ghost {
  visibility: hidden;
}

.ghost::before {
  content: attr(data-line);
}

/* Short lines sit in the middle of the bubble instead of at the top. */
.said {
  align-self: center;
}

.bubble-hide {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--muted);
  font-size: 1.2rem;
  line-height: 1;
  cursor: pointer;
}

.bubble-hide:hover {
  color: var(--ink);
  background: var(--tint);
}

.ohm-button {
  order: 1;
  display: block;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  border-radius: 12px;
}

/* The still picture and the playing move share one square, so nothing shifts. */
.ohm {
  display: grid;
  width: 120px;
  aspect-ratio: 1;
}

.ohm > * {
  grid-area: 1 / 1;
  min-width: 0;
  min-height: 0;
}

.ohm img {
  width: 100%;
  height: 100%;
}

.playing img {
  visibility: hidden;
}

@media (min-width: 900px) {
  .mascot {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
  }

  .bubble {
    order: 1;
    width: 100%;
  }

  .bubble::before {
    left: 50%;
    top: auto;
    bottom: -7px;
    margin: 0 0 0 -6px;
    border-left: 0;
    border-right: 1px solid var(--border);
    transform: rotate(45deg);
  }

  .ohm-button {
    order: 2;
  }

  .ohm {
    width: 210px;
  }
}
</style>
