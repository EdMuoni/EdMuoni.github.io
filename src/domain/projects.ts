import type { StockPhoto } from './photos.ts'

export const courses = [
  'Web development',
  'Agile software development',
  'Software testing',
  'Programming basics',
  'Mobile apps',
  'Databases',
  'JavaScript practice',
] as const

export type Course = (typeof courses)[number]
export type CourseIconName = 'browser' | 'board' | 'shield' | 'code' | 'phone' | 'database' | 'gamepad'
export type ProjectGroup = 'software' | 'school'
export type Hue = 'gold' | 'green'

export interface Link {
  label: string
  href: string
}

export interface Screenshot {
  /** Path under public/, for example '/img/voltvibe-calculator.jpg'. */
  src: string
  /** Optional dark-theme version of the same view. */
  srcDark?: string
  /** Pixel dimensions reserve the image's place before it loads. */
  width: number
  height: number
  /** Describe the picture for screen readers and image failures. */
  alt: string
  caption?: string
}

export interface ProjectArchitecture {
  /** Optional heading for explanations that are not a request path. */
  title?: string
  intro: string
  steps: { title: string; description: string }[]
  notes: string[]
}

/** A school project needs a course; every project needs a screenshot or stock photo. */
export interface Project {
  /** Part of the public URL; changing it breaks existing links. */
  slug: string
  title: string
  group: ProjectGroup
  course?: Course
  hue?: Hue
  summary: string
  context?: string
  /** A short, verified status and contribution for selected case studies. */
  overview?: { status: string; role: string }
  problem?: string
  /** A substring of problem to highlight on the page. */
  problemMark?: string
  built?: string[]
  proof?: string[]
  next?: string[]
  architecture?: ProjectArchitecture
  stack: string[]
  live?: string
  code?: string
  links?: Link[]
  codeNote?: string
  screenshots: Screenshot[]
  photo?: StockPhoto
}
