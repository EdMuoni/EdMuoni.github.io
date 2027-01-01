<script lang="ts">
// Outside the component, so it lasts for the whole visit: coming back to the page shows the end of the
// film instead of playing it again.
let played = false
</script>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useMotion, usePauseOffscreen } from '@/composables/useMotion'

// A short film: my photos turn into a drawing, a house gets wired, and it ends on VoltVibe's price list
// for that house. It is one CSS timeline that waits until the photos are there and the film is in view.
// It only shows while animations are on (see the styles); the header's motion button switches back to
// the plain page header, and on again plays it from the start.
const HOUSE = 5.6 // when each part starts, in seconds
const WIRING = 8.8
const POWER = 13.8
const PRICES = 16

const captions = [
  { text: 'I started out in electrical installation.', from: 0, to: 2.6 },
  { text: 'I know these parts from those years.', from: 2.6, to: HOUSE },
  { text: 'Say a house has 12 lights and 20 sockets.', from: HOUSE, to: WIRING },
  { text: 'Now my software picks the breakers and cable.', from: WIRING, to: PRICES },
  { text: 'The same house in VoltVibe, with prices.', from: PRICES },
]

const rooms = [
  [48, 62, 230],
  [278, 62, 230],
  [48, 145, 102],
  [150, 145, 128],
  [278, 145, 230],
]

// Each x is a position on the same row y; return one SVG path containing all the lamp shapes.
const lamps = (y: number, ...xs: number[]) => xs.map((x) => `M${x - 10} ${y}a10 10 0 0 1 20 0Z`).join('')
// The socket positions work the same way, but each shape is a small square.
const sockets = (y: number, ...xs: number[]) => xs.map((x) => `M${x - 5} ${y}h10v10h-10Z`).join('')

// The house from VoltVibe's own example, circuit by circuit: its breaker, what hangs on it and the way
// its cable takes to the breaker.
const circuits = [
  { breaker: 'B10', width: 2, cable: 'M450 67H55V246H94.5V358', fittings: lamps(80, 105, 220, 335, 450) },
  { breaker: 'B10', width: 2, cable: 'M470 150H62V240H129.5V358', fittings: lamps(163, 84, 120, 182, 238, 326, 374, 422, 470) },
  { breaker: 'B16', width: 3, cable: 'M72 222H238V236H164.5V358', fittings: sockets(207, 72, 100, 128, 172, 204, 238) },
  { breaker: 'B16', width: 3, cable: 'M72 139H271V243H199.5V358', fittings: sockets(124, 72, 130, 190, 250) },
  { breaker: 'B16', width: 3, cable: 'M484 139H285V250H234.5V358', fittings: sockets(124, 306, 364, 422, 484) },
  { breaker: 'B16', width: 3, cable: 'M486 222H292V264H269.5V358', fittings: sockets(207, 344, 374, 402, 430, 458, 486) },
  { breaker: 'B32', width: 5, cable: 'M304.5 224V358', fittings: '' },
]

// Position a device in the diagram from its zero-based slot number.
const slot = (i: number) => 77 + 35 * i
// Start each cable slightly after the previous one; its breaker drops in 0.7 seconds later.
const wired = (i: number) => WIRING + 0.55 * i
// Switch the devices on from right to left, starting with the main switch.
const live = (i: number) => POWER + 0.1 * (circuits.length - i)

// Turn each circuit into a positioned, timed panel device; the RCD occupies two slots.
const devices = [
  ...circuits.map(({ breaker }, i) => ({ label: breaker, x: slot(i), width: 35, screws: [17.5], from: wired(i) + 0.7, on: live(i) })),
  { label: 'RCD', x: slot(7), width: 70, screws: [17.5, 52.5], from: HOUSE + 1.3, on: POWER },
]

const cableSizes = [
  { x: 112, name: 'Lights', size: '1.5 mm²' },
  { x: 217, name: 'Sockets', size: '2.5 mm²' },
  { x: 306, name: 'Cooker', size: '6 mm²' },
]

/** Start and end of an element's time on screen, read by the animations below. */
const time = (from: number, to?: number) => ({ '--from': `${from}s`, '--to': to && `${to}s` })

const film = ref<HTMLElement | null>(null)
const words = ref<HTMLElement | null>(null)
const state = ref<'wait' | 'play' | 'end'>('wait')
const { motionOn } = useMotion()
usePauseOffscreen(film)

