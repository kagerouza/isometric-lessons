import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/sampling`). Output copied verbatim; identical
 * over three runs. The model is a fixed table of three scores (simulated on purpose); softmax, temperature and the draw
 * are real code, and the randomness comes from a seeded generator (mulberry32, seed 7) so every run draws the same.
 * The first eight draws of seed 7 are 0.012 0.062 0.977 0.699 0.521 0.406 0.466 0.240.
 */
export const code = `// mulberry32: a seeded random number generator.
function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// fake model: scores (logits) for the word
// after "Your order is".
const logits = { ready: 2, late: 1, lost: 0 }

// Softmax: scores → probabilities that sum to 1.
function probs(scores, temp) {
  const e = Object.entries(scores)
    .map(([w, s]) => [w, Math.exp(s / temp)])
  const sum = e.reduce((n, [, v]) => n + v, 0)
  return e.map(([w, v]) => [w, v / sum])
}
// Draw one word: walk the list until r runs out.
function sample(p, rand) {
  let r = rand()
  for (const [w, q] of p) {
    r -= q
    if (r < 0) return w
  }
  return p.at(-1)[0]
}

const rand = mulberry32(7)
const fmt = (p) => p
  .map(([w, q]) => w + ' ' + q.toFixed(2)).join(' ')
for (const temp of [1, 0.2, 3]) {
  const p = probs(logits, temp)
  const runs = Array.from({ length: 8 },
    () => sample(p, rand))
  console.log('t=' + temp, fmt(p))
  console.log('  ' + runs.join(' '))
}`

/** A plate. focus: in focus now · held: at rest · ok: the likeliest word · cost: a less likely word, or a rejected request · idle: next to no chance. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

/** One option in the probability list: its bar height follows p. */
export interface Option extends Plate {
  p: number
}

export interface Step extends BaseStep {
  /** Left pad: the prompt and the settings sent with it. */
  prompt: Plate[]
  /** Middle pad: the next-word options, likeliest at the back. */
  options: Option[]
  /** Right pad: the words drawn, in order. */
  draws: Plate[]
}

const OUT = [
  't=1 ready 0.67 late 0.24 lost 0.09',
  '  ready ready lost late ready ready ready ready',
  't=0.2 ready 0.99 late 0.01 lost 0.00',
  '  ready ready ready ready ready ready ready ready',
  't=3 ready 0.45 late 0.32 lost 0.23',
  '  ready late ready lost ready lost ready ready',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const prompt = (temp: string, state: S = 'held'): Plate[] => [
  { id: 'p-text', label: 'Your order is', state },
  { id: 'p-temp', label: `temp = ${temp}`, state },
]
const opt = (w: string, label: string, p: number, state: S = 'held'): Option => ({ id: `o-${w}`, label, p, state })
const scores: Option[] = [opt('ready', 'ready: 2', 0.6), opt('late', 'late: 1', 0.35), opt('lost', 'lost: 0', 0.1)]
const table = (pr: [number, number, number], focus?: string): Option[] =>
  (['ready', 'late', 'lost'] as const).map((w, i) =>
    opt(w, `${w} ${pr[i].toFixed(2)}`, pr[i], w === focus ? 'focus' : pr[i] < 0.005 ? 'idle' : 'held'),
  )
const T1: [number, number, number] = [0.67, 0.24, 0.09]
const T02: [number, number, number] = [0.99, 0.01, 0.0]
const T3: [number, number, number] = [0.45, 0.32, 0.23]
/** Draws: the likeliest word green, any other coral; `focus` marks one in amber. */
const draws = (words: string, run: string, focus = -1): Plate[] =>
  words.split(' ').map((w, i) => ({
    id: `d-${run}-${i}`,
    label: w,
    state: i === focus ? 'focus' : w === 'ready' ? 'ok' : 'cost',
  }))
const RUN1 = 'ready ready lost late ready ready ready ready'
const RUN2 = 'ready ready ready ready ready ready ready ready'
const RUN3 = 'ready late ready lost ready lost ready ready'

export const steps: Step[] = [
  {
    title: 'A score for every word',
    caption:
      'Given "Your order is", the model does not return a word. It returns a score for every word it knows. Here the list has three: ready 2, late 1, lost 0.',
    line: 12,
    prompt: prompt('1', 'focus'),
    options: scores,
    draws: [],
    out: [],
  },
  {
    title: 'Scores become odds',
    caption:
      'Softmax raises e to each score and divides by the total. The scores become probabilities that add up to 1: ready 0.67, late 0.24, lost 0.09. "lost" is unlikely, not impossible.',
    line: 19,
    prompt: prompt('1'),
    options: table(T1),
    draws: [],
    out: [],
  },
  {
    title: 'Then a draw',
    caption:
      'The sampler takes a random number from 0 to 1 and walks the list, subtracting each probability. The first number is 0.012: it is used up inside "ready", so the word is ready.',
    line: 26,
    prompt: prompt('1'),
    options: table(T1, 'ready'),
    draws: draws('ready', 'a', 0),
    out: [],
  },
  {
    title: 'Same prompt, other answers',
    caption:
      'Eight draws from the same list. The third number is 0.977, past ready and late (0.91), so the order is lost. Nothing changed but the random number.',
    line: 39,
    prompt: prompt('1'),
    options: table(T1, 'lost'),
    draws: draws(RUN1, 'a', 2),
    out: upTo(2),
  },
  {
    title: 'Temperature divides the scores',
    caption:
      'Before softmax, each score is divided by the temperature. At 0.2 the scores become 10, 5 and 0, and the gaps between them are five times wider.',
    line: 17,
    prompt: prompt('0.2', 'focus'),
    options: table(T02),
    draws: draws(RUN1, 'a'),
    out: upTo(2),
  },
  {
    title: 'Low temperature: nearly greedy',
    caption:
      'ready gets 0.99, and all eight draws are ready. It looks fixed, but late still has a 1 in 150 chance on every call. Low temperature makes variation rare, not gone.',
    line: 39,
    prompt: prompt('0.2'),
    options: table(T02, 'ready'),
    draws: draws(RUN2, 'b'),
    out: upTo(4),
  },
  {
    title: 'High temperature: flatter',
    caption:
      'At 3 the scores shrink to 0.67, 0.33 and 0, so the odds move closer together: 0.45, 0.32, 0.23. The unlikely words get much likelier.',
    line: 35,
    prompt: prompt('3', 'focus'),
    options: table(T3),
    draws: draws(RUN2, 'b'),
    out: upTo(5),
  },
  {
    title: 'More surprises',
    caption: 'Eight draws at temperature 3: lost twice and late once. Your code receives each of these with the same confidence.',
    line: 39,
    prompt: prompt('3'),
    options: table(T3),
    draws: draws(RUN3, 'c'),
    out: OUT,
  },
  {
    title: 'Current Claude rejects temperature',
    caption:
      'Current Claude models (Opus 5.5, Sonnet 5.5) answer temperature, top_p or top_k with a 400 error. Sampling still happens on every call; you just do not choose the setting.',
    line: 23,
    prompt: [
      { id: 'p-text', label: 'Your order is', state: 'held' },
      { id: 'p-temp', label: 'temp: 400', state: 'cost' },
    ],
    options: table(T1),
    draws: draws(RUN1, 'a'),
    out: OUT,
  },
  {
    title: 'Design for variation',
    caption:
      'So never test an answer against one exact string, and never assume the same prompt gives the same answer. Ask for structured output, validate it, and test with evals that accept every good answer.',
    line: 39,
    prompt: prompt('1'),
    options: table(T1),
    draws: draws(RUN1, 'a'),
    out: OUT,
  },
]
