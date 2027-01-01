import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { test } from 'node:test'
import ts from 'typescript'

const src = resolve(import.meta.dirname, '..', 'src')

// Resolve both @/ and relative imports before checking which layer they point to.
function disallowedImports(file: string, text: string, allowed: readonly string[]): string[] {
  const imports = ts.preProcessFile(text, true, true).importedFiles
  // Extract each import name, then keep names whose resolved layer is not permitted.
  return imports.map(({ fileName }) => fileName).filter((name) => {
    const target = name.startsWith('@/') ? resolve(src, name.slice(2)) : name.startsWith('.') ? resolve(dirname(file), name) : null
    if (!target) return true
    const layer = relative(src, target).split(sep)[0]
    return !layer || !allowed.includes(layer)
  })
}

// Each test's title describes the callback's check; assertions fail if that promise is broken.
test('domain and application modules respect layer dependencies', () => {
  for (const [layer, allowed] of [
    ['domain', ['domain']],
    ['application', ['application', 'domain', 'data']],
  ] as const) {
    const directory = join(src, layer)
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      assert.ok(entry.isFile() && entry.name.endsWith('.ts'), `Unexpected entry in ${directory}: ${entry.name}`)
      const file = join(directory, entry.name)
      assert.deepEqual(disallowedImports(file, readFileSync(file, 'utf8'), allowed), [], `Invalid dependency in ${file}`)
    }
  }
})

// Give the layer checker two forbidden example imports and verify that it reports both.
test('layer check catches imports into the UI and data from domain', () => {
  const file = join(src, 'domain', 'example.ts')
  const text = "import { x } from '../data/projects.ts'; export { y } from '@/views/example';"
  assert.deepEqual(disallowedImports(file, text, ['domain']), ['../data/projects.ts', '@/views/example'])
})
