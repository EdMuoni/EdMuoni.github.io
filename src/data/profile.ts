// Name, role and contact links.

import type { Hue } from '../domain/projects.ts'

export interface ContactLink {
  label: string
  href: string
  /** Shown next to the label, e.g. the address the link points to. */
  detail: string
}

/** The three roles of the title. The home page shows each one in its own colour. */
const roles: { name: string; hue: Hue }[] = [
  { name: 'Full-Stack Developer', hue: 'gold' },
  { name: 'AI Integrator', hue: 'green' },
  { name: 'QA Tester', hue: 'gold' },
]

export const profile = {
  name: 'Edgar Muoni',
  roles,
  // Take each role's name and join them for places that need a single line of text.
  role: roles.map((r) => r.name).join(' · '),
  location: 'Tallinn, Estonia',
  email: 'edgar.muoni@gmail.com',
}

/** My CV, in public/. Its photos are from Unsplash: Janek Valdsalu (boardwalk), Helen Hunt (bog lake)
    and images.unsplash.com/photo-1473773508845-188df298d2d1 (forest from above). */
export const cvFile = '/Edgar_Muoni_CV.pdf'

export const contactLinks: ContactLink[] = [
  { label: 'Email', href: `mailto:${profile.email}`, detail: profile.email },
  { label: 'GitHub', href: 'https://github.com/EdMuoni', detail: 'github.com/EdMuoni' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/edgar-muoni-7aa691395/',
    detail: 'linkedin.com/in/edgar-muoni',
  },
]
