<script setup lang="ts">
import { computed, ref } from 'vue'
import TypeText from './TypeText.vue'

// Ohm, the mascot: a happy SVG puppy animated with CSS. A click shows his next line.
// The bubble is sized for the longest line, so nothing moves when the text changes.
const props = defineProps<{
  /** What Ohm says, first line first. */
  lines: string[]
}>()

const index = ref(0)
const line = computed(() => props.lines[index.value] ?? '')
const bubbleHidden = ref(false)

// A CSS animation only restarts under a new name, so clicks switch between press-a and press-b.
const presses = ref(0)
const pressClass = computed(() => (presses.value === 0 ? '' : presses.value % 2 ? 'press-a' : 'press-b'))

function next() {
  if (bubbleHidden.value) bubbleHidden.value = false
  else index.value = (index.value + 1) % props.lines.length
  presses.value++
}
</script>

<template>
  <aside class="mascot" aria-label="Ohm, the site’s puppy">
    <div class="bubble" :class="{ 'bubble-hidden': bubbleHidden }">
      <!-- Every line sits invisibly in the same spot, so the bubble fits the longest one. -->
      <span v-for="ghost in lines" :key="ghost" class="ghost" aria-hidden="true">{{ ghost }}</span>
      <TypeText as="p" class="said" :text="line" :speed="16" :delay="1100" />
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
      class="pup-button"
      :class="pressClass"
      :aria-label="bubbleHidden ? 'Show Ohm’s message' : 'Ohm: say something else'"
      @click="next"
    >
      <svg class="pup" viewBox="0 0 140 172" aria-hidden="true">
        <!-- Shadow on the floor; shrinks as Ohm hops. -->
        <ellipse class="pup-shadow" cx="70" cy="165" rx="34" ry="5" />

        <g class="pup-bounce">
          <!-- The tail, behind the body. It turns at its base. -->
          <g class="pup-tail">
            <path class="pup-tail-line" d="M100 136 C 120 134, 128 116, 120 102" />
            <path class="pup-tail-fur" d="M100 136 C 120 134, 128 116, 120 102" />
          </g>

          <!-- Back legs, body, belly and front paws. -->
          <ellipse class="pup-fur" cx="44" cy="152" rx="14" ry="9" />
          <ellipse class="pup-fur" cx="96" cy="152" rx="14" ry="9" />
          <ellipse class="pup-fur" cx="70" cy="128" rx="33" ry="30" />
          <ellipse class="pup-light" cx="70" cy="134" rx="17" ry="19" />
          <ellipse class="pup-fur pup-paw" cx="58" cy="157" rx="10" ry="7" />
          <ellipse class="pup-fur pup-paw" cx="82" cy="157" rx="10" ry="7" />
          <path class="pup-thin" d="M55 154v5M61 154v5M79 154v5M85 154v5" />

          <!-- Green collar with a gold tag. -->
          <rect class="pup-collar" x="46" y="97" width="48" height="9" rx="4.5" />
          <circle class="pup-tag" cx="70" cy="110" r="7.5" />
          <text class="pup-tag-text" x="70" y="113.6" text-anchor="middle">Ω</text>

          <!-- The head tilts now and then, turning at the neck. -->
          <g class="pup-head">
            <circle class="pup-fur" cx="70" cy="60" r="37" />
            <path class="pup-thin" d="M64 25 q4 -8 8 -2 q3 -6 6 1" />
            <ellipse class="pup-light" cx="70" cy="76" rx="21" ry="15" />
            <circle class="pup-cheek" cx="43" cy="74" r="6" />
            <circle class="pup-cheek" cx="97" cy="74" r="6" />

            <g class="pup-eyes">
              <ellipse class="pup-dark" cx="55" cy="58" rx="5.5" ry="7" />
              <ellipse class="pup-dark" cx="85" cy="58" rx="5.5" ry="7" />
              <circle class="pup-shine" cx="57" cy="55" r="2" />
              <circle class="pup-shine" cx="87" cy="55" r="2" />
            </g>

            <path class="pup-dark" d="M63 68 q7 -5 14 0 q-1 6 -7 8 q-6 -2 -7 -8Z" />
            <path class="pup-tongue" d="M65 82 h10 v4 a5 5 0 0 1 -10 0Z" />
            <path class="pup-mouth" d="M70 75v4M60 79q5 5 10 0q5 5 10 0" />

            <!-- Floppy ears, hanging from the top of the head. -->
            <path class="pup-ear pup-ear-left" d="M40 34 C 24 36, 18 62, 26 76 C 32 84, 42 76, 46 60 C 48 48, 46 38, 40 34Z" />
            <path class="pup-ear pup-ear-right" d="M100 34 C 116 36, 122 62, 114 76 C 108 84, 98 76, 94 60 C 92 48, 94 38, 100 34Z" />
          </g>

          <!-- A heart that floats up when the page opens and when Ohm is pressed. -->
          <g transform="translate(102 2)">
            <path class="pup-heart" d="M8 14 C 0 9, 0 2, 4 1 C 6 0.5, 7.5 2, 8 3.5 C 8.5 2, 10 0.5, 12 1 C 16 2, 16 9, 8 14Z" />
          </g>
        </g>
      </svg>
    </button>
  </aside>
