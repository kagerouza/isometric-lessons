import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node await-waterfalls.js`, or `node scripts/check-web-lesson.mjs src/lessons/debug/await-waterfalls`),
 * three times with identical output. Times are rounded to the nearest 100 ms by at(), so the console is stable.
 */
export const code = `let t0
const at = () => '~' +
  Math.round((Date.now() - t0) / 100) * 100 + ' ms'

// A fake request: 100 ms, then the user.
function getUser(id) {
  console.log(\`  start \${id} · \${at()}\`)
  return new Promise((ok) => setTimeout(() => {
    console.log(\`  done \${id} · \${at()}\`)
    ok({ id })
  }, 100))
}

async function oneByOne(ids) {
  const users = []
  for (const id of ids) {
    users.push(await getUser(id))
  }
  return users
}

function together(ids) {
  return Promise.all(ids.map((id) => getUser(id)))
}

async function main() {
  const ids = ['a', 'b', 'c']
  console.log('one by one')
  t0 = Date.now()
  await oneByOne(ids)
  console.log(\`total \${at()}\`)

  console.log('together')
  t0 = Date.now()
  await together(ids)
  console.log(\`total \${at()}\`)
}
main()`

/** Which timeline a bar is on: the for…await loop or Promise.all. */
export type Run = 'seq' | 'par'

export interface Bar {
  id: string
  /** Lane 0, 1, 2 for requests a, b, c. */
  lane: number
  label: string
  /** Start and end, in units of 100 ms. */
  from: number
  to: number
  /** run: in flight now · done: resolved · wait: idle time spent waiting for an earlier request. */
  state: 'run' | 'done' | 'wait'
}

export interface Step extends BaseStep {
  bars: Record<Run, Bar[]>
  /** Total time printed for each run so far. */
  totals: Partial<Record<Run, string>>
  focus?: Run
}

const b = (id: string, lane: number, from: number, to: number, state: Bar['state'], label = id): Bar => ({
  id,
  lane,
  label,
  from,
  to,
  state,
})

const SEQ = [
  'one by one',
  '  start a · ~0 ms',
  '  done a · ~100 ms',
  '  start b · ~100 ms',
  '  done b · ~200 ms',
  '  start c · ~200 ms',
  '  done c · ~300 ms',
  'total ~300 ms',
]
const PAR = [
  'together',
  '  start a · ~0 ms',
  '  start b · ~0 ms',
  '  start c · ~0 ms',
  '  done a · ~100 ms',
  '  done b · ~100 ms',
  '  done c · ~100 ms',
  'total ~100 ms',
]

const seqDone = [
  b('a', 0, 0, 1, 'done', 'get a'),
  b('wb', 1, 0, 1, 'wait', 'waits'),
  b('b', 1, 1, 2, 'done', 'get b'),
  b('wc', 2, 0, 2, 'wait', 'waits for a, b'),
  b('c', 2, 2, 3, 'done', 'get c'),
]
const parDone = [b('a', 0, 0, 1, 'done', 'get a'), b('b', 1, 0, 1, 'done', 'get b'), b('c', 2, 0, 1, 'done', 'get c')]

export const steps: Step[] = [
  {
    title: 'Three requests, 100 ms each',
    caption:
      'getUser stands in for a fetch: it logs, waits 100 ms and resolves. main loads users a, b and c twice, first with a for loop, then with Promise.all.',
    line: 28,
    focus: 'seq',
    bars: { seq: [], par: [] },
    totals: {},
    out: SEQ.slice(0, 1),
  },
  {
    title: 'The loop starts a and waits',
    caption:
      'The first pass calls getUser("a") and hits await. oneByOne pauses until a resolves. b and c have not even started: the loop has not reached them.',
    line: 17,
    focus: 'seq',
    bars: { seq: [b('a', 0, 0, 1, 'run', 'get a')], par: [] },
    totals: {},
    out: SEQ.slice(0, 2),
  },
  {
    title: 'b starts only when a is done',
    caption:
      'At ~100 ms a resolves, the loop moves on, and only now does b start. b never needed a. It waited 100 ms for nothing.',
    line: 17,
    focus: 'seq',
    bars: { seq: [b('a', 0, 0, 1, 'done', 'get a'), b('wb', 1, 0, 1, 'wait', 'waits'), b('b', 1, 1, 2, 'run', 'get b')], par: [] },
    totals: {},
    out: SEQ.slice(0, 4),
  },
  {
    title: 'Each request waits for all before it',
    caption:
      'c starts at ~200 ms, after a and b. The bars step down and to the right like a waterfall: that shape in a timeline means requests ran one after another.',
    line: 17,
    focus: 'seq',
    bars: {
      seq: [...seqDone.slice(0, 3), b('wc', 2, 0, 2, 'wait', 'waits for a, b'), b('c', 2, 2, 3, 'run', 'get c')],
      par: [],
    },
    totals: {},
    out: SEQ.slice(0, 6),
  },
  {
    title: '300 ms for three 100 ms requests',
    caption:
      'c resolves at ~300 ms and the loop ends. The total is the sum of every request. With 20 users it would be two seconds, all of it spent waiting.',
    line: 31,
    focus: 'seq',
    bars: { seq: seqDone, par: [] },
    totals: { seq: '~300 ms' },
    out: SEQ,
  },
  {
    title: 'map starts all three at once',
    caption:
      'together calls getUser three times in a row inside map, without awaiting any of them. All three start at ~0 ms. map returns three pending promises.',
    line: 23,
    focus: 'par',
    bars: {
      seq: seqDone,
      par: [b('a', 0, 0, 1, 'run', 'get a'), b('b', 1, 0, 1, 'run', 'get b'), b('c', 2, 0, 1, 'run', 'get c')],
    },
    totals: { seq: '~300 ms' },
    out: [...SEQ, ...PAR.slice(0, 4)],
  },
  {
    title: 'Promise.all waits for the slowest',
    caption:
      'Promise.all resolves when the last of the three does. They all finish at ~100 ms, so the total is ~100 ms: the longest request, not the sum.',
    line: 36,
    focus: 'par',
    bars: { seq: seqDone, par: parDone },
    totals: { seq: '~300 ms', par: '~100 ms' },
    out: [...SEQ, ...PAR],
  },
  {
    title: 'Same work, a third of the time',
    caption:
      'No request got faster; they stopped waiting for each other. Await inside a loop only when each request needs the previous one\u2019s result.',
    bars: { seq: seqDone, par: parDone },
    totals: { seq: '~300 ms', par: '~100 ms' },
    out: [...SEQ, ...PAR],
  },
]
