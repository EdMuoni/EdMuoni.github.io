<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import TypeText from './TypeText.vue'
import { motionAllowed, usePauseOffscreen } from '@/composables/useMotion'
import { idleMoves, tricks, type Move } from '@/data/mascot'

// Ohm, the mascot: a golden puppy who stands like a person, drawn in SVG and moved with CSS.
// A click shows his next line and plays the move that goes with it. Now and then he does a
// small move by himself. The bubble is sized for the longest line, so nothing jumps.
const props = defineProps<{
  /** What Ohm says on this page, first line first. His tricks come after these. */
  lines: string[]
}>()

// How long each move in the CSS below takes, so the class can be taken off when it ends.
const MOVE_MS: Record<Move, number> = {
  wave: 1600,
  jump: 1100,
  dance: 2400,
  spin: 1000,
  flip: 1300,
  think: 2200,
  idea: 1600,
  point: 1600,
  type: 2400,
  laugh: 1400,
  love: 1800,
  stretch: 2400,
  look: 2400,
}

const script = computed(() => [
  ...props.lines.map((line, i) => ({ line, move: (i === 0 ? 'wave' : 'point') as Move })),
  ...tricks,
])

const index = ref(0)
const line = computed(() => script.value[index.value]?.line ?? '')
const bubbleHidden = ref(false)

const box = ref<HTMLElement | null>(null)
const art = ref<SVGSVGElement | null>(null)
usePauseOffscreen(box)

const move = ref<Move | null>(null)
let moveTimer: number | undefined
let idleTimer: number | undefined

async function play(name: Move) {
  move.value = null
  await nextTick()
  art.value?.getBoundingClientRect() // a fresh layout, so the same move can start over
  move.value = name
  window.clearTimeout(moveTimer)
  moveTimer = window.setTimeout(() => (move.value = null), MOVE_MS[name])
}

function nextIndex(current: number, count: number): number {
  return (current + 1) % count
}

// A small move by himself every few seconds, unless he is busy, off screen or motion is off.
function startIdle() {
  window.clearInterval(idleTimer)
  idleTimer = window.setInterval(() => {
    if (move.value || document.hidden || !motionAllowed() || box.value?.classList.contains('offscreen')) return
    play(idleMoves[Math.floor(Math.random() * idleMoves.length)]!)
  }, 9000)
}

function next() {
  if (bubbleHidden.value) bubbleHidden.value = false
  else index.value = nextIndex(index.value, script.value.length)
  play(script.value[index.value]!.move)
  startIdle()
}

onMounted(() => {
  if (motionAllowed()) play('wave')
  startIdle()
})

onBeforeUnmount(() => {
  window.clearTimeout(moveTimer)
  window.clearInterval(idleTimer)
})
</script>

