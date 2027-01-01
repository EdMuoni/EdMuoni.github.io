import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { checkLinks } from './check-links.ts'

// Give each link test its own temporary site and remove it even if the test fails.
function fixture(run: (dist: string) => void) {
  const dist = mkdtempSync(join(tmpdir(), 'portfolio-links-'))
  try {
    mkdirSync(join(dist, 'school'))
    mkdirSync(join(dist, 'img'))
    writeFileSync(join(dist, 'school', 'index.html'), '<h1 id="course">Course</h1>')
    writeFileSync(join(dist, 'img', 'one.png'), 'image')
    writeFileSync(join(dist, 'img', 'two.png'), 'image')
    run(dist)
  } finally {
    rmSync(dist, { recursive: true, force: true })
  }
}

// The title of each test describes what its callback sets up and checks.
test('accepts existing routes, anchors, relative files, srcsets and outside links', () => {
  // Create a page with valid examples inside the temporary site supplied by the fixture.
  fixture((dist) => {
    writeFileSync(join(dist, 'index.html'), `
      <a href="/school#course">course</a><a href="https://example.com/missing">outside</a>
      <a href="mailto:test@example.com">email</a><img src="img/one.png?size=2">
      <picture><source srcset="/img/one.png 1x, /img/two.png 2x"><img src="data:image/png;base64,abc"></picture>
      <a href="https://edmuoni.github.io/school/?a=1&amp;b=2#course">same site</a>
      <a href="https://edmuoni.github.io/Candy_Crush/">separate project</a>
    `)
    // Run the checker on this site; it must finish without throwing an error.
    assert.doesNotThrow(() => checkLinks(dist, 'https://edmuoni.github.io'))
  })
})

// Put several broken references into a temporary site and require the checker to report all of them.
test('rejects broken internal links, anchors, images and srcset candidates', () => {
  // The fixture supplies the temporary output folder used by the checker.
  fixture((dist) => {
    writeFileSync(join(dist, 'index.html'), `
      <a href="/missing">missing</a><a href="/school#absent">anchor</a>
      <a href="/Candy_Crush/missing">not an exception</a>
      <img src="/img/missing.png"><img src="/img/ONE.png">
      <source srcset="/img/one.png 1x, /img/missing-2.png 2x">
    `)
    // Run the checker expecting an error, then inspect its message for every planted problem.
    assert.throws(() => checkLinks(dist, 'https://edmuoni.github.io'), (error: Error) => {
      assert.match(error.message, /missing link "\/missing"/)
      assert.match(error.message, /missing anchor "\/school#absent"/)
      assert.match(error.message, /missing link "\/Candy_Crush\/missing"/)
      assert.match(error.message, /missing image "\/img\/missing.png"/)
      assert.match(error.message, /missing image "\/img\/ONE.png"/)
      assert.match(error.message, /missing image "\/img\/missing-2.png"/)
      return true
    })
  })
})

// Check both a video's own file and poster, plus audio and nested media sources.
test('rejects missing local media and accepts files that exist', () => {
  fixture((dist) => {
    writeFileSync(join(dist, 'index.html'), '<video src="/missing.mp4" poster="/missing.jpg"><source src="/missing.webm"></video><audio src="/missing.mp3"></audio>')
    assert.throws(() => checkLinks(dist, 'https://edmuoni.github.io'), (error: Error) => {
      for (const name of ['missing.mp4', 'missing.jpg', 'missing.webm', 'missing.mp3']) assert.ok(error.message.includes(name), name)
      return true
    })
    for (const name of ['missing.mp4', 'missing.jpg', 'missing.webm', 'missing.mp3']) writeFileSync(join(dist, name), 'fixture')
    assert.doesNotThrow(() => checkLinks(dist, 'https://edmuoni.github.io'))
  })
})

// Build a temporary page with malformed addresses and require both errors in the report.
test('rejects invalid URLs and invalid percent-encoding', () => {
  // Use an isolated temporary site so the malformed links cannot affect other tests.
  fixture((dist) => {
    writeFileSync(join(dist, 'index.html'), '<a href="http://[">bad</a><a href="/%zz">bad encoding</a>')
    // Run the checker expecting an error, then check its message for both failure types.
    assert.throws(() => checkLinks(dist, 'https://edmuoni.github.io'), (error: Error) => {
      assert.match(error.message, /invalid link/)
      assert.match(error.message, /invalid encoding/)
      return true
    })
  })
})
