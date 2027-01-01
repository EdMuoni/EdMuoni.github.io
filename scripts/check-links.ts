import { parse, NodeTypes, type ElementNode, type TemplateChildNode } from '@vue/compiler-dom'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

// These are separate GitHub Pages deployments, not files produced by this site.
const otherProjects = new Set([
  '/Aksesuaaride_Veebileht/',
  '/Jalgratta_Veebileht/',
  '/Candy_Crush/',
  '/Space_Invaders/',
])

interface Page {
  file: string
  url: string
  ids: Set<string>
  references: { value: string; kind: string }[]
}

// Collect files from this folder and its subfolders so links can be checked against the whole build.
function filesIn(directory: string): string[] {
  // For each entry, descend into folders, return files, and ignore other kinds of entries.
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return filesIn(path)
    return entry.isFile() ? [path] : []
  })
}

// A srcset can list several image URLs and sizes; collect the URLs without treating sizes as files.
function srcsetUrls(srcset: string): string[] {
  const urls: string[] = []
  let index = 0
  while (index < srcset.length) {
    while (index < srcset.length && /[\s,]/.test(srcset[index]!)) index++
    const start = index
    while (index < srcset.length && !/\s/.test(srcset[index]!)) index++
    const token = srcset.slice(start, index)
    const url = token.replace(/,+$/, '')
    if (url) urls.push(url)
    if (url !== token) continue
    while (index < srcset.length && srcset[index] !== ',') index++
    if (index < srcset.length) index++
  }
  return urls
}

// Read one generated page and collect its anchors and references for the later cross-page check.
function readPage(file: string, dist: string, site: URL): Page {
  let path = relative(dist, file).split(sep).join('/')
  if (path === 'index.html') path = ''
  else if (path.endsWith('/index.html')) path = path.slice(0, -'index.html'.length)
  const page: Page = { file, url: new URL(`/${path}`, site).href, ids: new Set(), references: [] }
  const root = parse(readFileSync(file, 'utf8'))

  // Walk inside nested HTML elements too: a link may be buried several levels down.
  function visit(nodes: TemplateChildNode[]) {
    for (const node of nodes) {
      if (node.type !== NodeTypes.ELEMENT) continue
      const element: ElementNode = node
      // Keep plain HTML attributes and turn them into name/value pairs for easy lookup.
      const attributes = new Map(
        element.props.filter((prop) => prop.type === NodeTypes.ATTRIBUTE).map((prop) => [prop.name, prop.value?.content ?? '']),
      )
      const id = attributes.get('id')
      if (id) page.ids.add(id)
      if (element.tag === 'a') {
        const name = attributes.get('name')
        if (name) page.ids.add(name)
        const href = attributes.get('href')
        if (href !== undefined) page.references.push({ value: href, kind: 'link' })
      }
      if (element.tag === 'img') {
        const src = attributes.get('src')
        if (src !== undefined) page.references.push({ value: src, kind: 'image' })
      }
      if (element.tag === 'img' || element.tag === 'source') {
        const srcset = attributes.get('srcset')
        if (srcset !== undefined) {
          for (const value of srcsetUrls(srcset)) page.references.push({ value, kind: 'image' })
        }
      }
      if (['video', 'audio', 'source', 'track'].includes(element.tag)) {
        const src = attributes.get('src')
        if (src) page.references.push({ value: src, kind: 'media' })
      }
      if (element.tag === 'video') {
        const poster = attributes.get('poster')
        if (poster) page.references.push({ value: poster, kind: 'image' })
      }
      visit(element.children)
    }
  }
  visit(root.children)
  return page
}

// Check generated local links and images together; report every problem before failing the build.
export function checkLinks(dist: string, siteUrl: string): void {
  const site = new URL(siteUrl)
  const files = filesIn(dist)
  // Index output files by URL-like path, using absolute disk paths as values.
  const fileNames = new Map(files.map((file) => [`/${relative(dist, file).split(sep).join('/')}`, resolve(file)]))
  // Parse only HTML files; images and other assets are still available in fileNames.
  const pages = files.filter((file) => file.endsWith('.html')).map((file) => readPage(file, dist, site))
  // Index parsed pages by disk path so an anchor can be checked in its destination page.
  const byFile = new Map(pages.map((page) => [resolve(page.file), page]))
  const errors: string[] = []
  let checked = 0

  for (const page of pages) {
    for (const reference of page.references) {
      let url: URL
      try {
        url = new URL(reference.value, page.url)
      } catch {
        errors.push(`${page.url}: invalid ${reference.kind} ${JSON.stringify(reference.value)}`)
        continue
      }
      if (url.origin !== site.origin) continue
      if (reference.kind === 'link' && otherProjects.has(url.pathname)) continue
      checked++
      let pathname: string
      let fragment: string
      try {
        pathname = decodeURIComponent(url.pathname)
        fragment = decodeURIComponent(url.hash.slice(1))
      } catch {
        errors.push(`${page.url}: invalid encoding in ${reference.kind} ${JSON.stringify(reference.value)}`)
        continue
      }
      const target = fileNames.get(pathname) ?? fileNames.get(`${pathname.replace(/\/$/, '')}/index.html`)
      if (!target) {
        errors.push(`${page.url}: missing ${reference.kind} ${JSON.stringify(reference.value)}`)
      } else if (fragment && byFile.has(target) && !byFile.get(target)!.ids.has(fragment)) {
        errors.push(`${page.url}: missing anchor ${JSON.stringify(reference.value)}`)
      }
    }
  }
  if (errors.length) throw new Error(`link check failed:\n${errors.join('\n')}`)
  console.log(`link check: ${checked} internal links and images checked on ${pages.length} pages`)
}