<template>
  <aside ref="box" class="mascot" aria-label="Ohm, the site’s puppy">
    <div class="bubble" :class="{ 'bubble-hidden': bubbleHidden }">
      <!-- Every line sits invisibly in the same spot, so the bubble fits the longest one. CSS draws
           them from data-line, so they take space but aren't part of the page's text. -->
      <span v-for="(ghost, i) in script" :key="i" class="ghost" :data-line="ghost.line" aria-hidden="true"></span>
      <TypeText as="p" class="said" :text="line" :speed="16" :delay="1100" aria-hidden="true" />
      <!-- Screen readers get each new line once, whole, instead of the typing. -->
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
      <svg ref="art" class="ohm" :class="move && `move-${move}`" viewBox="0 0 160 230" aria-hidden="true">
        <!-- Shadow on the floor; shrinks when Ohm leaves the ground. -->
        <ellipse class="ohm-shadow" cx="80" cy="217" rx="30" ry="5" />

        <!-- Moves that carry the whole body (jump, flip, spin, dance) turn this group. -->
        <g class="ohm-move">
          <g class="ohm-breathe">
            <!-- The tail, behind everything. It turns at its base. -->
            <g class="ohm-tail">
              <path class="ohm-tail-line" d="M98 166 C 118 166, 128 150, 123 132" />
              <path class="ohm-tail-fur" d="M98 166 C 118 166, 128 150, 123 132" />
            </g>

            <!-- Legs turn at the hip. -->
            <g class="ohm-leg ohm-leg-left">
              <path class="ohm-limb-line" d="M68 166 L65 204" />
              <path class="ohm-limb-fur" d="M68 166 L65 204" />
              <ellipse class="ohm-fur" cx="61" cy="209" rx="12" ry="6.5" />
            </g>
            <g class="ohm-leg ohm-leg-right">
              <path class="ohm-limb-line" d="M92 166 L95 204" />
              <path class="ohm-limb-fur" d="M92 166 L95 204" />
              <ellipse class="ohm-fur" cx="99" cy="209" rx="12" ry="6.5" />
            </g>

            <!-- A green T-shirt with a gold Ω badge. -->
            <path class="ohm-tee" d="M60 116 Q80 110 100 116 Q110 142 107 170 Q80 178 53 170 Q50 142 60 116Z" />
            <path class="ohm-neck" d="M69 116 Q80 127 91 116" />
            <circle class="ohm-badge" cx="80" cy="146" r="9" />
            <text class="ohm-badge-text" x="80" y="150.5" text-anchor="middle">Ω</text>

            <!-- The head turns at the neck: moves turn the outer group, the resting tilt the inner
                 one, so a move never snaps the head straight from a tilt. -->
            <g class="ohm-head">
              <g class="ohm-tilt">
                <circle class="ohm-fur" cx="80" cy="78" r="36" />
                <path class="ohm-thin" d="M74 43 q4 -8 8 -2 q3 -6 6 1" />
                <ellipse class="ohm-light" cx="80" cy="94" rx="20" ry="14" />
                <circle class="ohm-cheek" cx="54" cy="92" r="6" />
                <circle class="ohm-cheek" cx="106" cy="92" r="6" />
                <path class="ohm-thin ohm-brows" d="M59 64 q6 -4 12 0 M89 64 q6 -4 12 0" />

                <g class="ohm-look">
                  <g class="ohm-eyes">
                    <g class="ohm-eye">
                      <ellipse class="ohm-dark" cx="65" cy="76" rx="5.5" ry="7" />
                      <circle class="ohm-shine" cx="67" cy="73" r="2" />
                    </g>
                    <g class="ohm-eye ohm-eye-right">
                      <ellipse class="ohm-dark" cx="95" cy="76" rx="5.5" ry="7" />
                      <circle class="ohm-shine" cx="97" cy="73" r="2" />
                    </g>
                  </g>
                </g>
                <!-- Happy closed eyes, for laughing and dancing. -->
                <path class="ohm-thin ohm-happy" d="M59 78 q6 -8 12 0 M89 78 q6 -8 12 0" />

                <path class="ohm-dark" d="M73 86 q7 -5 14 0 q-1 6 -7 8 q-6 -2 -7 -8Z" />
                <g class="ohm-smile">
                  <path class="ohm-tongue" d="M75 100 h10 v4 a5 5 0 0 1 -10 0Z" />
                  <path class="ohm-thin" d="M80 93v4M70 97q5 5 10 0q5 5 10 0" />
                </g>
                <!-- An open mouth, for laughing, yawning and jumping. -->
                <g class="ohm-open">
                  <ellipse class="ohm-dark" cx="80" cy="101" rx="7" ry="6.5" />
                  <ellipse class="ohm-tongue-fill" cx="80" cy="104.5" rx="4.5" ry="2.5" />
                </g>

                <!-- Floppy ears, hanging from the top of the head. -->
                <path class="ohm-ear ohm-ear-left" d="M50 52 C 34 54, 28 80, 36 94 C 42 102, 52 94, 56 78 C 58 66, 56 56, 50 52Z" />
                <path class="ohm-ear ohm-ear-right" d="M110 52 C 126 54, 132 80, 124 94 C 118 102, 108 94, 104 78 C 102 66, 104 56, 110 52Z" />
              </g>
            </g>

            <!-- A laptop, only there while Ohm types. -->
            <g class="ohm-laptop">
              <rect class="ohm-lid" x="50" y="121" width="60" height="37" rx="4" />
              <rect class="ohm-screen" x="54" y="125" width="52" height="29" rx="2" />
              <path class="ohm-code ohm-code-1" d="M62 133 h22" />
              <path class="ohm-code ohm-code-2" d="M66 140 h28" />
              <path class="ohm-code ohm-code-3" d="M62 147 h16" />
              <path class="ohm-keys" d="M48 157 H112 L118 165 H42 Z" />
            </g>

            <!-- Arms turn at the shoulder, over everything else. -->
            <g class="ohm-arm ohm-arm-left">
              <path class="ohm-limb-line" d="M60 124 L52 160" />
              <path class="ohm-limb-fur" d="M60 124 L52 160" />
              <circle class="ohm-fur" cx="52" cy="161" r="6.5" />
              <circle class="ohm-sleeve" cx="60" cy="123" r="8" />
            </g>
            <g class="ohm-arm ohm-arm-right">
              <path class="ohm-limb-line" d="M100 124 L108 160" />
              <path class="ohm-limb-fur" d="M100 124 L108 160" />
              <circle class="ohm-fur" cx="108" cy="161" r="6.5" />
              <circle class="ohm-sleeve" cx="100" cy="123" r="8" />
            </g>

            <!-- Things that pop up during a move. All hidden at rest. -->
            <g transform="translate(112 20)">
              <path class="ohm-heart ohm-heart-a" d="M8 14 C 0 9, 0 2, 4 1 C 6 0.5, 7.5 2, 8 3.5 C 8.5 2, 10 0.5, 12 1 C 16 2, 16 9, 8 14Z" />
            </g>
            <g transform="translate(30 28)">
              <path class="ohm-heart ohm-heart-b" d="M8 14 C 0 9, 0 2, 4 1 C 6 0.5, 7.5 2, 8 3.5 C 8.5 2, 10 0.5, 12 1 C 16 2, 16 9, 8 14Z" />
            </g>
            <text class="ohm-ask" x="122" y="48">?</text>
            <g class="ohm-bulb">
              <circle class="ohm-glow" cx="80" cy="16" r="15" />
              <circle class="ohm-glass" cx="80" cy="16" r="8" />
              <path class="ohm-socket" d="M76 24 h8 v5 h-8Z" />
            </g>
            <g transform="translate(20 60)">
              <path class="ohm-spark" d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5Z" />
            </g>
            <g transform="translate(142 72)">
              <path class="ohm-spark" d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5Z" />
            </g>
            <g transform="translate(134 26)">
              <path class="ohm-spark" d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5Z" />
            </g>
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

