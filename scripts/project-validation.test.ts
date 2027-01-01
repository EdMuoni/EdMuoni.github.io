import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateProjects, type ProjectToValidate } from '../src/domain/project-validation.ts'
import { schoolProjectsByCourse } from '../src/application/school-projects.ts'
import { findProject, hueOf, neighbours, projectPath, projectsIn } from '../src/application/projects.ts'
import { courses, courseHue } from '../src/data/projects.ts'

const project: ProjectToValidate = {
  slug: 'school-project',
  group: 'school',
  course: 'Web development',
  problem: 'Find the right answer',
  problemMark: 'right answer',
  screenshots: [{}],
}

// Each test's title describes what its callback expects the validation or project operations to do.
test('accepts valid projects and a photo instead of a screenshot', () => {
  assert.doesNotThrow(() => validateProjects([project, { ...project, slug: 'other', screenshots: [], photo: {} }]))
})

// Run validation with an empty slug and then with a duplicate; both must throw.
test('rejects missing and duplicate slugs', () => {
  assert.throws(() => validateProjects([{ ...project, slug: '' }]), /missing or duplicate project slug/)
  // Giving the validator the same project twice must report the duplicated slug.
  assert.throws(() => validateProjects([project, project]), /missing or duplicate project slug: school-project/)
})

// A project address must be one safe, lowercase path segment.
test('rejects unsafe or malformed project slugs', () => {
  for (const slug of ['../other', 'a/b', 'a?b', 'a#b', ' ', 'Uppercase', '-a', 'a-', 'a--b']) {
    assert.throws(() => validateProjects([{ ...project, slug }]), /invalid project slug/, slug)
  }
  assert.doesNotThrow(() => validateProjects([{ ...project, slug: 'valid-project-24' }]))
})

// A school project needs a course, whereas a software project does not.
test('rejects a school project without a course', () => {
  assert.throws(() => validateProjects([{ ...project, course: undefined }]), /no course for school project/)
  // Changing the same example to a software project makes the missing course acceptable.
  assert.doesNotThrow(() => validateProjects([{ ...project, group: 'software', course: undefined }]))
})

// A highlighted phrase must actually occur in the project's problem text.
test('rejects a highlight that is not in the problem', () => {
  assert.throws(() => validateProjects([{ ...project, problemMark: 'missing' }]), /problemMark not in problem/)
})

// Reject a project that has neither a screenshot nor a photo.
test('rejects a project with no picture', () => {
  assert.throws(() => validateProjects([{ ...project, screenshots: [] }]), /no screenshot or photo/)
})

// Compare grouped courses and projects with the original catalogue, including their generated IDs.
test('school groups preserve course order and include every school project once', () => {
  const groups = schoolProjectsByCourse()
  // Extract group names and compare them with courses that have at least one school project.
  assert.deepEqual(groups.map(({ course }) => course), courses.filter((course) => projectsIn('school').some((item) => item.course === course)))
  // Flatten each group's project slugs and compare them to the complete sorted list of school slugs.
  assert.deepEqual(groups.flatMap(({ projects }) => projects.map(({ slug }) => slug)).sort(), projectsIn('school').map(({ slug }) => slug).sort())
  // Check each section ID and confirm all its projects belong to the same course.
  assert.ok(groups.every(({ id, projects, course }) => id === course.toLowerCase().replace(/[^a-z]+/g, '-') && projects.every((item) => item.course === course)))
})

// Check a missing project, then check navigation and presentation details for every real project.
test('project lookup, paths, colours and neighbours follow the catalogue', () => {
  assert.equal(findProject('not-a-project'), undefined)
  for (const group of ['school', 'software'] as const) {
    const list = projectsIn(group)
    // Use each project's position to check its lookup, URL, colour and adjacent projects.
    list.forEach((item, index) => {
      assert.equal(findProject(item.slug), item)
      assert.equal(projectPath(item), `/projects/${item.slug}`)
      assert.equal(hueOf(item), item.hue ?? (item.course ? courseHue(item.course) : 'gold'))
      assert.deepEqual(neighbours(item), { previous: list[index - 1], next: list[index + 1] })
    })
  }
})
