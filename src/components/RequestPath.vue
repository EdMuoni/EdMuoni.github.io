<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePauseOffscreen } from '@/composables/useMotion'
import { euros, type House, type Result } from '@/application/calculator'

// The architecture, told as the way of one request through VoltVibe. The names are the real classes, the
// numbers are the visitor's own house.
const props = defineProps<{ house: House; result: Result }>()

const path = ref<HTMLElement | null>(null)
usePauseOffscreen(path)

// No-break spaces: a number stays on one line with what it counts.
const count = (n: number, one: string) => `${n}\u00a0${one}${n === 1 ? '' : 's'}`
const kinds = { Lights: 'for\u00a0lights', Sockets: 'for\u00a0sockets', Cooker: 'for\u00a0the\u00a0cooker' }

// Fill each architecture step with the current house and calculator result.
const steps = computed(() => {
  const { house, result } = props
  return [
    {
      where: 'Browser',
      what: 'The form',
      value: [count(house.rooms, 'room'), count(house.lights, 'light'), count(house.sockets, 'socket'), house.cooker && 'a\u00a0cooker']
        .filter(Boolean)
        .join(', '),
      text: 'You press the button, and the form goes to the server.',
    },
    {
      where: 'Web',
      what: 'CalculatorController',
      value: 'POST /Calculator',
      text: 'Refuses a form that didn’t come from this site. Then it checks the numbers. If one isn’t allowed, you get the form back with a message.',
    },
    {
      where: 'Services',
      what: 'CalculatorServices',
      // Describe each circuit group, then join the descriptions into one readable line.
      value: result.circuits.map((c) => `${c.count}\u00a0${kinds[c.use]}`).join(', '),
      text: 'Works out the circuits. One takes up to 8 lights or 6 sockets, and a cooker gets its own.',
    },
    {
      where: 'Data',
      what: 'EF Core and SQL Server',
      // Show each group's breaker count, or mark its breaker as sold out.
      value: result.circuits.map((c) => (c.breaker ? `${c.count}\u00a0×\u00a0${c.code}` : `${c.code}\u00a0sold\u00a0out`)).join(', '),
      text: 'Finds the cheapest breaker and cable in stock that fit each circuit, and saves the calculation.',
    },
    {
      where: 'Browser',
      what: 'The list',
      value: euros(result.total),
      text: 'If a part is sold out or there isn’t enough of it, a note above the list says so.',
    },
  ]
})
</script>

<template>
  <div ref="path">
    <ol class="path">
      <li v-for="step in steps" :key="step.what">
        <p class="where">{{ step.where }}</p>
        <h3>{{ step.what }}</h3>
        <p class="value">{{ step.value }}</p>
        <p class="text">{{ step.text }}</p>
      </li>
    </ol>
    <ul class="beside">
      <li>
        <strong>Core</strong> holds the data types and interfaces the other parts share. It refers to no other
        project.
      </li>
      <li>
        <strong>Tests</strong> check the calculator on its own. They also start the whole app and send it real
        requests. GitHub runs them on every push.
      </li>
      <li>
        <strong>What I’d change:</strong> the 8 and the 6 are written into the code. They belong in the
        database, next to the breaker and cable sizes.
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* A wire from step to step, with a dot of current running along it. Phones: down the left side. */
.path {
  position: relative;
  overflow: clip;
  list-style: none;
  margin: 32px 0 0;
  padding: 0;
  display: grid;
  gap: 28px;
}

.path::before {
  content: '';
  position: absolute;
  left: 9px;
  top: 10px;
  bottom: 0;
  width: 2px;
  background: var(--accent);
}

/* As long as the wire, so moving it by its own length takes the dot from end to end. */
.path::after {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 20px;
  background: radial-gradient(#fff 28%, rgb(255 255 255 / 0.35) 32%, transparent 68%) top / 20px 20px no-repeat;
  animation: run-down 7s linear infinite;
}

.path li {
  position: relative;
  padding-left: 40px;
}

/* The terminal each step hangs on. */
.path li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 20px;
  height: 20px;
  border: 2px solid var(--accent);
  border-radius: 50%;
  background: var(--deep);
}

.where {
  margin: 0 0 4px;
  font-size: 0.9rem;
  line-height: 20px;
  color: var(--muted);
}

.path h3 {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 1.05rem;
}

.value {
  margin: 0 0 6px;
  font-variant-numeric: tabular-nums;
  color: var(--accent-text);
}

.text {
  margin: 0;
  font-size: 0.97rem;
  color: var(--muted);
}

.beside {
  list-style: none;
  margin: 36px 0 0;
  padding: 0;
  display: grid;
  gap: 14px;
}

.beside li {
  padding: 16px 20px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--muted);
}

.beside strong {
  color: var(--ink);
}

@keyframes run-down {
  to {
    transform: translateY(100%);
  }
}

@keyframes run-across {
  to {
    transform: translateX(100%);
  }
}

@media (min-width: 860px) {
  .beside {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* Wide screens: the wire runs across, over the steps. */
@media (min-width: 1000px) {
  .path {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 24px;
  }

  .path li {
    padding: 36px 0 0;
  }

  .path::before {
    right: 0;
    bottom: auto;
    top: 9px;
    width: auto;
    height: 2px;
  }

  .path::after {
    inset: 0 0 auto;
    width: auto;
    height: 20px;
    background-position: left;
    animation-name: run-across;
  }
}

/* Animations off: no dot. */
:root[data-motion='reduced'] .path::after,
:root:not(.js) .path::after {
  display: none;
}
</style>
