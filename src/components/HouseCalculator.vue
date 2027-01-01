<script setup lang="ts">
import { computed } from 'vue'
import { euros, type House, type Result } from '@/application/calculator'

// The working calculator: change the house, and the panel and its priced list change with it. The page keeps
// the house, because the diagram further down uses it too.
const props = defineProps<{ result: Result }>()
const house = defineModel<House>({ required: true })
// Replace only the changed fields, keeping the other house settings for the page and diagram.
const change = (part: Partial<House>) => (house.value = { ...house.value, ...part })
// These handlers are attached to inputs, so their event target has a value or checked state.
const target = (event: Event) => event.target as HTMLInputElement

// At the most this fills the enclosure on the list: ten breakers and the residual-current device, which is two wide.
const sliders = [
  { key: 'rooms', label: 'Rooms', max: 8 },
  { key: 'lights', label: 'Lights', max: 24 },
  { key: 'sockets', label: 'Sockets', max: 36 },
] as const

const MODULES = 12
const WIDTH = 36

// Give each available breaker its own drawing and position after the two-module safety device.
const breakers = computed(() =>
  props.result.circuits
    // Do not draw a breaker that the catalogue says is unavailable.
    .filter(({ breaker }) => breaker)
    // Expand each circuit group into one drawing entry per breaker, with a unique ID.
    .flatMap(({ use, count, code }) => Array.from({ length: count }, (_, i) => ({ id: use + i, code })))
    // Place each breaker after the two slots used by the safety device.
    .map((breaker, i) => ({ ...breaker, x: (i + 2) * WIDTH })),
)
</script>