// Wait for the film images, but stop waiting after six seconds so a broken image cannot freeze it.
async function start() {
  // Ask each image to decode; a failed image does not prevent the rest of the film from playing.
  const photos = [...film.value!.querySelectorAll('img')].map((img) => img.decode().catch(() => {}))
  // Continue when all images finish or when the six-second backup timer runs out, whichever comes first.
  await Promise.race([Promise.all(photos), new Promise((resolve) => setTimeout(resolve, 6000))])
  // Left the page or switched animations off in the meantime: not seen yet.
  if (!film.value || !motionOn.value) return
  state.value = 'play'
  played = true
}

let observer: IntersectionObserver | undefined
// On return visits show the ending; otherwise start only after the captions reach the screen.
onMounted(() => {
  if (played || !('IntersectionObserver' in window)) state.value = 'end'
  if (!('IntersectionObserver' in window) || !words.value) return
  // In view means the captions under it too; start only while the film is waiting.
  observer = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting && state.value === 'wait') start()
  })
  observer.observe(words.value)
})
// Stop watching after the film is removed.
onBeforeUnmount(() => observer?.disconnect())
// Restart when motion is enabled, or keep the finished picture if the browser cannot observe it.
watch(motionOn, () => (state.value = 'IntersectionObserver' in window ? 'wait' : 'end'))
</script>

<template>
  <div ref="film" class="film" :data-state="state" :style="{ '--prices-at': `${PRICES}s` }">
    <!-- The captions below tell the same story in words. -->
    <div class="stage" aria-hidden="true">
      <svg viewBox="0 0 560 660">
        <g class="out" :style="time(0, PRICES)">
          <path class="draw" d="M22 229H538" pathLength="1" stroke-width="4" :style="time(HOUSE)" />
          <rect
            v-for="([x, y, width], i) in rooms"
            :key="i"
            class="draw room"
            :x="x"
            :y="y"
            :width="width"
            height="83"
            pathLength="1"
            :style="{ ...time(HOUSE + 0.8 - 0.15 * i), '--on': `${POWER + 0.2 + 0.12 * i}s` }"
          />
          <path class="draw roof" d="M36 62 278 8 520 62Z" pathLength="1" :style="time(HOUSE + 1.1)" />
        </g>

        <g class="panel">
          <g class="in phone-out" :style="time(HOUSE - 0.2, PRICES)">
            <rect class="box" x="48" y="288" width="460" height="324" rx="10" />
            <path class="rail" d="M66 437H490" />
          </g>
          <!-- Make one short path at the centre of each device: these cable ends stay after the house fades. -->
          <path
            class="in phone-out stubs"
            :d="devices.map(({ x, width }) => `M${x + width / 2} 289V358`).join('')"
            :style="time(PRICES - 0.3, PRICES)"
          />
        </g>

        <g class="out" :style="time(0, PRICES)">
          <g v-for="({ width, cable, fittings }, i) in circuits" :key="i" class="power" :style="{ '--on': `${live(i)}s` }">
            <path v-if="fittings" class="in fittings" :d="fittings" :style="{ ...time(HOUSE + 1.5), '--wired': `${wired(i)}s` }" />
            <!-- A dark edge, so where two cables cross one passes over the other. -->
            <path class="draw cable edge" :d="cable" pathLength="1" :stroke-width="width + 4" :style="time(wired(i))" />
            <path class="draw cable" :d="cable" pathLength="1" :stroke-width="width" :style="time(wired(i))" />
          </g>
          <g class="power" :style="{ '--on': `${POWER}s` }">
            <path class="draw cable edge" d="M548 0V272H357V358" pathLength="1" stroke-width="9" :style="time(HOUSE + 0.4)" />
            <path class="draw cable" d="M548 0V272H357V358" pathLength="1" stroke-width="5" :style="time(HOUSE + 0.4)" />
          </g>
          <!-- Over the cables that pass behind it. -->
          <g class="power" :style="{ '--on': `${live(6)}s` }">
            <g class="in cooker" :style="time(HOUSE + 1.5)">
              <rect x="289" y="196" width="32" height="32" rx="3" />
              <!-- Pair each of two x positions with two y positions to draw four cooker rings. -->
              <path class="rings" :d="[298, 312].flatMap((x) => [205, 219].map((y) => `M${x - 4.5} ${y}a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0`)).join('')" :style="{ '--wired': `${wired(6)}s` }" />
            </g>
          </g>
        </g>

        <g class="panel">
          <g v-for="{ label, x, width, screws, from, on } in devices" :key="x" class="drop" :style="time(from)">
            <rect class="case" :x="x + 0.75" y="358" :width="width - 1.5" height="158" rx="3" />
            <template v-for="screw in screws" :key="screw">
              <circle class="dark" :cx="x + screw" cy="371" r="4.5" />
              <circle class="dark" :cx="x + screw" cy="503" r="4.5" />
            </template>
            <rect class="dark" :x="x + 8.5" y="398" width="18" height="50" rx="2" />
            <rect class="lever" :x="x + 8.5" y="432" width="18" height="16" rx="2" :style="{ '--on': `${on}s` }" />
            <text class="breaker" :x="x + width / 2" y="478">{{ label }}</text>
          </g>
          <g class="in phone-out" :style="time(POWER + 0.8, PRICES)">
            <!-- Add a short connection from the horizontal busbar to the centre of each device. -->
            <path class="busbar" :d="`M92.5 527H359${devices.map(({ x, width }) => `M${x + width / 2} 516V527`).join('')}`" />
          </g>
          <g class="in phone-out" :style="time(WIRING, PRICES)">
            <template v-for="{ x, name, size } in cableSizes" :key="name">
              <text class="name" :x="x" y="563">{{ name }}</text>
              <text class="size" :x="x" y="587">{{ size }}</text>
            </template>
          </g>
        </g>
      </svg>

      <!-- Lazy, so nobody downloads them while the film is hidden. -->
      <img class="lamps in out" :style="time(2.6, HOUSE)" src="/img/film/lamps.webp" width="700" height="285" alt="" loading="lazy" />
      <img class="board in out" :style="time(2.6, HOUSE)" src="/img/film/board.webp" width="1000" height="750" alt="" loading="lazy" />
      <img class="plug out" :style="time(0, 2.6)" src="/img/film/plug.webp" width="814" height="960" alt="" loading="lazy" />
      <!-- The real screen, without the product photos. It scrolls down to the total. -->
      <picture class="list in" :style="time(PRICES)">
        <source media="(max-width: 559.98px)" srcset="/img/film/list-phone.webp" width="844" height="1546" />
        <img src="/img/film/list.webp" width="1240" height="1546" alt="" loading="lazy" />
      </picture>

      <!-- Gold frames round the breakers in the photo. They stay where they are and become the empty
           places in the drawing, until a breaker drops into each. -->
      <svg viewBox="0 0 560 660">
        <rect
          v-for="(circuit, i) in circuits"
          :key="i"
          class="draw frame out"
          :x="slot(i)"
          y="358"
          width="35"
          height="158"
          pathLength="1"
          :style="time(i < 5 ? 3.5 + 0.14 * i : HOUSE, wired(i) + 0.7)"
        />
        <rect class="draw frame out" x="252" y="358" width="140" height="158" pathLength="1" :style="time(4.2, HOUSE)" />
      </svg>
    </div>

    <div ref="words" class="captions">
      <p v-for="{ text, from, to } in captions" :key="text" :class="{ in: from, out: to }" :style="time(from, to)">
        {{ text }}
      </p>
    </div>
  </div>
