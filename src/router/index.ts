import {
  createMemoryHistory,
  createRouter,
  createWebHistory,
  START_LOCATION,
  type RouteLocationNormalized,
  type Router,
} from 'vue-router'

import { findProject } from '@/application/projects'
import HomeView from '@/views/HomeView.vue'
import { movedToSoftware, pages, type PageInfo } from './pages'

// Tab title and description for each route.
declare module 'vue-router' {
  interface RouteMeta {
    title: string
    description: string
  }
}

// Paths, titles and descriptions come from pages.ts.
const meta = (page: PageInfo) => ({ title: page.title, description: page.description })

const notFound = { title: 'Page not found · Edgar Muoni', description: 'This page does not exist.' }

/** Tab title and description for any route. Project pages take them from the project data. */
export function titleAndDescription(route: RouteLocationNormalized): { title: string; description: string } {
  if (route.name === 'project') {
    const project = findProject(String(route.params.slug))
    if (project) return { title: `${project.title} · Edgar Muoni`, description: project.summary }
  }
  return { title: route.meta.title, description: route.meta.description }
}

// A factory, because pre-rendering needs a new router for every page.
export function createAppRouter(): Router {
  const router = createRouter({
    // Memory history while pre-rendering, there is no address bar in Node.js.
    history: import.meta.env.SSR
      ? createMemoryHistory(import.meta.env.BASE_URL)
      : createWebHistory(import.meta.env.BASE_URL),
    routes: [
      {
        path: pages.home.path,
        name: 'home',
        component: HomeView,
        meta: meta(pages.home),
      },
      {
        path: pages.whatIBring.path,
        name: 'what-i-bring',
        // Loaded only when visited, so the first page stays small.
        component: () => import('@/views/WhatIBringView.vue'),
        meta: meta(pages.whatIBring),
      },
      {
        path: pages.software.path,
        name: 'software',
        // Fetch this page's code when someone visits, instead of loading it with the home page.
        component: () => import('@/views/SoftwareView.vue'),
        meta: meta(pages.software),
      },
      // Turn each old address into a redirect to the software page.
      ...movedToSoftware.map((path) => ({ path, redirect: pages.software.path })),
      {
        path: pages.school.path,
        name: 'school',
        // Load the school view when the visitor needs it.
        component: () => import('@/views/SchoolView.vue'),
        meta: meta(pages.school),
      },
      {
        path: pages.electrical.path,
        name: 'electrical-work',
        // Load the electrical view only when its address is visited.
        component: () => import('@/views/ElectricalView.vue'),
        meta: meta(pages.electrical),
      },
      {
        // One page per project, e.g. /projects/voltvibe.
        path: '/projects/:slug',
        name: 'project',
        // All project addresses share this view, loaded on demand.
        component: () => import('@/views/ProjectView.vue'),
        // Title and description come from the project (see titleAndDescription).
        meta: notFound,
        // Unknown slug: show the 404 view but keep the typed address.
        beforeEnter: (to) =>
          findProject(String(to.params.slug))
            ? true
            : {
                name: 'not-found',
                params: { pathMatch: to.path.substring(1).split('/') },
                query: to.query,
                hash: to.hash,
              },
      },
      {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        // Load the not-found page only for an address the router cannot match.
        component: () => import('@/views/NotFoundView.vue'),
        meta: notFound,
      },
    ],
    // New pages start at the top, Back restores the old position.
    async scrollBehavior(to, _from, savedPosition) {
      if (!savedPosition && !to.hash) return { top: 0 }
      // Wait until the old page has faded out (App.vue): the window can't scroll further than that page is long.
      while (document.querySelector('.page-leave-active')) await new Promise(requestAnimationFrame)
      return savedPosition ?? { el: to.hash, top: 96 }
    },
  })

  // Update the tab title and the page's address in the browser. Pre-rendering writes them into the HTML instead.
  if (!import.meta.env.SSR) {
    router.afterEach((to, _from, failure) => {
      if (failure) return // the visitor clicked on before this page was there
      const { title, description } = titleAndDescription(to)
      document.title = title
      document.querySelector('meta[name="description"]')?.setAttribute('content', description)
      const address = location.origin + to.path.replace(/\/*$/, '/')
      document.querySelector('link[rel="canonical"]')?.setAttribute('href', address)
    })

    // A new release deletes the old page files. Then a click loads the page from the server instead. Not for the
    // first page: that one came from the server already, and it would reload forever.
    router.onError((_error, to, from) => {
      if (from !== START_LOCATION) location.assign(to.fullPath)
    })
  }

  return router
}
