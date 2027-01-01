import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { stripPhotos } from '../src/data/photos.ts'

// Read the generated HTML for a project by its address, without starting a browser.
const page = (slug: string) => readFileSync(join(import.meta.dirname, '..', 'dist', 'projects', slug, 'index.html'), 'utf8')

// Each named test runs its callback against generated HTML and fails if an assertion does not hold.
test('the ShopTARge24 page contains the architecture without JavaScript', () => {
  const html = page('shop-targe24')
  assert.match(html, /How a request moves through the app/)
  assert.match(html, /KindergartensController/)
  assert.match(html, /KindergartenServices/)
  assert.match(html, /SQL Server/)
  assert.match(html, /The list is read directly from the database context/)
})

// Read a different project and ensure the architecture section is absent.
test('a project without architecture does not show the diagram', () => {
  assert.doesNotMatch(page('bicycle-website'), /How a request moves through the app/)
})

// Inspect the saved HTML for each affected page and count its shared decorative icons.
test('shared decorative icons render on every affected page without JavaScript', () => {
  const dist = join(import.meta.dirname, '..', 'dist')
  // Read a generated page at the requested path.
  const html = (path: string) => readFileSync(join(dist, path, 'index.html'), 'utf8')
  // Extract decorative SVGs with the requested CSS class for the assertions below.
  const icons = (content: string, name: string) =>
    [...content.matchAll(new RegExp(`<svg\\b(?=[^>]*class="(?:[^"]* )?${name}(?: [^"]*)?")(?=[^>]*aria-hidden="true")[^>]*>[\\s\\S]*?<\\/svg>`, 'g'))].map(([svg]) => svg)

  const roles = icons(readFileSync(join(dist, 'index.html'), 'utf8'), 'icon')
  assert.equal(roles.length, 3)
  // Count normalized drawing paths in each role icon to preserve its hover animation.
  assert.deepEqual(roles.map((icon) => (icon.match(/pathLength="1"/g) ?? []).length), [3, 3, 2])
  assert.equal(icons(html('school'), 'course-icon').length, 14)
  assert.equal(icons(html('what-i-bring'), 'badge').length, 3)
  assert.equal(icons(html('what-i-bring'), 'hobby-icon').length, 5)
  assert.ok(icons(page('voltvibe'), 'tile-icon').length > 0)
})

// Check both language labels, the IT link and the PDF signatures in the generated site.
test('electrical page offers separate labelled electrician CVs and retains the IT CV', () => {
  const dist = join(import.meta.dirname, '..', 'dist')
  const html = readFileSync(join(dist, 'electrical-work', 'index.html'), 'utf8')
  assert.match(html, /href="\/Edgar_Muoni_Elektrik_ET\.pdf"[^>]*download[^>]*>Elektriku CV \(eesti keeles\)/)
  assert.match(html, /href="\/Edgar_Muoni_Electrician_EN\.pdf"[^>]*download[^>]*>Electrician CV \(English\)/)
  assert.match(html, /href="\/Edgar_Muoni_CV\.pdf"[^>]*download[^>]*>Download my IT CV/)
  for (const file of ['Edgar_Muoni_Elektrik_ET.pdf', 'Edgar_Muoni_Electrician_EN.pdf', 'Edgar_Muoni_CV.pdf']) {
    assert.equal(readFileSync(join(dist, file)).subarray(0, 5).toString(), '%PDF-')
  }
})

// Check the removed image and text stay out of the generated page while the five remaining images appear.
test('electrical photo strip does not show the author credits or stock-photo sentence', () => {
  const html = readFileSync(join(import.meta.dirname, '..', 'dist', 'electrical-work', 'index.html'), 'utf8')
  assert.doesNotMatch(html, /strip-credit|My own photos are close-ups|these six are stock photos|strip-socket-wiring/)
  assert.equal(existsSync(join(import.meta.dirname, '..', 'dist', 'img', 'photos', 'strip-socket-wiring.jpg')), false)
  assert.equal(stripPhotos.length, 5)
  for (const photo of stripPhotos) {
    assert.ok(html.includes(`src="${photo.file}"`), `Missing strip photo: ${photo.file}`)
    assert.ok(!html.includes(photo.author), `Visible strip author: ${photo.author}`)
  }
})
