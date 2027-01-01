export interface House {
  rooms: number
  lights: number
  sockets: number
  cooker: boolean
  soldOut: boolean
}

export interface Part {
  kind: 'breaker' | 'cable' | 'enclosure' | 'rcd'
  size?: number
  name: string
  /** Prices are in cents, so totals do not accumulate decimal rounding errors. */
  price: number
}

export interface Line {
  use: 'Lights' | 'Sockets' | 'Cooker' | 'Panel'
  name: string
  quantity: number
  unit: 'pcs' | 'm'
  price: number
  total: number
}

const rules = [
  // Round up because even one extra light needs another circuit in this example.
  { use: 'Lights', circuits: (house: House) => Math.ceil(house.lights / 8), amperes: 10, mm2: 1.5 },
  // Socket circuits have the same rounding rule, but hold up to six sockets each.
  { use: 'Sockets', circuits: (house: House) => Math.ceil(house.sockets / 6), amperes: 16, mm2: 2.5 },
  // Add a dedicated cooker circuit only when the house has an electric cooker.
  { use: 'Cooker', circuits: (house: House) => (house.cooker ? 1 : 0), amperes: 32, mm2: 6 },
] as const

// An estimate, not an electrical design: each circuit gets eight metres of cable per room.
const METRES_PER_ROOM = 8

/** Turn a house and a product catalogue into circuits, priced lines and missing-stock notes. */
export function calculateParts(house: House, catalogue: readonly Part[]) {
  const lines: Line[] = []
  const notes: string[] = []
  // Find the least expensive matching part, excluding the simulated sold-out cooker breaker.
  // Filter makes a new list: sorting it does not change the original catalogue's order.
  const cheapest = (kind: Part['kind'], size?: number) =>
    catalogue
      // Keep parts of the requested type and size, except the simulated unavailable breaker.
      .filter((part) => part.kind === kind && part.size === size && !(house.soldOut && part.kind === 'breaker' && part.size === 32))
      // Sort from lowest price to highest so the first remaining part is the cheapest.
      .sort((a, b) => a.price - b.price)[0]

  // A missing item needs a warning; otherwise the total would look complete when it is not.
  function add(use: Line['use'], what: string, part: Part | undefined, quantity: number, unit: Line['unit']) {
    if (part) lines.push({ use, name: part.name, quantity, unit, price: part.price, total: part.price * quantity })
    else notes.push(`${use}: no ${what} in stock. It is missing from this list and from the total.`)
  }

  const circuits = rules
    // Calculate how many circuits the house needs under each rule.
    .map((rule) => ({ ...rule, count: rule.circuits(house) }))
    // Leave out rules that need no circuits, such as a cooker that is not present.
    .filter((rule) => rule.count > 0)
    // For each remaining rule, add its breaker and cable and describe its circuit group.
    .map(({ use, amperes, mm2, count }) => {
      const breaker = cheapest('breaker', amperes)
      add(use, `${amperes} A breaker`, breaker, count, 'pcs')
      add(use, `${mm2} mm² cable`, cheapest('cable', mm2), count * house.rooms * METRES_PER_ROOM, 'm')
      return { use, count, code: `B${amperes}`, breaker: !!breaker }
    })

  add('Panel', 'enclosure', cheapest('enclosure'), 1, 'pcs')
  add('Panel', 'residual-current device', cheapest('rcd'), 1, 'pcs')
  // Add each line's price to an initial zero; missing parts are mentioned in notes, not the total.
  return { circuits, lines, notes, total: lines.reduce((sum, { total }) => sum + total, 0) }
}

export type Result = ReturnType<typeof calculateParts>
