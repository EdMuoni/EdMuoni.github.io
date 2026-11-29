// What Ohm, the site's puppy, says on each page. A click on Ohm shows the next line.

import type { Project } from './projects'

export interface MascotScript {
  lines: string[]
}

export const mascot = {
  home: {
    lines: [
      'Hi, I’m Ohm. Named after the unit, like any electrician’s dog should be.',
      'The menu at the top has everything. “What I bring” is a good place to start.',
      'Click me again any time. I like it.',
    ],
  },
  whatIBring: {
    lines: [
      'His skills are a bit further down, and his work history is near the bottom.',
      'Each point here comes from a real project. Ask him about any of them.',
    ],
  },
  nowBuilding: {
    lines: [
      'Careful, these are still being built.',
      'VoltVibe turns a building’s data into a priced parts list. My kind of project.',
    ],
  },
  work: {
    lines: [
      'These are his bigger projects. Pick one and I’ll show you around.',
      'Click a picture for the full story.',
    ],
  },
  school: {
    lines: [
      'His school projects, sorted by course.',
      'Some of these run in your browser. Look for “Open it”.',
    ],
  },
  notFound: {
    lines: [
      'I sniffed everywhere. This page doesn’t exist.',
      'Try the menu at the top, or go back to the start page.',
    ],
  },
} satisfies Record<string, MascotScript>

/** Ohm's lines on a project page, made from the project's data. */
export function mascotForProject(project: Project): MascotScript {
  const [first, second] = project.stack
  const builtWith = second ? `Built with ${first} and ${second}.` : `Built with ${first}.`
  const tryIt = project.live
    ? `${builtWith} Press “Open it” to try it in your browser.`
    : project.code
      ? `${builtWith} The code is one click away.`
      : builtWith
  const lines = [project.mascotLine ?? tryIt, 'Use “Previous” and “Next” at the bottom to see the others.']
  if (project.mascotLine) lines.splice(1, 0, tryIt)
  return { lines }
}
