import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateProjects, type ProjectToValidate } from '../src/domain/project-validation.ts'

const project: ProjectToValidate = {
  slug: 'school-project',
  group: 'school',
  course: 'Web development',
  problem: 'Find the right answer',
  problemMark: 'right answer',
  screenshots: [{}],
}

test('accepts valid projects and a photo instead of a screenshot', () => {
  assert.doesNotThrow(() => validateProjects([project, { ...project, slug: 'other', screenshots: [], photo: {} }]))
})

test('rejects missing and duplicate slugs', () => {
  assert.throws(() => validateProjects([{ ...project, slug: '' }]), /missing or duplicate project slug/)
  assert.throws(() => validateProjects([project, project]), /missing or duplicate project slug: school-project/)
})

test('rejects a school project without a course', () => {
  assert.throws(() => validateProjects([{ ...project, course: undefined }]), /no course for school project/)
  assert.doesNotThrow(() => validateProjects([{ ...project, group: 'software', course: undefined }]))
})

test('rejects a highlight that is not in the problem', () => {
  assert.throws(() => validateProjects([{ ...project, problemMark: 'missing' }]), /problemMark not in problem/)
})

test('rejects a project with no picture', () => {
  assert.throws(() => validateProjects([{ ...project, screenshots: [] }]), /no screenshot or photo/)
})
