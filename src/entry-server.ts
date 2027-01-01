// Entry for the pre-render build. scripts/prerender.ts calls render() for every address.

import { renderToString } from 'vue/server-renderer'

import { createApp } from './app'
import { projectPath } from './application/projects'
import { projects } from './data/projects'
import { titleAndDescription } from './router'
import { movedToSoftware, pages } from './router/pages'

export interface RenderedPage {
  /** Where the address leads: an old one ends up at its new page. */
  path: string
  html: string
  title: string
  description: string
}

export const addresses: string[] = [
  // Extract the address of every main page, then add project and legacy addresses below.
  ...Object.values(pages).map((page) => page.path),
  ...projects.map(projectPath),
  ...movedToSoftware,
]

// Render each address with its own app and router so one page cannot leak state into the next.
export async function render(url: string): Promise<RenderedPage> {
  const { app, router } = createApp(true)
  await router.push(url)
  await router.isReady()
  const html = await renderToString(app)
  const { path } = router.currentRoute.value
  const { title, description } = titleAndDescription(router.currentRoute.value)
  return { path, html, title, description }
}
