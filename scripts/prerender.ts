// Last build step: renders every page to HTML and writes it to dist/<address>/index.html,
// so GitHub Pages serves real files (200, not 404) and the text works without JavaScript.

import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { checkLinks } from './check-links.ts'

const SITE_URL = 'https://edmuoni.github.io'

const root = resolve(import.meta.dirname, '..')
const dist = join(root, 'dist')

// Same shapes as in src/entry-server.ts (this script loads the built JS, not the TS source).
interface RenderedPage {
  path: string
  html: string
  title: string
  description: string
}
interface ServerEntry {
  addresses: string[]
  render(url: string): Promise<RenderedPage>
}

const server = (await import(pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href)) as ServerEntry

// Preload the fonts used on the first screen, so the text doesn't jump when they arrive.
const preloadFonts = [
  'inter-latin-400-normal',
  'inter-latin-500-normal',
  'source-serif-4-latin-700-normal',
]
const assets = readdirSync(join(dist, 'assets'))
// For each required font, find the versioned WOFF2 file and make a preload link.
const fontLinks = preloadFonts.map((name) => {
  // Match the requested font name and WOFF2 extension despite the build's changing file hash.
  const file = assets.find((f) => f.startsWith(`${name}-`) && f.endsWith('.woff2'))
  if (!file) throw new Error(`prerender: no font file for ${name} in dist/assets`)
  return `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin>`
})

// Browsers read every line end as \n, so the script fingerprints below must be made from the same text.
const builtPage = readFileSync(join(dist, 'index.html'), 'utf8').replaceAll('\r\n', '\n')

// Security policy: the browser runs and loads only this site's own files, plus the small script in index.html, which
// it knows by its fingerprint. Something from another site (a video, a font) is blocked until it is allowed here.
const withoutComments = builtPage.replace(/<!--[\s\S]*?-->/g, '')
const ownScripts = [...withoutComments.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  // Turn each matched script body into the fingerprint accepted by the browser's policy.
  ([, code]) => `'sha256-${createHash('sha256').update(code!).digest('base64')}'`,
)
if (!ownScripts.length) throw new Error('prerender: could not find the inline <script> in dist/index.html')
const policy = [
  "default-src 'self'",
  `script-src 'self' ${ownScripts.join(' ')}`,
  "style-src 'self' 'unsafe-inline'", // the animations use style="..."
  // data: is a file written into the code. Vite does that with small ones, Safari 14 with its video buttons.
  "img-src 'self' data:",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

const template = replaceOrFail(
  builtPage.replace('</head>', `  ${fontLinks.join('\n    ')}\n  </head>`),
  /(<meta charset="UTF-8">)(\n)/,
  `\n    <meta http-equiv="Content-Security-Policy" content="${policy}">`,
  'the charset tag',
)

// Titles and descriptions go inside HTML tags: escape special characters so they stay text.
function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// Fail the build if a tag is missing from index.html.
function replaceOrFail(html: string, pattern: RegExp, value: string, what: string): string {
  if (!pattern.test(html)) throw new Error(`prerender: could not find ${what} in dist/index.html`)
  // Keep the matched tag's opening and closing pieces and put the new value between them.
  return html.replace(pattern, (_match, start: string, end: string) => start + value + end)
}

// Put a rendered page and its own sharing details into the common HTML shell.
function fillTemplate(page: RenderedPage, url: string): string {
  const title = escapeHtml(page.title)
  const description = escapeHtml(page.description)
  let html = template
  html = replaceOrFail(html, /(<div id="app")><!--app-html-->(<\/div>)/, ` data-prerendered>${page.html}`, 'the #app placeholder')
  html = replaceOrFail(html, /(<title>)[^<]*(<\/title>)/, title, '<title>')
  html = replaceOrFail(html, /(<meta name="description" content=")[^"]*(")/, description, 'meta description')
  html = replaceOrFail(html, /(<meta property="og:title" content=")[^"]*(")/, title, 'og:title')
  html = replaceOrFail(html, /(<meta property="og:description" content=")[^"]*(")/, description, 'og:description')
  html = replaceOrFail(html, /(<meta property="og:url" content=")[^"]*(")/, url, 'og:url')
  html = replaceOrFail(html, /(<link rel="canonical" href=")[^"]*(")/, url, 'the canonical link')
  return html
}

// Create any missing parent folders before saving the generated HTML to its page address.
function write(file: string, html: string) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

for (const address of server.addresses) {
  const page = await server.render(address)
  const isHome = address === '/'
  const file = isHome ? join(dist, 'index.html') : join(dist, address, 'index.html')
  write(file, fillTemplate(page, isHome ? `${SITE_URL}/` : `${SITE_URL}${page.path}/`))
}

write(join(dist, '404.html'), fillTemplate(await server.render('/404'), `${SITE_URL}/404`))

console.log(`prerender: wrote ${server.addresses.length} pages and 404.html`)
checkLinks(dist, SITE_URL)
