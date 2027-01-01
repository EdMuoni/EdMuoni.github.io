export interface ProjectToValidate {
  slug: string
  group: 'software' | 'school'
  course?: string
  problem?: string
  problemMark?: string
  screenshots: readonly unknown[]
  photo?: unknown
}

// Stop the build for inconsistent data rather than generate broken project pages.
export function validateProjects(projects: readonly ProjectToValidate[]): void {
  const slugs = new Set<string>()
  for (const project of projects) {
    if (!project.slug || slugs.has(project.slug)) throw new Error(`missing or duplicate project slug: ${project.slug}`)
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) throw new Error(`invalid project slug: ${project.slug}`)
    slugs.add(project.slug)
    if (project.group === 'school' && !project.course) throw new Error(`no course for school project: ${project.slug}`)
    if (project.problemMark && !project.problem?.includes(project.problemMark)) {
      throw new Error(`problemMark not in problem: ${project.slug}`)
    }
    if (!project.screenshots[0] && !project.photo) throw new Error(`no screenshot or photo: ${project.slug}`)
  }
}