.ohm {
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

  /* Positioned, so Ohm paints over the bubble when he jumps up into it. */
  .ohm-button {
    order: 2;
    position: relative;
  }

  .ohm {
    width: 140px;
  }
}

/* ---------------------------------------------------------------- Drawing
   A golden puppy in a green T-shirt. His colours are his own, the same in both themes. */

.ohm {
  --fur: #eeb35f;
  --fur-light: #fde7c4;
  --fur-dark: #b9732e;
  --line: #4a2c17;
  --eye: #2a1810;
  --tee: #0b6b45;
  --gold: #e3c278;
}

.ohm-fur,
.ohm-ear {
  stroke: var(--line);
  stroke-width: 3;
  stroke-linejoin: round;
}

.ohm-fur {
  fill: var(--fur);
}

.ohm-ear {
  fill: var(--fur-dark);
}

.ohm-light {
  fill: var(--fur-light);
}

.ohm-dark {
  fill: var(--eye);
}

.ohm-shine {
  fill: #fff;
}

.ohm-cheek {
  fill: #f59aa8;
  opacity: 0.55;
}

.ohm-thin {
  fill: none;
  stroke: var(--line);
  stroke-width: 2.5;
  stroke-linecap: round;
}

.ohm-tongue {
  fill: #f0727f;
  stroke: var(--line);
  stroke-width: 2;
}

.ohm-tongue-fill {
  fill: #f0727f;
}

/* Arms, legs and the tail are a thick dark line with a thinner fur line on top. */
.ohm-limb-line,
.ohm-limb-fur,
.ohm-tail-line,
.ohm-tail-fur {
  fill: none;
  stroke-linecap: round;
}

.ohm-limb-line {
  stroke: var(--line);
  stroke-width: 13;
}

.ohm-limb-fur {
  stroke: var(--fur);
  stroke-width: 7;
}

.ohm-tail-line {
  stroke: var(--line);
  stroke-width: 14;
}

.ohm-tail-fur {
  stroke: var(--fur);
  stroke-width: 8;
}

.ohm-tee,
.ohm-sleeve {
  fill: var(--tee);
  stroke: var(--line);
  stroke-width: 3;
  stroke-linejoin: round;
}

