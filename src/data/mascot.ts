// What Ohm, the dog on the home page, says, and what he does while he says it.

/** Each move is a file in public/img/ohm. */
export type Move = 'happy' | 'smiling' | 'peek' | 'cheer' | 'coffee'

/** The first line is there from the start. He goes through the rest by himself, then around again. */
export const script: { line: string; move: Move }[] = [
  { move: 'peek', line: 'Hi, I’m Ohm. Named after the unit, like any electrician’s dog should be.' },
  { move: 'happy', line: 'Click me. I know a few tricks.' },
  { move: 'cheer', line: 'Ohm is the unit of resistance. I can’t resist a click.' },
  { move: 'smiling', line: 'Light or dark mode? I look good in both.' },
  { move: 'coffee', line: 'Still here. Click me as much as you like.' },
]
