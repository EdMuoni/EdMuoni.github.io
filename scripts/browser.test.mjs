import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'

let server
let browser
let base

// Serve the already-built site on a free local port, then open a real browser.
before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: false } })
  const address = server.httpServer.address()
  if (!address || typeof address === 'string') throw new Error('Could not find the preview server address')
  base = `http://127.0.0.1:${address.port}`
  browser = await chromium.launch(process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {})
})

// Release the browser and listening socket even if an assertion fails.
after(async () => {
  await browser?.close()
  await new Promise((resolve, reject) => server?.httpServer.close((error) => error ? reject(error) : resolve()))
})

// A fresh browser context keeps preferences and page state from leaking between tests.
async function withPage(options, run) {
  const context = await browser.newContext(options)
  try {
    await run(await context.newPage(), context)
  } finally {
    await context.close()
  }
}

// Route guards must also run when only the project slug changes.
test('unknown project after a valid project shows 404 without losing its URL', async () => {
  await withPage({ reducedMotion: 'reduce' }, async (page) => {
    await page.goto(`${base}/projects/voltvibe/`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.querySelector('#app').__vue_app__.config.globalProperties.$router.push('/projects/does-not-exist?from=test#part'))
    await page.getByRole('heading', { name: 'This page does not exist' }).waitFor()
    assert.equal(new URL(page.url()).pathname, '/projects/does-not-exist')
    assert.equal(new URL(page.url()).search, '?from=test')
    assert.equal(new URL(page.url()).hash, '#part')
  })
})

// A manual choice still wins over later device changes when browser storage is blocked.
test('manual motion choice survives system changes without storage', async () => {
  await withPage({ reducedMotion: 'no-preference' }, async (page) => {
    await page.addInitScript(() => {
      Storage.prototype.getItem = () => { throw new Error('storage blocked') }
      Storage.prototype.setItem = () => { throw new Error('storage blocked') }
    })
    await page.goto(`${base}/`, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Turn animations off' }).click()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForTimeout(150)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForTimeout(150)
    assert.equal(await page.locator('html').getAttribute('data-motion'), 'reduced')
  })
})

// Older browsers without IntersectionObserver must still show usable static content.
test('missing IntersectionObserver leaves a still mascot and finished film without errors', async () => {
  await withPage({}, async (page) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
    await page.addInitScript(() => { delete window.IntersectionObserver })
    await page.goto(`${base}/`, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('.ohm img').count(), 1)
    await page.goto(`${base}/electrical-work/`, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('.film').getAttribute('data-state'), 'end')
    await page.getByRole('button', { name: 'Turn animations off' }).click()
    await page.getByRole('button', { name: 'Turn animations on' }).click()
    assert.equal(await page.locator('.film').getAttribute('data-state'), 'end')
    assert.deepEqual(errors, [])
  })
})

// The video follows viewport changes in both directions without requiring a reload.
test('backdrop video follows the screen width', async () => {
  await withPage({ viewport: { width: 800, height: 900 }, reducedMotion: 'no-preference' }, async (page) => {
    await page.goto(`${base}/`, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('.backdrop video').count(), 0)
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.locator('.backdrop video').first().waitFor({ state: 'attached' })
    await page.setViewportSize({ width: 800, height: 900 })
    await page.waitForFunction(() => document.querySelectorAll('.backdrop video').length === 0)
  })
})

// The compact home still exposes each project and the mascot when JavaScript is unavailable.
test('featured work, mascot and disclosures remain usable without JavaScript', async () => {
  await withPage({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } }, async (page) => {
    await page.goto(`${base}/`, { waitUntil: 'load' })
    const links = page.locator('.featured a')
    assert.deepEqual(await links.locator('strong').allTextContents(), ['VoltVibe', 'KOLT-chat', 'Bill Watcher', 'aChiral Nurse Assistant'])
    assert.deepEqual(await links.locator('small').allTextContents(), ['Illustrative photo', 'Illustrative photo', 'Early plan'])
    assert.equal(await links.locator('img:visible').count(), 4)
    assert.equal(await page.getByText('Hi, I’m Ohm. Named after the unit, like any electrician’s dog should be.', { exact: true }).count(), 1)
    const words = await page.locator('main').evaluate((main) => main.innerText.trim().split(/\s+/).length)
    assert.ok(words <= 200, `Initial homepage has ${words} words, expected at most 200`)
    await page.getByText('More about what I do', { exact: true }).click()
    assert.equal(await page.getByRole('link', { name: 'See the nurse assistant' }).isVisible(), true)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true)
    await page.goto(`${base}/software/`, { waitUntil: 'load' })
    assert.equal(await page.locator('.problem-project').count(), 4)
    const first = page.locator('.problems > li').first()
    await first.getByText('Read the story', { exact: true }).click()
    assert.equal(await first.getByText('What went wrong', { exact: true }).isVisible(), true)
    assert.equal(await page.getByText(/This is an estimate, not an electrical design/).isVisible(), true)
    await page.goto(`${base}/projects/voltvibe/`, { waitUntil: 'load' })
    assert.equal(await page.getByRole('link', { name: 'See the thesis that started VoltVibe' }).getAttribute('href'), '/projects/panel-calculator-thesis')
    assert.equal(await page.getByText(/Right now it only runs on my computer/).count(), 1)
    await page.goto(`${base}/school/`, { waitUntil: 'load' })
    assert.ok(await page.locator('a[href="/projects/bicycle-website"]').count() > 0)
    assert.ok(await page.locator('a[href="/projects/space-invaders"]').count() > 0)
  })
})