</template>

<style scoped>
/* Hidden with animations off, without JavaScript and in print: the page has its usual header then. */
.film {
  display: none;
  --skip: 0s;
}

@media screen {
  :root.js[data-motion='on'] .film {
    display: block;
  }
}

.stage {
  position: relative;
  overflow: hidden;
  aspect-ratio: 560 / 660;
}

.stage > * {
  position: absolute;
  left: 0;
  width: 100%;
}

.stage > svg {
  top: 0;
  height: 100%;
}

.plug {
  top: 0;
  height: 100%;
}

.lamps {
  top: 0;
}

/* The same place on the photo as the drawn breakers: 240 of 660 down. */
.board {
  bottom: 0;
}

.list {
  top: 0;
  aspect-ratio: 620 / 318;
  overflow: hidden;
}

.list img {
  width: 100%;
}

.captions {
  display: grid;
  padding: 10px var(--gutter) 0;
  font-size: 1.1rem;
  font-weight: 500;
  line-height: 1.4;
}

.captions p {
  grid-area: 1 / 1;
  margin: 0;
}

/* Phones: edge to edge. */
@media (min-width: 560px) {
  .film {
    max-width: min(500px, 84vh - 60px); /* a phone lying down */
  }

  .captions {
    padding-inline: 0;
  }
}

@media (max-width: 559.98px) {
  .film {
    margin-inline: calc(-1 * var(--gutter));
  }

  .list {
    aspect-ratio: 422 / 318;
  }
}

/* The drawing. */
.draw {
  fill: none;
  stroke: var(--accent);
  stroke-linejoin: round;
}

.room,
.roof {
  fill: var(--surface-raised);
  stroke-width: 2;
}

.box {
  fill: var(--surface);
  stroke: var(--accent);
  stroke-width: 2;
}

.rail {
  stroke: var(--forest-700);
  stroke-width: 8;
}

.power {
  color: var(--ink);
}

.draw.cable {
  stroke: currentcolor;
}

