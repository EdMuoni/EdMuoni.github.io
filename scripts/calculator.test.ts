// The calculator on the Software page must give what the real app gives. The totals below are from the app.

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calculate } from '../src/data/calculator.ts'
import { calculateParts } from '../src/domain/calculator.ts'

const house = { rooms: 5, lights: 12, sockets: 20, cooker: true, soldOut: false }

// Each test runs the callback under its descriptive title and fails if an assertion is wrong.
test('the example house costs what it costs in the app', () => {
  assert.equal(calculate(house).total, 66910)
  assert.equal(calculate({ ...house, rooms: 3, sockets: 10 }).total, 34890)
})

// Compare circuit counts just below and just above the capacity limits.
test('one light or socket too many opens a new circuit', () => {
  // Return only circuit counts so the boundary cases are easy to compare.
  const circuits = (lights: number, sockets: number) =>
    calculate({ ...house, lights, sockets }).circuits.map(({ count }) => count)
  assert.deepEqual(circuits(8, 6), [1, 1, 1])
  assert.deepEqual(circuits(9, 7), [2, 2, 1])
})

// Simulate the missing cooker breaker and check the warning and remaining price.
test('a sold out breaker is named, and its cable stays on the list', () => {
  const { lines, notes, total } = calculate({ ...house, soldOut: true })
  // Select cooker lines and compare their names so the cable must remain on the list.
  assert.deepEqual(lines.filter(({ use }) => use === 'Cooker').map(({ name }) => name), ['NYM-J 3×6 mm²'])
  assert.match(notes.join(), /32 A breaker/)
  assert.equal(total, 65630)
})

// Supply a deliberately incomplete catalogue and verify the result reports missing parts.
test('rules accept an independent catalogue and report missing parts', () => {
  const result = calculateParts(house, [{ kind: 'breaker', size: 10, name: 'test breaker', price: 100 }])
  assert.equal(result.lines[0]?.name, 'test breaker')
  assert.equal(result.lines[0]?.quantity, 2)
  assert.match(result.notes.join(), /no 1.5 mm² cable/)
  assert.match(result.notes.join(), /no enclosure/)
  assert.equal(result.total, 200)
})