.ohm-neck {
  fill: none;
  stroke: var(--gold);
  stroke-width: 3;
  stroke-linecap: round;
}

.ohm-badge {
  fill: var(--gold);
  stroke: var(--line);
  stroke-width: 2;
}

.ohm-badge-text {
  fill: var(--line);
  font-family: var(--font-serif);
  font-size: 12px;
  font-weight: 700;
}

/* A light grey laptop, so it stands out from the green T-shirt. */
.ohm-lid {
  fill: #d9e2dc;
  stroke: var(--line);
  stroke-width: 2.5;
}

.ohm-screen {
  fill: #143128;
}

.ohm-code {
  fill: none;
  stroke: var(--gold);
  stroke-width: 3;
  stroke-linecap: round;
}

.ohm-code-2 {
  stroke: #6fd3a5;
}

.ohm-keys {
  fill: #d9e2dc;
  stroke: var(--line);
  stroke-width: 2.5;
  stroke-linejoin: round;
}

.ohm-heart {
  fill: #f0727f;
}

.ohm-ask {
  fill: var(--gold);
  stroke: var(--line);
  stroke-width: 1.5;
  paint-order: stroke;
  font-family: var(--font-serif);
  font-size: 26px;
  font-weight: 700;
}

.ohm-glow {
  fill: #ffe28a;
  opacity: 0.6;
}

.ohm-glass {
  fill: #ffd75e;
  stroke: var(--line);
  stroke-width: 2;
}

.ohm-socket {
  fill: #a9c5b9;
  stroke: var(--line);
  stroke-width: 2;
}

.ohm-spark {
  fill: var(--gold);
  stroke: var(--line);
  stroke-width: 1.2;
}

.ohm-shadow {
  fill: var(--ink);
  opacity: 0.12;
}

/* Hidden at rest; a move shows them for a moment. */
.ohm-happy,
.ohm-open,
.ohm-laptop,
.ohm-heart,
.ohm-ask,
.ohm-bulb,
.ohm-spark {
  opacity: 0;
}

/* ---------------------------------------------------------------- Motion
   Every part's normal style above is its resting pose, and the moves only play the way there and
   back. With animations off (motion.css) Ohm stands still and nothing pops up. */

/* Small parts turn around their own centre. */
.ohm * {
  transform-box: fill-box;
  transform-origin: center;
}

/* Body parts turn around a joint, given in the drawing's own units. */
.ohm-move,
.ohm-breathe,
.ohm-head,
.ohm-tilt,
.ohm-arm,
.ohm-leg,
.ohm-tail {
  transform-box: view-box;
}

.ohm-move,
.ohm-breathe {
  transform-origin: 80px 214px;
}

.ohm-head,
.ohm-tilt {
  transform-origin: 80px 112px;
}

.ohm-tilt {
  animation: ohm-tilt 6s ease-in-out infinite;
}

.ohm-arm-left {
  transform-origin: 60px 124px;
  animation: ohm-swing-left 2.6s ease-in-out infinite alternate;
}

.ohm-arm-right {
  transform-origin: 100px 124px;
  animation: ohm-swing-right 2.6s ease-in-out infinite alternate;
}

.ohm-leg-left {
  transform-origin: 68px 166px;
}

.ohm-leg-right {
  transform-origin: 92px 166px;
}

.ohm-tail {
  transform-origin: 98px 166px;
  animation: ohm-wag 0.42s ease-in-out infinite alternate;
}

.ohm-button:hover .ohm-tail,
.ohm-button:focus-visible .ohm-tail {
  animation-duration: 0.2s;
}

.ohm-breathe {
  animation: ohm-breathe 2.6s ease-in-out infinite;
}

.ohm-ear-left {
  transform-origin: 70% 5%;
  animation: ohm-ear-left 2.6s ease-in-out infinite;
}

.ohm-ear-right {
  transform-origin: 30% 5%;
  animation: ohm-ear-right 2.6s ease-in-out infinite;
}

.ohm-eyes {
  animation: ohm-blink 4.5s infinite;
}

.ohm-tongue {
  transform-origin: 50% 0%;
  animation: ohm-pant 0.6s ease-in-out infinite alternate;
}

.ohm-laptop {
  transform-origin: 50% 100%;
}

.ohm-code {
  transform-origin: 0% 50%;
}

