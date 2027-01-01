// The main pages with their URL, tab title and description (used by search engines and link
// previews). The router and the pre-render step both read this list.

export interface PageInfo {
  path: string
  title: string
  description: string
}

export const pages = {
  home: {
    path: '/',
    title: 'Edgar Muoni · Full-Stack Developer',
    description:
      'Edgar Muoni, full-stack developer in Tallinn, building web apps with Vue, TypeScript, C# / .NET and Rust, with AI integration and testing.',
  },
  whatIBring: {
    path: '/what-i-bring',
    title: 'Experience and skills · Edgar Muoni',
    description: 'My strengths, skills, work history and education.',
  },
  software: {
    path: '/software',
    title: 'Software · Edgar Muoni',
    description:
      'VoltVibe on video, a working calculator to try, how a request runs through the app, the problems I ran into and my main projects.',
  },
  school: {
    path: '/school',
    title: 'School projects · Edgar Muoni',
    description:
      'Projects from my software development courses: web apps, APIs, browser tests, mobile apps and games.',
  },
  electrical: {
    path: '/electrical-work',
    title: 'Electrical work · Edgar Muoni',
    description: 'My own photos from my years as an electrician, and how that work led to VoltVibe.',
  },
} satisfies Record<string, PageInfo>

/** Two older pages that are now part of Software. Their addresses still open it. */
export const movedToSoftware = ['/now-building', '/work']
