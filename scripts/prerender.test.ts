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

// The featured order and the full engineering stories must exist in the static HTML too.
test('featured projects and expandable engineering stories render without JavaScript', () => {
  const dist = join(import.meta.dirname, '..', 'dist')
  const home = readFileSync(join(dist, 'index.html'), 'utf8')
  const featured = home.match(/<ul class="featured"[\s\S]*?<\/ul>/)?.[0]
  assert.ok(featured)
  const paths = [...featured.matchAll(/href="([^"]+)"/g)].map((match) => match[1])
  assert.deepEqual(paths, ['/projects/voltvibe', '/projects/defence-forces-internship', '/projects/bill-watcher', '/projects/achiral-nurse-assistant'])
  assert.match(featured, /not online yet/)
  assert.match(featured, /no customer screens yet/)
  assert.match(featured, /fictitious patients/)
  assert.equal((featured.match(/Illustrative photo/g) ?? []).length, 2)
  assert.match(featured, /Early plan/)
  assert.match(page('voltvibe'), /href="\/projects\/panel-calculator-thesis"/)
  assert.equal((home.match(/Hi, I’m Ohm\. Named after the unit/g) ?? []).length, 2) // One sizing attribute and one visible greeting.
  const software = readFileSync(join(dist, 'software', 'index.html'), 'utf8')
  assert.match(software, /Read the story/)
  assert.match(software, /What went wrong/)
  assert.match(software, /This is an estimate, not an electrical design/)
})

// The project overviews state what is known, without implying completed work or real patient records.
test('featured case studies render role and status without JavaScript', () => {
  const expected = [
    ['voltvibe', 'Local only; not online yet', 'Solo developer'],
    ['defence-forces-internship', 'Internal project', 'Full-stack intern in a team'],
    ['bill-watcher', 'In development; no customer screens yet', 'Solo developer'],
    ['achiral-nurse-assistant', 'Prototype; fictitious patient records', 'Intern; built the prototype'],
  ]
  for (const [slug, status, role] of expected) {
    const html = page(slug!)
    assert.ok(html.includes(status!), `${slug}: missing status`)
    assert.ok(html.includes(role!), `${slug}: missing role`)
    assert.match(html, /<dt\b[^>]*>Status<\/dt>/)
    assert.match(html, /<dt\b[^>]*>My role<\/dt>/)
  }
  assert.match(page('bill-watcher'), /sign-in page and the e-mail/)
  assert.match(page('achiral-nurse-assistant'), /permission check, the messages to staff and the audit log in it were not built/)
  const kolt = page('defence-forces-internship')
  assert.match(kolt, /Stopping the action from running twice/)
  assert.match(kolt, /generic explanation, not a diagram of the internal application/)
  assert.match(kolt, /A Playwright test checks the race condition/)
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