/* Wave: the right paw high, side to side. */
.move-wave .ohm-arm-right { animation: ohm-wave 1.6s ease-in-out; }
.move-wave .ohm-head { animation: ohm-nod 1.6s ease-in-out; }

/* Jump: crouch, both arms up, legs out, land. */
.move-jump .ohm-move { animation: ohm-jump 1.1s ease-in-out; }
.move-jump .ohm-shadow { animation: ohm-shadow-up 1.1s ease-in-out; }
.move-jump .ohm-arm-left { animation: ohm-arm-up-left 1.1s ease-in-out; }
.move-jump .ohm-arm-right { animation: ohm-arm-up-right 1.1s ease-in-out; }
.move-jump .ohm-leg-left { animation: ohm-star-left 1.1s ease-in-out; }
.move-jump .ohm-leg-right { animation: ohm-star-right 1.1s ease-in-out; }
.move-jump .ohm-smile { animation: ohm-hide 1.1s; }
.move-jump .ohm-open { animation: ohm-show 1.1s; }
.move-jump .ohm-spark { animation: ohm-pop 1.1s ease-out; }

/* Dance: four beats, swaying, one arm up and then the other. */
.move-dance .ohm-move { animation: ohm-dance 2.4s ease-in-out; }
.move-dance .ohm-arm-left { animation: ohm-disco-left 2.4s ease-in-out; }
.move-dance .ohm-arm-right { animation: ohm-disco-right 2.4s ease-in-out; }
.move-dance .ohm-leg-left { animation: ohm-kick-left 2.4s ease-in-out; }
.move-dance .ohm-leg-right { animation: ohm-kick-right 2.4s ease-in-out; }
.move-dance .ohm-eyes { animation: ohm-hide 2.4s; }
.move-dance .ohm-happy { animation: ohm-show 2.4s; }
.move-dance .ohm-spark { animation: ohm-pop 1.2s ease-out 2; }
.move-dance .ohm-tail { animation-duration: 0.2s; }

/* Spin: a hop and a turn all the way round. */
.move-spin .ohm-move { animation: ohm-spin 1s ease-in-out; }

/* Flip: a backflip, arms up. */
.move-flip .ohm-move { transform-origin: 80px 140px; animation: ohm-flip 1.3s ease-in-out; }
.move-flip .ohm-shadow { animation: ohm-shadow-up 1.3s ease-in-out; }
.move-flip .ohm-arm-left { animation: ohm-arm-up-left 1.3s ease-in-out; }
.move-flip .ohm-arm-right { animation: ohm-arm-up-right 1.3s ease-in-out; }
.move-flip .ohm-smile { animation: ohm-hide 1.3s; }
.move-flip .ohm-open { animation: ohm-show 1.3s; }

/* Think: paw on the cheek, eyes up, a question mark. */
.move-think .ohm-arm-right { animation: ohm-scratch 2.2s ease-in-out; }
.move-think .ohm-look { animation: ohm-look-up 2.2s ease-in-out; }
.move-think .ohm-brows { animation: ohm-brows-up 2.2s ease-in-out; }
.move-think .ohm-head { animation: ohm-lean-in 2.2s ease-in-out; }
.move-think .ohm-ask { animation: ohm-pop-in 2.2s ease-out; }

/* Idea: a light bulb, a paw in the air and a little hop. */
.move-idea .ohm-bulb { animation: ohm-pop-in 1.6s ease-out; }
.move-idea .ohm-glow { animation: ohm-glow 0.4s ease-in-out 4 alternate; }
.move-idea .ohm-brows { animation: ohm-brows-up 1.6s ease-in-out; }
.move-idea .ohm-arm-left { animation: ohm-arm-raise 1.6s ease-in-out; }
.move-idea .ohm-move { animation: ohm-hop 1.6s ease-in-out; }
.move-idea .ohm-smile { animation: ohm-hide 1.6s; }
.move-idea .ohm-open { animation: ohm-show 1.6s; }
.move-idea .ohm-spark { animation: ohm-pop 1s ease-out 0.3s; }

/* Point: "this way", with a wink. */
.move-point .ohm-arm-left { animation: ohm-point 1.6s ease-in-out; }
.move-point .ohm-move { animation: ohm-lean 1.6s ease-in-out; }
.move-point .ohm-look { animation: ohm-look-left 1.6s ease-in-out; }
.move-point .ohm-eye-right { animation: ohm-wink 1.6s ease-in-out; }

