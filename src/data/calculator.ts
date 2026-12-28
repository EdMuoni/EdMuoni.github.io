// The calculator from my thesis, in TypeScript: the same rules and the same example products.
// The original is CalculatorServices.cs in the thesis repository (its link is in projects.ts).

export interface House {
  rooms: number
  lights: number
  sockets: number
  cooker: boolean
  /** The shop has no 32 A breaker left. */
  soldOut: boolean
}

interface Part {
  kind: 'breaker' | 'cable' | 'enclosure' | 'rcd'
  /** Amperes for a breaker, mm² for a cable. */
  size?: number
  name: string
  /** In cents, so the sums stay exact. */
  price: number
}

export interface Line {
  /** What it is for. */
  use: 'Lights' | 'Sockets' | 'Cooker' | 'Panel'
  name: string
  quantity: number
  unit: 'pcs' | 'm'
  price: number
  total: number
}

const catalogue: Part[] = [
  { kind: 'breaker', size: 10, name: 'ABB S201-B10', price: 850 },
  { kind: 'breaker', size: 10, name: 'Schneider Easy9 B10A', price: 790 },
  { kind: 'breaker', size: 16, name: 'ABB S201-B16', price: 920 },
  { kind: 'breaker', size: 16, name: 'Schneider Easy9 B16A', price: 850 },
  { kind: 'breaker', size: 32, name: 'ABB S201-B32', price: 1280 },
  { kind: 'cable', size: 1.5, name: 'NYM-J 3×1.5 mm²', price: 120 },
  { kind: 'cable', size: 2.5, name: 'NYM-J 3×2.5 mm²', price: 185 },
  { kind: 'cable', size: 6, name: 'NYM-J 3×6 mm²', price: 360 },
  { kind: 'enclosure', name: 'ABB Mistral41F, 12\u00a0modules', price: 2850 },
  { kind: 'rcd', name: 'ABB F202 RCD, 40\u00a0A', price: 4200 },
]

/** How many circuits a house needs, and the breaker and cable each kind takes. */
const rules = [
  { use: 'Lights', circuits: (house: House) => Math.ceil(house.lights / 8), amperes: 10, mm2: 1.5 },
  { use: 'Sockets', circuits: (house: House) => Math.ceil(house.sockets / 6), amperes: 16, mm2: 2.5 },
  { use: 'Cooker', circuits: (house: House) => (house.cooker ? 1 : 0), amperes: 32, mm2: 6 },
] as const

/** An estimate, not a calculation: 8 m of cable per room for every circuit. */
const METRES_PER_ROOM = 8

const inStock = (part: Part, house: House) => !(house.soldOut && part.kind === 'breaker' && part.size === 32)

const cheapest = (house: House, kind: Part['kind'], size?: number) =>
  catalogue
    .filter((part) => part.kind === kind && part.size === size && inStock(part, house))
    .sort((a, b) => a.price - b.price)[0]

/** The circuits a house needs, the priced list for them, and a note for every part that is not to be had. */
export function calculate(house: House) {
  const lines: Line[] = []
  const notes: string[] = []

  // A missing part is named. Leaving it out in silence would make the total look complete.
  function add(use: Line['use'], what: string, part: Part | undefined, quantity: number, unit: Line['unit']) {
    if (part) lines.push({ use, name: part.name, quantity, unit, price: part.price, total: part.price * quantity })
    else notes.push(`${use}: no ${what} in stock. It is missing from this list and from the total.`)
  }

  const circuits = rules
    .map((rule) => ({ ...rule, count: rule.circuits(house) }))
    .filter((rule) => rule.count > 0)
    .map(({ use, amperes, mm2, count }) => {
      const breaker = cheapest(house, 'breaker', amperes)
      add(use, `${amperes} A breaker`, breaker, count, 'pcs')
      add(use, `${mm2} mm² cable`, cheapest(house, 'cable', mm2), count * house.rooms * METRES_PER_ROOM, 'm')
      return { use, count, code: `B${amperes}`, breaker: !!breaker }
    })

  // Every panel gets one of each.
  add('Panel', 'enclosure', cheapest(house, 'enclosure'), 1, 'pcs')
  add('Panel', 'residual-current device', cheapest(house, 'rcd'), 1, 'pcs')

  return { circuits, lines, notes, total: lines.reduce((sum, { total }) => sum + total, 0) }
}

export type Result = ReturnType<typeof calculate>

export const euros = (cents: number) => `${(cents / 100).toFixed(2).replace('.', ',')} €`