// Menu labels, keyboard escape and the contact link work without losing focus or changing routes.
test('navigation is usable by keyboard on the phone and contact stays on the current page', async () => {
  await withPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }, async (page) => {
    await page.goto(`${base}/projects/voltvibe/`, { waitUntil: 'networkidle' })
    const menu = page.locator('.menu summary')
    await menu.focus()
    await page.keyboard.press('Enter')
    const nav = page.getByRole('navigation', { name: 'Pages' })
    assert.deepEqual(await nav.locator('a').allTextContents(), ['Home', 'Projects', 'Experience & skills', 'School projects', 'Electrical', 'Contact'])
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.menu').evaluate((element) => element.open), false)
    assert.equal(await menu.evaluate((element) => document.activeElement === element), true)
    await menu.click()
    await nav.getByRole('link', { name: 'Contact' }).click()
    await page.waitForURL(/\/projects\/voltvibe\/#contact$/)
    assert.equal(await page.locator('#contact').count(), 1)
    assert.equal(await page.locator('#contact').evaluate((element) => document.activeElement === element), true)
    assert.equal(await page.locator('.menu').evaluate((element) => element.open), false)
    await page.goto(`${base}/404.html`, { waitUntil: 'networkidle' })
    await menu.click()
    assert.equal(await nav.getByRole('link', { name: 'Contact' }).getAttribute('href'), '/#contact')
  })
})

// Check card layout, loaded pictures and keyboard navigation at each requested screen width.
test('featured cards fit, load and link correctly across screen sizes', async () => {
  await withPage({ reducedMotion: 'reduce', colorScheme: 'dark' }, async (page) => {
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`${base}/`, { waitUntil: 'networkidle' })
      const links = page.locator('.featured a')
      for (const link of await links.all()) {
        await link.scrollIntoViewIfNeeded()
        const image = link.locator('img:visible')
        await image.waitFor({ state: 'visible' })
        await page.waitForFunction((img) => img.complete && img.naturalWidth > 0, await image.elementHandle())
        assert.equal(await link.evaluate((element) => element.scrollWidth <= element.clientWidth), true, `Card overflows at ${width}px`)
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Page overflows at ${width}px`)
    }
    const first = page.locator('.featured a').first()
    await first.focus()
    await page.keyboard.press('Enter')
    await page.getByRole('heading', { name: 'VoltVibe', level: 1 }).waitFor()
    assert.equal(new URL(page.url()).pathname.replace(/\/$/, ''), '/projects/voltvibe')
  })
})

// A clicked message is announced, while the initial readable greeting is not duplicated.
test('mascot exposes its greeting and announces a requested message', async () => {
  await withPage({ reducedMotion: 'reduce' }, async (page) => {
    await page.goto(`${base}/`, { waitUntil: 'networkidle' })
    const bubble = page.locator('.bubble')
    assert.equal(await bubble.locator('.said').getAttribute('aria-hidden'), null)
    assert.equal(await bubble.locator('[aria-live]').textContent(), '')
    const before = await bubble.locator('.said').textContent()
    await page.getByRole('button', { name: 'Ohm: say something else' }).click()
    await page.waitForFunction(() => document.querySelector('.bubble [aria-live]').textContent.length > 0)
    assert.notEqual(await bubble.locator('.said').textContent(), before)
    assert.equal(await bubble.locator('[aria-live]').textContent(), await bubble.locator('.said').textContent())
    await page.getByRole('button', { name: 'Hide Ohm’s message' }).click()
    const show = page.getByRole('button', { name: 'Show Ohm’s message' })
    assert.equal(await show.evaluate((element) => document.activeElement === element), true)
    await page.keyboard.press('Enter')
    assert.equal(await bubble.locator('.said').isVisible(), true)
  })
})

// Autoplay begins only when half the recording is visible, and pauses below that threshold.
test('recording waits until half is visible', async () => {
  await withPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'no-preference' }, async (page) => {
    await page.addInitScript(() => {
      const NativeObserver = window.IntersectionObserver
      window.IntersectionObserver = class extends NativeObserver {
        constructor(callback, options) {
          super(callback, options)
          this.callback = callback
        }
        observe(element) {
          if (element.matches('video[controls]')) {
            window.sendVideoVisibility = (ratio) => this.callback([{ target: element, isIntersecting: ratio > 0, intersectionRatio: ratio }], this)
          } else super.observe(element)
        }
      }
    })
    await page.goto(`${base}/software/`, { waitUntil: 'networkidle' })
    await page.waitForFunction(() => typeof window.sendVideoVisibility === 'function')
    const video = page.locator('video[controls]')
    await page.evaluate(() => window.sendVideoVisibility(0.04))
    await page.waitForTimeout(500)
    assert.equal(await video.evaluate((el) => el.paused), true)
    await page.evaluate(() => window.sendVideoVisibility(0.5))
    await page.waitForFunction(() => !document.querySelector('video[controls]').paused)
    await page.evaluate(() => window.sendVideoVisibility(0.49))
    await page.waitForFunction(() => document.querySelector('video[controls]').paused)
  })
})