/* Type: a laptop, paws tapping, lines of code appearing. */
.move-type .ohm-laptop { animation: ohm-laptop 2.4s ease-out; }
.move-type .ohm-arm-left { animation: ohm-type-left 2.4s linear; }
.move-type .ohm-arm-right { animation: ohm-type-right 2.4s linear; }
.move-type .ohm-look { animation: ohm-look-down 2.4s ease-in-out; }
.move-type .ohm-code-1 { animation: ohm-code 2s linear 0.3s backwards; }
.move-type .ohm-code-2 { animation: ohm-code 2s linear 0.8s backwards; }
.move-type .ohm-code-3 { animation: ohm-code 2s linear 1.3s backwards; }

/* Laugh: eyes shut, mouth open, paws on the belly, shaking. */
.move-laugh .ohm-move { animation: ohm-shake 1.4s ease-in-out; }
.move-laugh .ohm-head { animation: ohm-head-back 1.4s ease-in-out; }
.move-laugh .ohm-arm-left { animation: ohm-belly-left 1.4s ease-in-out; }
.move-laugh .ohm-arm-right { animation: ohm-belly-right 1.4s ease-in-out; }
.move-laugh .ohm-eyes { animation: ohm-hide 1.4s; }
.move-laugh .ohm-happy { animation: ohm-show 1.4s; }
.move-laugh .ohm-smile { animation: ohm-hide 1.4s; }
.move-laugh .ohm-open { animation: ohm-show 1.4s; }

/* Love: a hug for himself and two hearts. */
.move-love .ohm-move { animation: ohm-sway 1.8s ease-in-out; }
.move-love .ohm-arm-left { animation: ohm-hug-left 1.8s ease-in-out; }
.move-love .ohm-arm-right { animation: ohm-hug-right 1.8s ease-in-out; }
.move-love .ohm-eyes { animation: ohm-hide 1.8s; }
.move-love .ohm-happy { animation: ohm-show 1.8s; }
.move-love .ohm-heart-a { animation: ohm-heart 1.2s ease-out 0.2s backwards; }
.move-love .ohm-heart-b { animation: ohm-heart 1.2s ease-out 0.6s backwards; }
.move-love .ohm-tail { animation-duration: 0.2s; }

/* Stretch: arms up, a big yawn. */
.move-stretch .ohm-move { animation: ohm-tall 2.4s ease-in-out; }
.move-stretch .ohm-arm-left { animation: ohm-stretch-left 2.4s ease-in-out; }
.move-stretch .ohm-arm-right { animation: ohm-stretch-right 2.4s ease-in-out; }
.move-stretch .ohm-eyes { animation: ohm-hide 2.4s; }
.move-stretch .ohm-happy { animation: ohm-show 2.4s; }
.move-stretch .ohm-smile { animation: ohm-hide 2.4s; }
.move-stretch .ohm-open { animation: ohm-yawn 2.4s ease-in-out; }

/* Look: left, then right. */
.move-look .ohm-look { animation: ohm-look-around 2.4s ease-in-out; }
.move-look .ohm-head { animation: ohm-head-around 2.4s ease-in-out; }

/* ---------------------------------------------------------------- Keyframes, resting moves */

@keyframes ohm-breathe {
  50% {
    transform: translateY(-2px) scale(1.01, 1.015);
  }
}

@keyframes ohm-swing-left {
  to {
    transform: rotate(5deg);
  }
}

@keyframes ohm-swing-right {
  to {
    transform: rotate(-5deg);
  }
}

@keyframes ohm-wag {
  from {
    transform: rotate(-16deg);
  }
  to {
    transform: rotate(20deg);
  }
}

@keyframes ohm-ear-left {
  40% {
    transform: rotate(-6deg);
  }
  62% {
    transform: rotate(7deg);
  }
}

@keyframes ohm-ear-right {
  40% {
    transform: rotate(6deg);
  }
  62% {
    transform: rotate(-7deg);
  }
}

