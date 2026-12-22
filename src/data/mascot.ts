// What Ohm, the puppy on the home page, says. A click on Ohm shows the next line and plays the
// move that goes with it.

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

/** After the hello lines: something to say and a move to go with it. */
export const tricks: { line: string; move: Move }[] = [
  { move: 'jump', line: 'Ohm is the unit of resistance. I can’t resist a click.' },
  { move: 'spin', line: 'Light or dark mode? I look good in both.' },
  { move: 'wave', line: 'Still here. Click me as much as you like.' },
]

/** What Ohm says first on the home page. */
export const helloLines = [
  'Hi, I’m Ohm. Named after the unit, like any electrician’s dog should be.',
  'Click me again. I know a few tricks.',
]
