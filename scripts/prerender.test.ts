import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

const page = (slug: string) => readFileSync(join(import.meta.dirname, '..', 'dist', 'projects', slug, 'index.html'), 'utf8')

test('the ShopTARge24 page contains the architecture without JavaScript', () => {
  const html = page('shop-targe24')
  assert.match(html, /How a request moves through the app/)
  assert.match(html, /KindergartensController/)
  assert.match(html, /KindergartenServices/)
  assert.match(html, /SQL Server/)
  assert.match(html, /The list is read directly from the database context/)
})

test('a project without architecture does not show the diagram', () => {
  assert.doesNotMatch(page('bicycle-website'), /How a request moves through the app/)
})