.draw.edge {
  stroke: var(--bg);
}

.fittings,
.cooker {
  fill: currentcolor;
  stroke: currentcolor;
  stroke-width: 1.5;
}

.cooker rect {
  fill: var(--bg);
}

.stubs {
  stroke: var(--accent);
  stroke-width: 3;
}

.case {
  fill: var(--ink);
}

.dark {
  fill: var(--forest-700);
}

.lever {
  fill: var(--accent);
}

.busbar {
  stroke: var(--accent);
  stroke-width: 4;
}

.draw.frame {
  stroke-width: 2.5;
}

text {
  font-weight: 600;
  text-anchor: middle;
  fill: var(--ink);
}

.breaker {
  font-size: 16px;
  fill: var(--bg);
}

.name {
  font-size: 20px;
}

.size {
  font-size: 18px;
  font-weight: 400;
}

/* The film. Every element knows its own time, so there is nothing to keep in step. */
.film[data-state='wait'] * {
  animation-play-state: paused !important;
}

.film[data-state='end'] {
  --skip: 20s;
}

.in {
  animation: film-in 0.3s calc(var(--from) - var(--skip)) backwards;
}

.out {
  animation: film-out 0.3s calc(var(--to) - var(--skip)) forwards;
}

.in.out {
  animation:
    film-in 0.3s calc(var(--from) - var(--skip)) backwards,
    film-out 0.3s calc(var(--to) - var(--skip)) forwards;
}

.plug {
  animation:
    film-closer 2.6s calc(0s - var(--skip)) ease-out both,
    film-out 0.3s calc(var(--to) - var(--skip)) forwards;
}

.draw {
  stroke-dasharray: 1;
  animation: film-draw 0.7s calc(var(--from) - var(--skip)) ease-out backwards;
}

.draw.frame {
  animation:
    film-draw 0.5s calc(var(--from) - var(--skip)) ease-out backwards,
    film-out 0.2s calc(var(--to) - var(--skip)) forwards;
}

.draw.room {
  animation:
    film-draw 0.7s calc(var(--from) - var(--skip)) ease-out backwards,
    film-light 0.5s calc(var(--on) - var(--skip)) forwards;
}

.fittings {
  animation:
    film-in 0.3s calc(var(--from) - var(--skip)) backwards,
    film-fill 0.5s calc(var(--wired) - var(--skip)) backwards;
}

.rings {
  animation: film-fill 0.5s calc(var(--wired) - var(--skip)) backwards;
}

.drop {
  animation: film-drop 0.22s calc(var(--from) - var(--skip)) ease-in backwards;
}

.power {
  animation: film-power 0.3s calc(var(--on) - var(--skip)) forwards;
}

.lever {
  animation: film-lever 0.15s calc(var(--on) - var(--skip)) ease-in forwards;
}

/* The last 318 of the picture's 773 pixels: three rows and the total. */
.list img {
  animation: film-scroll 2.2s calc(var(--prices-at) + 1.4s - var(--skip)) ease-in-out forwards;
}

/* At the end the price list takes the place of the house and the board makes room for it. On phones the
   list is taller, so only the breakers stay. */
.panel {
  --down: 16px;
  animation: film-down 0.5s calc(var(--prices-at) - var(--skip)) ease-in-out forwards;
}

/* The same animation on every width: a new one would start from zero when the phone is turned. */
.phone-out {
  animation:
    film-in 0.3s calc(var(--from) - var(--skip)) backwards,
    film-leave 0.3s calc(var(--to) - var(--skip)) forwards;
}

@media (max-width: 559.98px) {
  .panel {
    --down: 104px;
    --left: 0;
  }
}

@keyframes film-in {
  from {
    opacity: 0;
  }
}

@keyframes film-out {
  to {
    opacity: 0;
  }
}

@keyframes film-leave {
  to {
    opacity: var(--left, 1);
  }
}

@keyframes film-closer {
  to {
    transform: scale(1.06);
  }
}

@keyframes film-draw {
  from {
    stroke-dashoffset: 1;
    fill-opacity: 0;
  }
}

@keyframes film-fill {
  from {
    fill-opacity: 0;
  }
}

@keyframes film-drop {
  from {
    opacity: 0;
    transform: translateY(-60px);
  }
}

@keyframes film-power {
  to {
    color: var(--accent);
  }
}

@keyframes film-light {
  to {
    fill: #4a3a17;
  }
}

@keyframes film-lever {
  to {
    transform: translateY(-34px);
  }
}

@keyframes film-down {
  to {
    transform: translateY(var(--down));
  }
}

@keyframes film-scroll {
  to {
    transform: translateY(-58.86%);
  }
}
</style>
