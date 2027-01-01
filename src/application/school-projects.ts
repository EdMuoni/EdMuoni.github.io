import { courseHue, courseIcon, courses } from '../data/projects.ts'
import { projectsIn } from './projects.ts'

// Keep the course order from the catalogue; omit headings that would have no projects.
export function schoolProjectsByCourse() {
  const school = projectsIn('school')
  return courses
    // Build one section per course, including its address-friendly ID, projects and appearance.
    .map((course) => ({
      course,
      id: course.toLowerCase().replace(/[^a-z]+/g, '-'),
      // Only projects assigned to this course belong under its heading.
      projects: school.filter((project) => project.course === course),
      hue: courseHue(course),
      icon: courseIcon(course),
    }))
    // Hide courses that have no project to show.
    .filter((group) => group.projects.length > 0)
}
