import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 (`node scripts/check-pg-lesson.mjs src/lessons/conc/retries-backoff`; no database is used). Output
 * copied verbatim; identical over repeated runs. Nothing waits for real: a tick is a loop iteration of a fake clock,
 * and the jitter comes from a seeded generator (mulberry32, seed 7). LOAD and SERVED below were printed by the same
 * simulation with one extra log line (requests per tick, and how many of them the server answered).
 */
export const code = `// A fake clock: one tick is one second. 10 clients
// call a server that is down until tick 2 and fails
// every request in a tick with more than 4.
const CLIENTS = 10
const LIMIT = 4
const BACK_AT = 2

function simulate(delay, ticks = 14) {
  const next = Array(CLIENTS).fill(0) // next try
  const tries = Array(CLIENTS).fill(0)
  const load = []
  for (let t = 0; t < ticks; t++) {
    const now = [...next.keys()]
      .filter((c) => next[c] === t)
    load.push(now.length)
    const ok = t >= BACK_AT && now.length <= LIMIT
    for (const c of now) {
      if (ok) next[c] = -1 // done
      else next[c] = t + delay(++tries[c])
    }
  }
  const done = next.filter((n) => n === -1).length
  return \`\${load.join(' ')} → done \${done}\`
}

// Seeded random (mulberry32): same on every run.
let seed = 7
function random() {
  seed = (seed + 0x6d2b79f5) | 0
  let r = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
  return ((r ^ (r >>> 14)) >>> 0) / 2 ** 32
}

// Each returns the wait in ticks before try n + 1.
const immediate = () => 1
const backoff = (n) => 2 ** (n - 1)
const jitter = (n) =>
  1 + Math.floor(random() * 2 ** n)

console.log('immediate:', simulate(immediate))
console.log('backoff:  ', simulate(backoff))
console.log('jitter:   ', simulate(jitter))`

export type Policy = 'immediate' | 'backoff' | 'jitter'

export const LOAD: Record<Policy, number[]> = {
  immediate: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
  backoff: [10, 10, 0, 10, 0, 0, 0, 10, 0, 0, 0, 0, 0, 0],
  jitter: [10, 5, 7, 2, 3, 3, 1, 0, 0, 0, 1, 0, 0, 0],
}
export const SERVED: Record<Policy, number[]> = {
  immediate: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  backoff: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  jitter: [0, 0, 0, 2, 3, 3, 1, 0, 0, 0, 1, 0, 0, 0],
}

export interface Step extends BaseStep {
  /** The policy on the timeline, or null before the first run. */
  policy: Policy | null
  /** How many ticks of its timeline are shown. */
  shown: number
  /** Finished runs: clients done out of 10. */
  done: Partial<Record<Policy, number>>
  /** A tick to circle: the moment the step is about. */
  ring?: number
}

const L1 = 'immediate: 10 10 10 10 10 10 10 10 10 10 10 10 10 10 → done 0'
const L2 = 'backoff:   10 10 0 10 0 0 0 10 0 0 0 0 0 0 → done 0'
const L3 = 'jitter:    10 5 7 2 3 3 1 0 0 0 1 0 0 0 → done 10'

export const steps: Step[] = [
  {
    title: 'Ten clients, one struggling server',
    caption:
      'A fake clock: each tick is one second. The server is down for ticks 0 and 1. After that it answers up to 4 requests per tick; with more, every request in that tick gets a 503.',
    line: 16,
    policy: null,
    shown: 0,
    done: {},
    out: [],
  },
  {
    title: 'Retry right away',
    caption:
      'All ten call at tick 0 and fail. Retrying after one tick sends the same ten at tick 1, and again at tick 2. The server is back, but ten is more than four, so all ten fail again.',
    line: 36,
    policy: 'immediate',
    shown: 3,
    done: {},
    ring: 2,
    out: [],
  },
  {
    title: 'A retry storm',
    caption:
      'Every tick brings the same ten requests and the server never gets below its limit. The outage ended at tick 2; the retries kept it going. Nobody gets through in 14 ticks.',
    line: 41,
    policy: 'immediate',
    shown: 14,
    done: { immediate: 0 },
    out: [L1],
  },
  {
    title: 'Exponential backoff',
    caption:
      'Now each client waits 1, 2, 4, 8 ticks after its 1st, 2nd, 3rd, 4th failure. The server gets quiet ticks to recover, and there are fewer requests overall.',
    line: 37,
    policy: 'backoff',
    shown: 4,
    done: { immediate: 0 },
    ring: 3,
    out: [L1],
  },
  {
    title: 'Backoff in lockstep',
    caption:
      'But all ten failed at the same moment and compute the same wait, so they come back together: ten at tick 3, ten at tick 7. Each wave is over the limit. Still nobody gets through.',
    line: 42,
    policy: 'backoff',
    shown: 14,
    done: { immediate: 0, backoff: 0 },
    out: [L1, L2],
  },
  {
    title: 'Full jitter',
    caption:
      'Full jitter picks a random wait between 1 and 2ⁿ ticks. The clients that failed together now come back at different ticks: 5 at tick 1, 7 at tick 2. Still too many, but spreading.',
    line: 39,
    policy: 'jitter',
    shown: 3,
    done: { immediate: 0, backoff: 0 },
    out: [L1, L2],
  },
  {
    title: 'Under the limit',
    caption:
      'From tick 3 on, no tick has more than 4 requests, so each one is answered: 2, 3, 3 and 1 clients finish. Randomness turned one big wave into a trickle the server can handle.',
    line: 39,
    policy: 'jitter',
    shown: 7,
    done: { immediate: 0, backoff: 0 },
    ring: 3,
    out: [L1, L2],
  },
  {
    title: 'Everyone gets through',
    caption:
      'The last client, unlucky with its draws, finishes at tick 10. Ten out of ten, with fewer requests than the storm sends in four ticks. Add a cap on the wait and on the number of tries in real code.',
    line: 43,
    policy: 'jitter',
    shown: 14,
    done: { immediate: 0, backoff: 0, jitter: 10 },
    out: [L1, L2, L3],
  },
]