@keyframes ohm-tilt {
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

@keyframes ohm-blink {
  0%,
  92%,
  100% {
    transform: scaleY(1);
  }
  95% {
    transform: scaleY(0.12);
  }
}

@keyframes ohm-pant {
  to {
    transform: scaleY(1.2);
  }
}

/* ---------------------------------------------------------------- Keyframes, shared by moves */

@keyframes ohm-show {
  0%,
  100% {
    opacity: 0;
  }
  12%,
  88% {
    opacity: 1;
  }
}

@keyframes ohm-hide {
  0%,
  100% {
    opacity: 1;
  }
  12%,
  88% {
    opacity: 0;
  }
}

@keyframes ohm-pop {
  0%,
  30% {
    opacity: 0;
    transform: scale(0) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.2) rotate(45deg);
  }
  100% {
    opacity: 0;
    transform: scale(0.6) rotate(90deg);
  }
}

@keyframes ohm-pop-in {
  0%,
  10% {
    opacity: 0;
    transform: translateY(6px) scale(0.4);
  }
  25% {
    opacity: 1;
    transform: translateY(0) scale(1.15);
  }
  35%,
  85% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-6px) scale(1);
  }
}

@keyframes ohm-shadow-up {
  45% {
    transform: scaleX(0.55);
    opacity: 0.05;
  }
}

@keyframes ohm-arm-up-left {
  30%,
  60% {
    transform: rotate(140deg);
  }
}

@keyframes ohm-arm-up-right {
  30%,
  60% {
    transform: rotate(-140deg);
  }
}

@keyframes ohm-brows-up {
  20%,
  80% {
    transform: translateY(-3px);
  }
}

/* ---------------------------------------------------------------- Keyframes, one move each */

/* Out to the side below the ear, so the waving paw stays in sight. */
@keyframes ohm-wave {
  20%,
  50% {
    transform: rotate(-128deg);
  }
  35%,
  65% {
    transform: rotate(-100deg);
  }
  80% {
    transform: rotate(-122deg);
  }
}

@keyframes ohm-nod {
  25%,
  75% {
    transform: rotate(-7deg);
  }
}

@keyframes ohm-jump {
  15% {
    transform: translateY(0) scale(1.08, 0.9);
  }
  45% {
    transform: translateY(-34px) scale(0.96, 1.05);
  }
  72% {
    transform: translateY(0) scale(1.07, 0.92);
  }
  86% {
    transform: translateY(0) scale(0.98, 1.02);
  }
}

@keyframes ohm-star-left {
  40%,
  52% {
    transform: rotate(18deg);
  }
}

@keyframes ohm-star-right {
  40%,
  52% {
    transform: rotate(-18deg);
  }
}

@keyframes ohm-dance {
  12.5%,
  62.5% {
    transform: translateY(-5px) rotate(-7deg);
  }
  25%,
  50%,
  75% {
    transform: translateY(0) rotate(0deg);
  }
  37.5%,
  87.5% {
    transform: translateY(-5px) rotate(7deg);
  }
}

@keyframes ohm-disco-left {
  12.5%,
  62.5% {
    transform: rotate(150deg);
  }
  37.5%,
  87.5% {
    transform: rotate(10deg);
  }
}

@keyframes ohm-disco-right {
  12.5%,
  62.5% {
    transform: rotate(-10deg);
  }
  37.5%,
  87.5% {
    transform: rotate(-150deg);
  }
}

@keyframes ohm-kick-left {
  12.5%,
  62.5% {
    transform: rotate(14deg);
  }
  37.5%,
  87.5% {
    transform: rotate(0deg);
  }
}

@keyframes ohm-kick-right {
  12.5%,
  62.5% {
    transform: rotate(0deg);
  }
  37.5%,
  87.5% {
    transform: rotate(-14deg);
  }
}

@keyframes ohm-spin {
  25%,
  75% {
    transform: translateY(-8px) scaleX(0.1);
  }
  50% {
    transform: translateY(-12px) scaleX(-1);
  }
}

@keyframes ohm-flip {
  0% {
    transform: translateY(0) rotate(0deg) scale(1, 1);
  }
  15% {
    transform: translateY(6px) rotate(0deg) scale(1.06, 0.92);
  }
  35% {
    transform: translateY(-38px) rotate(-60deg) scale(1, 1);
  }
  65% {
    transform: translateY(-38px) rotate(-300deg) scale(1, 1);
  }
  85% {
    transform: translateY(6px) rotate(-360deg) scale(1.06, 0.92);
  }
  100% {
    transform: translateY(0) rotate(-360deg) scale(1, 1);
  }
}

