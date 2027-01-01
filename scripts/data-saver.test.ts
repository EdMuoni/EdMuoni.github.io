import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dataSaverEnabled } from '../src/composables/dataSaver.ts'

// The callback checks enabled, disabled and unavailable browser settings against the expected result.
test('data saver is enabled only when the browser requests it', () => {
  assert.equal(dataSaverEnabled({ connection: { saveData: true } }), true)
  assert.equal(dataSaverEnabled({ connection: { saveData: false } }), false)
  assert.equal(dataSaverEnabled({ connection: {} }), false)
  assert.equal(dataSaverEnabled({}), false)
})
