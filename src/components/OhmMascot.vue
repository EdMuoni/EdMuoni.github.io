<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { AnimationItem } from 'lottie-web'
import { useMotion } from '@/composables/useMotion'
import { script } from '@/data/mascot'

// Ohm, the mascot: a gold Shiba who is always up to something. Every few seconds he goes on to his next
// line and the move that goes with it; a click goes on at once. He sits still while he is off screen or
// animations are off. The player and each move load when they are first needed.
// The bubble is sized for the longest line, so nothing jumps.
const TURN = 5500 // milliseconds a move lasts at least; it always finishes its loop

const index = ref(0)
const line = computed(() => script[index.value]!.line)
// What screen readers get: only the lines the visitor asked for with a click.
const spoken = ref(line.value)
const bubbleHidden = ref(false)

const stage = ref<HTMLElement | null>(null)
const playing = ref(false)
const onScreen = ref(false)
const { motionOn } = useMotion()
const active = computed(() => onScreen.value && motionOn.value)

// The move on show, and after it any that are still loading.
const moves: AnimationItem[] = []
let latest = 0 // number of the newest play()
let fallback: ReturnType<typeof setTimeout> | undefined

function destroyMoves() {
  clearTimeout(fallback)
  moves.splice(0).forEach((move) => move.destroy())
}

function stop() {
  destroyMoves()
  playing.value = false
  stage.value?.replaceChildren()
}

function next() {
  index.value = (index.value + 1) % script.length
}

// Goes on even if the player or a move never loads, but waits while the tab is hidden. Longer than any
// move that did load needs.
function setFallback() {
  clearTimeout(fallback)
  fallback = setTimeout(() => (document.hidden ? setFallback() : next()), 2 * TURN)
}

async function play() {
  const id = ++latest
  setFallback()
  const { default: lottie } = await import('lottie-web/build/player/lottie_light')
  // He may have gone on, or off screen, while the player was loading.
  if (!stage.value || !active.value || id !== latest) return
  // A box of its own: the player empties the whole box when a move is destroyed.
  const box = document.createElement('div')
  const move = lottie.loadAnimation({ container: box, path: `/img/ohm/${script[index.value]!.move}.json` })
  moves.push(move)
  let start = Infinity
  // The move before this one, or the still picture, stays until this one is ready to draw.
  move.addEventListener('DOMLoaded', () => {
    start = performance.now()
    setFallback()
    moves.splice(0, moves.indexOf(move)).forEach((old) => old.destroy())
    stage.value?.replaceChildren(...box.childNodes)
    playing.value = true
  })
  move.addEventListener('loopComplete', () => {
    if (id === latest && performance.now() - start >= TURN) next()
  })
}

function click() {
  if (bubbleHidden.value) bubbleHidden.value = false
  else next()
  // Emptied first, because screen readers skip a line that is the same as the last one they got.
  spoken.value = ''
  setTimeout(() => (spoken.value = line.value), 100)
}

// If the player can't load, Ohm just sits still and says his lines.
watch([active, index], () => (active.value ? play().catch(() => {}) : stop()))

let observer: IntersectionObserver | undefined
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => (onScreen.value = !!entry?.isIntersecting))
  observer.observe(stage.value!)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  destroyMoves() // his last picture stays while the page fades out
})
</script>

<template>
  <aside class="mascot" aria-label="Ohm, the site’s puppy">
    <div class="bubble" :class="{ 'bubble-hidden': bubbleHidden }">
      <!-- Every line sits invisibly in the same spot, so the bubble fits the longest one. CSS draws
           them from data-line, so they take space but aren't part of the page's text. -->
      <span v-for="(ghost, i) in script" :key="i" class="ghost" :data-line="ghost.line" aria-hidden="true"></span>
      <p class="said" aria-hidden="true">{{ line }}</p>
      <p class="sr-only" aria-live="polite">{{ spoken }}</p>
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
      @click="click"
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

/* The still picture and the moves share one square, so nothing shifts. */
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
