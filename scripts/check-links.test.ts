import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { checkLinks } from './check-links.ts'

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

test('accepts existing routes, anchors, relative files, srcsets and outside links', () => {
  fixture((dist) => {
    writeFileSync(join(dist, 'index.html'), `
      <a href="/school#course">course</a><a href="https://example.com/missing">outside</a>
      <a href="mailto:test@example.com">email</a><img src="img/one.png?size=2">
      <picture><source srcset="/img/one.png 1x, /img/two.png 2x"><img src="data:image/png;base64,abc"></picture>
      <a href="https://edmuoni.github.io/school/?a=1&amp;b=2#course">same site</a>
      <a href="https://edmuoni.github.io/Candy_Crush/">separate project</a>
    `)
    assert.doesNotThrow(() => checkLinks(dist, 'https://edmuoni.github.io'))
  })
})

test('rejects broken internal links, anchors, images and srcset candidates', () => {
  fixture((dist) => {
    writeFileSync(join(dist, 'index.html'), `
      <a href="/missing">missing</a><a href="/school#absent">anchor</a>
      <a href="/Candy_Crush/missing">not an exception</a>
      <img src="/img/missing.png"><img src="/img/ONE.png">
      <source srcset="/img/one.png 1x, /img/missing-2.png 2x">
    `)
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

test('rejects invalid URLs and invalid percent-encoding', () => {
  fixture((dist) => {
    writeFileSync(join(dist, 'index.html'), '<a href="http://[">bad</a><a href="/%zz">bad encoding</a>')
    assert.throws(() => checkLinks(dist, 'https://edmuoni.github.io'), (error: Error) => {
      assert.match(error.message, /invalid link/)
      assert.match(error.message, /invalid encoding/)
      return true
    })
  })
})