@keyframes ohm-scratch {
  20%,
  40%,
  60% {
    transform: rotate(-170deg);
  }
  30%,
  50%,
  80% {
    transform: rotate(-180deg);
  }
}

@keyframes ohm-look-up {
  20%,
  80% {
    transform: translate(-2px, -3px);
  }
}

@keyframes ohm-lean-in {
  20%,
  80% {
    transform: rotate(8deg);
  }
}

@keyframes ohm-glow {
  to {
    opacity: 0.15;
  }
}

@keyframes ohm-arm-raise {
  20%,
  80% {
    transform: rotate(165deg);
  }
}

@keyframes ohm-hop {
  25% {
    transform: translateY(-10px);
  }
  40% {
    transform: translateY(0);
  }
}

@keyframes ohm-point {
  20%,
  40% {
    transform: rotate(84deg);
  }
  30% {
    transform: rotate(76deg);
  }
  50%,
  80% {
    transform: rotate(80deg);
  }
}

@keyframes ohm-lean {
  20%,
  80% {
    transform: rotate(-4deg);
  }
}

@keyframes ohm-look-left {
  20%,
  80% {
    transform: translateX(-3px);
  }
}

@keyframes ohm-wink {
  40%,
  55% {
    transform: scaleY(0.1);
  }
}

@keyframes ohm-laptop {
  0% {
    opacity: 0;
    transform: translateY(10px) scale(0.8);
  }
  12%,
  88% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(10px) scale(0.8);
  }
}

/* The arms reach in to the keys at -30 / 30 degrees; a paw lifts by moving along the arm. */
@keyframes ohm-type-left {
  10%,
  22%,
  34%,
  46%,
  58%,
  70%,
  82% {
    transform: rotate(-30deg) translateY(0);
  }
  16%,
  40%,
  64% {
    transform: rotate(-30deg) translateY(-4px);
  }
}

@keyframes ohm-type-right {
  10%,
  22%,
  34%,
  46%,
  58%,
  70%,
  82% {
    transform: rotate(30deg) translateY(0);
  }
  28%,
  52%,
  76% {
    transform: rotate(30deg) translateY(-4px);
  }
}

@keyframes ohm-look-down {
  10%,
  90% {
    transform: translateY(2px);
  }
}

@keyframes ohm-code {
  from {
    transform: scaleX(0);
  }
  35% {
    transform: scaleX(1);
  }
}

@keyframes ohm-shake {
  10%,
  30%,
  50%,
  70% {
    transform: translateY(-3px) rotate(-2deg);
  }
  20%,
  40%,
  60%,
  80% {
    transform: translateY(0) rotate(2deg);
  }
}

@keyframes ohm-head-back {
  15%,
  85% {
    transform: rotate(-4deg) translateY(-2px);
  }
}

@keyframes ohm-belly-left {
  15%,
  85% {
    transform: rotate(-28deg);
  }
}

@keyframes ohm-belly-right {
  15%,
  85% {
    transform: rotate(28deg);
  }
}

@keyframes ohm-sway {
  25% {
    transform: rotate(-4deg);
  }
  50% {
    transform: rotate(4deg);
  }
  75% {
    transform: rotate(-3deg);
  }
}

@keyframes ohm-hug-left {
  15%,
  85% {
    transform: rotate(-42deg);
  }
}

@keyframes ohm-hug-right {
  15%,
  85% {
    transform: rotate(42deg);
  }
}

@keyframes ohm-heart {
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

@keyframes ohm-tall {
  30%,
  70% {
    transform: scale(0.97, 1.05);
  }
}

@keyframes ohm-stretch-left {
  30%,
  70% {
    transform: rotate(150deg);
  }
}

@keyframes ohm-stretch-right {
  30%,
  70% {
    transform: rotate(-150deg);
  }
}

@keyframes ohm-yawn {
  0%,
  100% {
    opacity: 0;
    transform: scaleY(0.5);
  }
  30%,
  70% {
    opacity: 1;
    transform: scaleY(1.2);
  }
}

@keyframes ohm-look-around {
  15%,
  40% {
    transform: translateX(-3.5px);
  }
  55%,
  80% {
    transform: translateX(3.5px);
  }
}

@keyframes ohm-head-around {
  15%,
  40% {
    transform: rotate(-6deg);
  }
  55%,
  80% {
    transform: rotate(6deg);
  }
}
</style>