<template>
  <div class="calculator">
    <div class="left">
      <!-- Without JavaScript the sliders can do nothing, so the example is told in words instead. -->
      <form class="house" autocomplete="off" @submit.prevent>
        <label v-for="{ key, label, max } in sliders" :key="key" class="slider">
          <span>{{ label }}</span>
          <span>{{ house[key] }}</span>
          <input type="range" min="1" :max="max" :value="house[key]" @input="change({ [key]: +target($event).value })" />
        </label>
        <div class="boxes">
          <label>
            <input type="checkbox" :checked="house.cooker" @change="change({ cooker: target($event).checked })" />
            Electric cooker
          </label>
          <label :class="{ off: !house.cooker }">
            <input
              type="checkbox"
              :checked="house.soldOut"
              :disabled="!house.cooker"
              @change="change({ soldOut: target($event).checked })"
            />
            Its 32 A breaker is sold out
          </label>
        </div>
      </form>
      <p class="example">Example: a house with 5 rooms, 12 lights, 20 sockets and an electric cooker.</p>

      <svg class="board" viewBox="0 0 460 214" role="img" :aria-label="`The panel: a residual-current device and ${breakers.length} breakers.`">
        <rect class="box" x="1" y="1" width="458" height="212" rx="10" />
        <path class="rail" d="M14 107H446" />
        <g transform="translate(14 28)">
          <rect v-for="i in MODULES" :key="i" class="free" :x="(i - 1) * WIDTH + 1.5" y="1" :width="WIDTH - 3" height="156" rx="3" />
          <g>
            <rect class="case" x="0.75" y="0" :width="2 * WIDTH - 1.5" height="158" rx="3" />
            <circle v-for="[x, y] in [[18, 13], [54, 13], [18, 145], [54, 145]]" :key="`${x} ${y}`" class="dark" :cx="x" :cy="y" r="4.5" />
            <rect class="dark" x="9" y="40" width="18" height="50" rx="2" />
            <rect class="lever" x="9" y="40" width="18" height="16" rx="2" />
            <text x="36" y="120">RCD</text>
          </g>
          <g v-for="{ id, code, x } in breakers" :key="id" :transform="`translate(${x} 0)`">
            <g class="breaker">
              <rect class="case" x="0.75" y="0" :width="WIDTH - 1.5" height="158" rx="3" />
              <circle class="dark" cx="18" cy="13" r="4.5" />
              <circle class="dark" cx="18" cy="145" r="4.5" />
              <rect class="dark" x="9" y="40" width="18" height="50" rx="2" />
              <rect class="lever" x="9" y="40" width="18" height="16" rx="2" />
              <text x="18" y="120">{{ code }}</text>
            </g>
          </g>
        </g>
      </svg>
    </div>

    <div class="right">
      <!-- Over the list and not under it: on a phone the total stays in sight while a slider moves. -->
      <h3 id="parts" class="total">
        Parts for this house <output aria-live="polite">{{ euros(result.total) }}</output>
      </h3>
      <div role="status">
        <p v-for="note in result.notes" :key="note" class="note">{{ note }}</p>
      </div>
      <table class="list" aria-labelledby="parts">
        <thead>
          <tr>
            <th scope="col" class="use">For</th>
            <th scope="col">Part</th>
            <th scope="col">Amount</th>
            <th scope="col" class="each">Price</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="line in result.lines" :key="line.name">
            <td class="use">{{ line.use }}</td>
            <th scope="row">{{ line.name }}</th>
            <td>{{ line.quantity }} {{ line.unit }}</td>
            <td class="each">{{ euros(line.price) }}</td>
            <td>{{ euros(line.total) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.calculator,
.left {
  display: grid;
  gap: 24px;
  align-content: start;
}

.house {
  display: grid;
  gap: 14px;
}

:root:not(.js) .house,
:root.js .example {
  display: none;
}

.slider {
  display: grid;
  grid-template-columns: 1fr auto;
  font-weight: 600;
}

.slider span + span {
  font-variant-numeric: tabular-nums;
}

.slider input {
  grid-column: 1 / -1;
  width: 100%;
  height: 32px;
  margin: 0;
  accent-color: var(--accent-text);
  cursor: pointer;
}

.boxes {
  display: flex;
  flex-wrap: wrap;
  gap: 0 24px;
}

.boxes label {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  font-weight: 600;
  cursor: pointer;
}

.boxes .off {
  color: var(--muted);
  cursor: default;
}

.boxes input {
  width: 22px;
  height: 22px;
  margin: 0;
  accent-color: var(--accent-text);
}

/* The same drawing as in the film on the Electrical work page. */
.board {
  display: block;
  width: 100%;
  overflow: hidden;
}

.box {
  fill: var(--surface);
  stroke: var(--accent);
  stroke-width: 2;
}

.rail {
  stroke: var(--border);
  stroke-width: 8;
}

.free {
  fill: none;
  stroke: var(--border);
  stroke-dasharray: 4 4;
}

.case {
  fill: var(--ink);
}

.dark {
  fill: var(--surface);
}

.lever {
  fill: var(--accent);
}

.board text {
  font-size: 15px;
  font-weight: 600;
  text-anchor: middle;
  fill: var(--bg);
}

/* A breaker that is added drops into its place. */
.breaker {
  animation: drop 0.22s ease-in;
}

@keyframes drop {
  from {
    opacity: 0;
    transform: translateY(-60px);
  }
}

.total {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 0 16px;
  margin: 0;
}

.total output {
  font-size: 1.9rem;
  font-variant-numeric: tabular-nums;
  color: var(--accent-text);
}

.note {
  margin: 8px 0;
  padding: 10px 14px;
  border-left: 4px solid var(--accent);
  background: var(--tint);
}

.list {
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}

.list th,
.list td {
  padding: 9px 0 9px 12px;
  border-bottom: 1px solid var(--border);
  text-align: right;
  white-space: nowrap;
}

.list th:nth-child(-n + 2),
.list .use {
  text-align: left;
}

.list .use {
  padding-left: 0;
  font-size: 0.9rem;
  color: var(--muted);
}

.list thead th {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--muted);
}

.list tbody th {
  font-weight: 500;
  white-space: normal;
}

.list tbody tr:last-child > * {
  border-bottom: 0;
}

@media (max-width: 559.98px) {
  .list {
    font-size: 0.95rem;
  }

  .each {
    display: none;
  }
}

@media (min-width: 900px) {
  .calculator {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
    gap: 48px;
  }
}
</style>
