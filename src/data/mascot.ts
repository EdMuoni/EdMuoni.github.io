// What Ohm, the site's puppy, says on each page. A click on Ohm shows the next line: first the
// page's own lines, then his tricks.

import type { Project } from './projects'

export interface MascotScript {
  lines: string[]
}

/** Ohm's moves. Each one is a CSS animation in OhmMascot.vue. */
export type Move =
  | 'wave'
  | 'jump'
  | 'dance'
  | 'spin'
  | 'flip'
  | 'think'
  | 'idea'
  | 'point'
  | 'type'
  | 'laugh'
  | 'love'
  | 'stretch'
  | 'look'

/** Small moves Ohm does by himself now and then, without saying anything. */
export const idleMoves: Move[] = ['look', 'stretch', 'wave', 'spin']

/** The same on every page, after the page's own lines: something to say and a move to go with it. */
export const tricks: { line: string; move: Move }[] = [
  { move: 'jump', line: 'Ohm is the unit of resistance. I can’t resist a click.' },
  { move: 'dance', line: 'The tests are green. That calls for a dance.' },
  { move: 'think', line: 'Hmm. Find the fault first, then fix it. He taught me that.' },
  { move: 'flip', line: 'I do my own stunts. He does his own testing.' },
  { move: 'type', line: 'I write code too. Mostly “woof”.' },
  { move: 'laugh', line: 'He used to wire ships. I used to chase my own tail.' },
  { move: 'idea', line: 'Idea! Every page here works without JavaScript too.' },
  { move: 'spin', line: 'Light or dark mode? I look good in both.' },
  { move: 'love', line: 'I love a clear bug report. Steps, a screenshot, done.' },
  { move: 'point', line: 'Want to talk to him? Send him an email. He answers, I promise.' },
  { move: 'think', line: 'A test that can never fail isn’t testing anything. Deep, right?' },
  { move: 'dance', line: 'He speaks Estonian, English and Russian. I speak Woof.' },
  { move: 'type', line: 'Small changes, each one reviewed. Even mine.' },
  { move: 'idea', line: 'He connects AI to real apps. I connect my nose to everything.' },
  { move: 'jump', line: 'Why do dogs make good testers? We sniff out every bug.' },
  { move: 'stretch', line: 'Big stretch. Sniffing out bugs is hard work.' },
  { move: 'look', line: 'I can smell a good team from here.' },
  { move: 'love', line: 'Good code is like a good walk. A clear path and no surprises.' },
  { move: 'spin', line: 'Database, backend, buttons. He builds all of it. I guard the buttons.' },
  { move: 'wave', line: 'Still here. Click me as much as you like.' },
]

export const mascot = {
  home: {
    lines: [
      'Hi, I’m Ohm. Named after the unit, like any electrician’s dog should be.',
      'The menu at the top has everything. “What I bring” is a good place to start.',
      'Click me again. I know lots of tricks.',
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
