import { courseHue, projects } from '../data/projects.ts'
import type { Hue, Project, ProjectGroup } from '../domain/projects.ts'

// A project can choose its own colour; otherwise use the course colour or gold when there is no course.
export const hueOf = (project: Project): Hue =>
  project.hue ?? (project.course ? courseHue(project.course) : 'gold')

// Turn a project's slug into the address of its own page.
export const projectPath = (project: Project) => `/projects/${project.slug}`

// Return only the projects belonging to the requested overview, in their original order.
export function projectsIn(group: ProjectGroup): Project[] {
  return projects.filter((project) => project.group === group)
}

// A slug is the last part of a project's address; an unknown one returns undefined for the router to handle.
export function findProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}

// Previous and next stay within the same overview; the first or last project has one missing neighbour.
export function neighbours(project: Project): { previous?: Project; next?: Project } {
  const list = projectsIn(project.group)
  const i = list.indexOf(project)
  return { previous: list[i - 1], next: list[i + 1] }
}
