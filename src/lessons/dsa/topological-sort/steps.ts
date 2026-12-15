import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node topological-sort.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/topological-sort`).
 * Output copied verbatim (three runs, identical).
 * First run: need lint 0, types 0, test 2, build 1, deploy 2; ready starts as lint types.
 * Second run (types needs deploy): need types 1; only lint is ready; after it test drops to 1 and the queue is empty.
 * stuck = types test build deploy; cycle() walks types → deploy → test (first stuck dependency) → types.
 */
export const code = `const tasks = { lint: [], types: [],
  test: ['lint', 'types'], build: ['types'],
  deploy: ['test', 'build'] } // task: what it needs
function order(deps) {
  const need = {}, unblocks = {}
  for (const t in deps) {
    need[t] = deps[t].length // in-degree
    for (const d of deps[t])
      (unblocks[d] ??= []).push(t)
  }
  const names = Object.keys(deps)
  const ready = names.filter((t) => need[t] === 0)
  const done = []
  while (ready.length) {
    const t = ready.shift()
    done.push(t)
    for (const u of unblocks[t] ?? [])
      if (--need[u] === 0) ready.push(u)
  }
  const stuck = names.filter((t) => need[t] > 0)
  if (stuck.length) return cycle(deps, stuck)
  return 'order: ' + done.join(' ')
}
function cycle(deps, stuck) {
  const path = []
  let t = stuck[0]
  while (!path.includes(t)) {
    path.push(t) // follow a stuck dependency
    t = deps[t].find((d) => stuck.includes(d))
  }
  const loop = path.slice(path.indexOf(t))
  return 'cycle: ' + [...loop, t].join(' → ')
}

console.log(order(tasks))
console.log(order({ ...tasks, types: ['deploy'] }))`

export type Task = 'lint' | 'types' | 'test' | 'build' | 'deploy'

export interface Step extends BaseStep {
  /** Which call: the first graph (1) or the one where types needs deploy (2). */
  run: 1 | 2
  /** In-degree left per task; absent before the counting loop. */
  need?: Record<Task, number>
  /** The ready queue, front first. */
  ready: Task[]
  /** Tasks placed in the order so far. */
  done: Task[]
  /** The task just taken off the queue. */
  current?: Task
  /** Tasks whose count this step lowered. */
  lowered?: Task[]
  /** Tasks left with a count above zero. */
  stuck?: Task[]
  /** The tasks on the cycle cycle() found. */
  loop?: Task[]
}

const L = ['order: lint types test build deploy', 'cycle: types → deploy → test → types']
const N1: Record<Task, number> = { lint: 0, types: 0, test: 2, build: 1, deploy: 2 }

export const steps: Step[] = [
  {
    title: 'Five tasks and what each needs',
    caption:
      'test needs lint and types, build needs types, deploy needs test and build. A task sits in front of everything it needs. The job: an order where nothing runs before what it needs.',
    line: 1,
    run: 1,
    ready: [],
    done: [],
    out: [],
  },
  {
    title: 'Count what each task waits for',
    caption:
      'need[t] is how many tasks t still waits for: its in-degree. unblocks is the same edges turned around: who is waiting on t. Both are built in one pass over every edge.',
    line: 7,
    run: 1,
    need: N1,
    ready: [],
    done: [],
    out: [],
  },
  {
    title: 'Ready: the tasks that need nothing',
    caption:
      'lint and types have a count of 0, so they can run now. They go into the ready queue in the order the object lists them.',
    line: 12,
    run: 1,
    need: N1,
    ready: ['lint', 'types'],
    done: [],
    out: [],
  },
  {
    title: 'Run lint: test waits for one less',
    caption:
      'lint comes off the queue and into the order. Every task it unblocks loses one from its count: test drops from 2 to 1. Not 0 yet, so test still waits for types.',
    line: 18,
    run: 1,
    need: { ...N1, test: 1 },
    ready: ['types'],
    done: ['lint'],
    current: 'lint',
    lowered: ['test'],
    out: [],
  },
  {
    title: 'Run types: test and build are free',
    caption:
      'types unblocks test and build. Both counts reach 0, so both join the queue. A task is queued exactly once: at the moment its last dependency finishes.',
    line: 18,
    run: 1,
    need: { ...N1, test: 0, build: 0 },
    ready: ['test', 'build'],
    done: ['lint', 'types'],
    current: 'types',
    lowered: ['test', 'build'],
    out: [],
  },
  {
    title: 'Run test, then build: deploy is free',
    caption:
      'test lowers deploy to 1, then build lowers it to 0, and deploy is queued. deploy never ran early, because its count only hits 0 after both of its dependencies.',
    line: 18,
    run: 1,
    need: { ...N1, test: 0, build: 0, deploy: 0 },
    ready: ['deploy'],
    done: ['lint', 'types', 'test', 'build'],
    current: 'build',
    lowered: ['deploy'],
    out: [],
  },
  {
    title: 'Every task placed: a valid order',
    caption:
      'deploy runs last and the queue is empty. Each task went through the queue once and each edge was used once to lower a count: O(V + E), with V tasks and E dependencies.',
    line: 22,
    run: 1,
    need: { ...N1, test: 0, build: 0, deploy: 0 },
    ready: [],
    done: ['lint', 'types', 'test', 'build', 'deploy'],
    current: 'deploy',
    out: L.slice(0, 1),
  },
  {
    title: 'Now types needs deploy',
    caption:
      'The second call adds one edge, drawn dashed: types now waits for deploy, which already waits for types through test and build. Counting again, types needs 1, and only lint starts at 0.',
    line: 36,
    run: 2,
    need: { lint: 0, types: 1, test: 2, build: 1, deploy: 2 },
    ready: ['lint'],
    done: [],
    out: L.slice(0, 1),
  },
  {
    title: 'After lint, nothing is ready',
    caption:
      'lint lowers test to 1, and the queue runs dry with four tasks still waiting. Kahn’s algorithm detects a cycle this way: done holds fewer tasks than the graph.',
    line: 20,
    run: 2,
    need: { lint: 0, types: 1, test: 1, build: 1, deploy: 2 },
    ready: [],
    done: ['lint'],
    current: 'lint',
    lowered: ['test'],
    stuck: ['types', 'test', 'build', 'deploy'],
    out: L.slice(0, 1),
  },
  {
    title: 'Follow the stuck tasks to name the cycle',
    caption:
      'Every stuck task waits on another stuck task, so walking from types must loop: types → deploy → test → types. build is stuck too, but only because it waits on types.',
    line: 32,
    run: 2,
    need: { lint: 0, types: 1, test: 1, build: 1, deploy: 2 },
    ready: [],
    done: ['lint'],
    stuck: ['types', 'test', 'build', 'deploy'],
    loop: ['types', 'deploy', 'test'],
    out: L,
  },
]
