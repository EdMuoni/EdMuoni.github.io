// The calculator on the Software page must give what the real app gives. The totals below are from the app.

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calculate } from '../src/data/calculator.ts'

const house = { rooms: 5, lights: 12, sockets: 20, cooker: true, soldOut: false }

test('the example house costs what it costs in the app', () => {
  assert.equal(calculate(house).total, 66910)
  assert.equal(calculate({ ...house, rooms: 3, sockets: 10 }).total, 34890)
})

test('one light or socket too many opens a new circuit', () => {
  const circuits = (lights: number, sockets: number) =>
    calculate({ ...house, lights, sockets }).circuits.map(({ count }) => count)
  assert.deepEqual(circuits(8, 6), [1, 1, 1])
  assert.deepEqual(circuits(9, 7), [2, 2, 1])
})

test('a sold out breaker is named, and its cable stays on the list', () => {
  const { lines, notes, total } = calculate({ ...house, soldOut: true })
  assert.deepEqual(lines.filter(({ use }) => use === 'Cooker').map(({ name }) => name), ['NYM-J 3×6 mm²'])
  assert.match(notes.join(), /32 A breaker/)
  assert.equal(total, 65630)
})