</template>

<style scoped>
/* Phones: Ohm on the left and the bubble on the right. Wide screens: bubble above Ohm. */
.mascot {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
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

.pup-button {
  order: 1;
  display: block;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  border-radius: 12px;
}

.pup {
  display: block;
  width: 92px;
  height: auto;
  overflow: visible;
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

  .pup-button {
    order: 2;
  }

  .pup {
    width: 128px;
  }
}

/* ---------------------------------------------------------------- Drawing
   A golden puppy. His colours are his own, the same in both themes. */

.pup {
  --fur: #eeb35f;
  --fur-light: #fde7c4;
  --fur-dark: #b9732e;
  --line: #4a2c17;
  --eye: #2a1810;
}

.pup-fur,
.pup-ear {
  stroke: var(--line);
  stroke-width: 3;
  stroke-linejoin: round;
}

.pup-fur {
  fill: var(--fur);
}

.pup-ear {
  fill: var(--fur-dark);
}

.pup-light,
.pup-paw {
  fill: var(--fur-light);
}

.pup-dark {
  fill: var(--eye);
}

.pup-shine {
  fill: #fff;
}

.pup-cheek {
  fill: #f59aa8;
  opacity: 0.55;
}

.pup-thin,
.pup-mouth {
  fill: none;
  stroke: var(--line);
  stroke-width: 2.5;
  stroke-linecap: round;
}

.pup-tongue {
  fill: #f0727f;
  stroke: var(--line);
  stroke-width: 2;
}

.pup-tail-line,
.pup-tail-fur {
  fill: none;
  stroke-linecap: round;
}

.pup-tail-line {
  stroke: var(--line);
  stroke-width: 14;
}

.pup-tail-fur {
  stroke: var(--fur);
  stroke-width: 8;
}

.pup-collar {
  fill: #0b6b45;
  stroke: var(--line);
  stroke-width: 2.5;
}

.pup-tag {
  fill: #e3c278;
  stroke: var(--line);
  stroke-width: 2;
}

.pup-tag-text {
  fill: var(--line);
  font-family: var(--font-serif);
  font-size: 10px;
  font-weight: 700;
}

.pup-shadow {
  fill: var(--ink);
  opacity: 0.12;
}

/* Hidden until it floats up. */
.pup-heart {
  fill: #f0727f;
  opacity: 0;
}

/* ---------------------------------------------------------------- Motion
   Each part's normal style above is its resting look; these only play the way there and back,
   so with animations off (motion.css) Ohm simply sits still and the heart stays hidden. */

/* SVG parts turn around their own centre unless told otherwise. */
.pup * {
  transform-box: fill-box;
  transform-origin: center;
}

/* A happy hop: squash, jump, land, squash. The shadow shrinks while he is up. */
.pup-bounce {
  transform-origin: 50% 100%;
  animation: pup-bounce 2.4s ease-in-out infinite;
}

.pup-shadow {
  animation: pup-shadow 2.4s ease-in-out infinite;
}

/* The tail wags from its base, faster when Ohm is pointed at. */
.pup-tail {
  transform-origin: 0% 100%;
  animation: pup-wag 0.42s ease-in-out infinite alternate;
}

.pup-button:hover .pup-tail,
.pup-button:focus-visible .pup-tail {
  animation-duration: 0.2s;
}

.pup-ear-left {
  transform-origin: 70% 5%;
  animation: pup-ear-left 2.4s ease-in-out infinite;
}

.pup-ear-right {
  transform-origin: 30% 5%;
  animation: pup-ear-right 2.4s ease-in-out infinite;
}

.pup-head {
  transform-origin: 50% 95%;
  animation: pup-tilt 6s ease-in-out infinite;
}

.pup-eyes {
  animation: pup-blink 4.5s infinite;
}

.pup-tongue {
  transform-origin: 50% 0%;
  animation: pup-pant 0.6s ease-in-out infinite alternate;
}

.pup-heart {
  animation: pup-heart 1.2s ease-out 0.6s 1;
}

.press-a .pup {
  animation: pup-jump-a 0.5s ease-out 1;
}

.press-b .pup {
  animation: pup-jump-b 0.5s ease-out 1;
}

.press-a .pup-heart {
  animation: pup-heart-a 1.2s ease-out 1;
}

.press-b .pup-heart {
  animation: pup-heart-b 1.2s ease-out 1;
}

@keyframes pup-bounce {
  0%,
  74%,
  100% {
    transform: translateY(0) scale(1, 1);
  }
  12% {
    transform: translateY(0) scale(1.04, 0.96);
  }
  40% {
    transform: translateY(-8px) scale(0.98, 1.03);
  }
  62% {
    transform: translateY(0) scale(1.03, 0.97);
  }
}

@keyframes pup-shadow {
  40% {
    transform: scaleX(0.8);
    opacity: 0.07;
  }
}

@keyframes pup-wag {
  from {
    transform: rotate(-16deg);
  }
  to {
    transform: rotate(20deg);
  }
}

@keyframes pup-ear-left {
  40% {
    transform: rotate(-7deg);
  }
  62% {
    transform: rotate(8deg);
  }
}

@keyframes pup-ear-right {
  40% {
    transform: rotate(7deg);
  }
  62% {
    transform: rotate(-8deg);
  }
}

@keyframes pup-tilt {
  0%,
  55%,
  100% {
    transform: rotate(0deg);
  }
  65%,
  82% {
    transform: rotate(-8deg);
  }
}

@keyframes pup-blink {
  0%,
  92%,
  100% {
    transform: scaleY(1);
  }
  95% {
    transform: scaleY(0.12);
  }
}

@keyframes pup-pant {
  to {
    transform: scaleY(1.2);
  }
}

@keyframes pup-heart {
  0% {
    opacity: 0;
    transform: translateY(6px) scale(0.4);
  }
  25% {
    opacity: 1;
    transform: translateY(0) scale(1.15);
  }
  100% {
    opacity: 0;
    transform: translateY(-22px) scale(1);
  }
}

/* Copies of the heart and the jump under other names, so each press starts them over. */
@keyframes pup-heart-a {
  0% {
    opacity: 0;
    transform: translateY(6px) scale(0.4);
  }
  25% {
    opacity: 1;
    transform: translateY(0) scale(1.15);
  }
  100% {
    opacity: 0;
    transform: translateY(-22px) scale(1);
  }
}

@keyframes pup-heart-b {
  0% {
    opacity: 0;
    transform: translateY(6px) scale(0.4);
  }
  25% {
    opacity: 1;
    transform: translateY(0) scale(1.15);
  }
  100% {
    opacity: 0;
    transform: translateY(-22px) scale(1);
  }
}

@keyframes pup-jump-a {
  40% {
    transform: translateY(-12px) rotate(-4deg);
  }
}

@keyframes pup-jump-b {
  40% {
    transform: translateY(-12px) rotate(4deg);
  }
}
</style>
