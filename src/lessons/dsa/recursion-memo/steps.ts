import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/dsa/recursion-memo`). Output copied verbatim.
 * fib(4) makes 9 calls, fast(4) makes 7; at n = 25 the gap is 242785 calls against 49.
 */
export const code = `let calls = 0
function fib(n) {
  calls++
  if (n < 2) return n
  return fib(n - 1) + fib(n - 2)
}
console.log(\`fib(4) = \${fib(4)}, calls: \${calls}\`)

const memo = new Map()
function fast(n) {
  calls++
  if (n < 2) return n
  if (memo.has(n)) return memo.get(n)
  const v = fast(n - 1) + fast(n - 2)
  memo.set(n, v)
  return v
}
calls = 0
console.log(\`fast(4) = \${fast(4)}, calls: \${calls}\`)

calls = 0
fib(25)
console.log(\`fib(25) calls: \${calls}\`)
calls = 0
memo.clear()
fast(25)
console.log(\`fast(25) calls: \${calls}\`)`

/**
 * A call in the tree, named by its path from the root: a = the n - 1 child, b = the n - 2 child.
 * r = fib(4), a = fib(3), b = fib(2), aa = fib(2), ab = fib(1), ba = fib(1), bb = fib(0), aaa = fib(1), aab = fib(0).
 */
export type CallId = 'r' | 'a' | 'b' | 'aa' | 'ab' | 'ba' | 'bb' | 'aaa' | 'aab'

/** call = running now; wait = on the call stack, waiting for its children; done = returned;
 *  repeat = returned, but this exact work was already done once; hit = answered from the memo. */
export type CallState = 'call' | 'wait' | 'done' | 'repeat' | 'hit'

export interface Call {
  state: CallState
  label: string
}

export interface Step extends BaseStep {
  /** Which function the tree belongs to: the two trees get different block ids so the second drops in fresh. */
  fn: 'fib' | 'fast'
  calls: Partial<Record<CallId, Call>>
  /** memo entries in the order they were set, e.g. "2 → 1". */
  memo: string[]
  /** The memo entry being read this step. */
  memoRead?: string
  /** The front counter plate. */
  counter: string
}

const c = (state: CallState, label: string): Call => ({ state, label })

const L = ['fib(4) = 3, calls: 9', 'fast(4) = 3, calls: 7', 'fib(25) calls: 242785', 'fast(25) calls: 49']

const FIB_DONE: Step['calls'] = {
  r: c('done', 'f(4)=3'),
  a: c('done', 'f(3)=2'),
  aa: c('done', 'f(2)=1'),
  aaa: c('done', 'f(1)=1'),
  aab: c('done', 'f(0)=0'),
  ab: c('done', 'f(1)=1'),
  b: c('repeat', 'f(2)=1'),
  ba: c('repeat', 'f(1)=1'),
  bb: c('repeat', 'f(0)=0'),
}

const FAST_DONE: Step['calls'] = {
  r: c('done', 'f(4)=3'),
  a: c('done', 'f(3)=2'),
  aa: c('done', 'f(2)=1'),
  aaa: c('done', 'f(1)=1'),
  aab: c('done', 'f(0)=0'),
  ab: c('done', 'f(1)=1'),
  b: c('hit', 'f(2)=1'),
}

export const steps: Step[] = [
  {
    title: 'fib(4) is called',
    caption:
      'fib(4) starts and counts itself: calls is 1. 4 is not below 2, so it cannot answer yet. It needs fib(3) and fib(2) first.',
    line: 3,
    fn: 'fib',
    calls: { r: c('call', 'f(4)') },
    memo: [],
    counter: 'calls: 1',
    out: [],
  },
  {
    title: 'It waits for fib(3)',
    caption:
      'fib(n - 1) runs first. fib(4) stays on the call stack, paused in the middle of line 5, until fib(3) returns.',
    line: 5,
    fn: 'fib',
    calls: { r: c('wait', 'f(4)'), a: c('call', 'f(3)') },
    memo: [],
    counter: 'calls: 2',
    out: [],
  },
  {
    title: 'And fib(3) waits for fib(2)',
    caption: 'The same thing one level down. Three calls are now open on the stack, each waiting for the one below it.',
    line: 5,
    fn: 'fib',
    calls: { r: c('wait', 'f(4)'), a: c('wait', 'f(3)'), aa: c('call', 'f(2)') },
    memo: [],
    counter: 'calls: 3',
    out: [],
  },
  {
    title: 'Base cases return at once',
    caption:
      'fib(1) and fib(0) hit n < 2 and return n without calling anything. These leaves are where the recursion stops.',
    line: 4,
    fn: 'fib',
    calls: {
      r: c('wait', 'f(4)'),
      a: c('wait', 'f(3)'),
      aa: c('call', 'f(2)'),
      aaa: c('done', 'f(1)=1'),
      aab: c('done', 'f(0)=0'),
    },
    memo: [],
    counter: 'calls: 5',
    out: [],
  },
  {
    title: 'fib(2) adds them up',
    caption: '1 + 0 = 1. fib(2) returns 1 and leaves the stack. Control goes back to fib(3), which still needs fib(1).',
    line: 5,
    fn: 'fib',
    calls: {
      r: c('wait', 'f(4)'),
      a: c('call', 'f(3)'),
      aa: c('done', 'f(2)=1'),
      aaa: c('done', 'f(1)=1'),
      aab: c('done', 'f(0)=0'),
    },
    memo: [],
    counter: 'calls: 5',
    out: [],
  },
  {
    title: 'fib(3) returns 2',
    caption: 'fib(1) is a base case, so fib(3) gets 1 + 1 = 2 and returns. Now fib(4) calls its second child: fib(2).',
    line: 5,
    fn: 'fib',
    calls: {
      r: c('call', 'f(4)'),
      a: c('done', 'f(3)=2'),
      aa: c('done', 'f(2)=1'),
      aaa: c('done', 'f(1)=1'),
      aab: c('done', 'f(0)=0'),
      ab: c('done', 'f(1)=1'),
    },
    memo: [],
    counter: 'calls: 6',
    out: [],
  },
  {
    title: 'fib(2) again, from scratch',
    caption:
      'fib(2) was already worked out inside fib(3), but nothing remembered it. The whole subtree runs again: three more calls for an answer we had.',
    line: 5,
    fn: 'fib',
    calls: {
      ...FIB_DONE,
      r: c('wait', 'f(4)'),
      b: c('call', 'f(2)'),
      ba: c('repeat', 'f(1)=1'),
      bb: c('repeat', 'f(0)=0'),
    },
    memo: [],
    counter: 'calls: 9',
    out: [],
  },
  {
    title: 'fib(4) = 3 after 9 calls',
    caption:
      'Every call makes two more, so the tree roughly doubles with each level. For fib(n) that is about 1.6ⁿ calls, and most of them repeat work.',
    line: 7,
    fn: 'fib',
    calls: FIB_DONE,
    memo: [],
    counter: 'calls: 9',
    out: L.slice(0, 1),
  },
  {
    title: 'Same recursion, plus a memo',
    caption:
      'fast() is fib() with a Map. Before recursing it asks the memo; after computing it writes the answer there. The first descent looks the same: 4, 3, 2.',
    line: 14,
    fn: 'fast',
    calls: { r: c('wait', 'f(4)'), a: c('wait', 'f(3)'), aa: c('call', 'f(2)') },
    memo: [],
    counter: 'calls: 3',
    out: L.slice(0, 1),
  },
  {
    title: 'fast(2) is written down',
    caption: 'The base cases return 1 and 0, fast(2) adds them, and memo.set(2, 1) stores the result before returning.',
    line: 15,
    fn: 'fast',
    calls: {
      r: c('wait', 'f(4)'),
      a: c('wait', 'f(3)'),
      aa: c('done', 'f(2)=1'),
      aaa: c('done', 'f(1)=1'),
      aab: c('done', 'f(0)=0'),
    },
    memo: ['2 → 1'],
    counter: 'calls: 5',
    out: L.slice(0, 1),
  },
  {
    title: 'So is fast(3)',
    caption: 'fast(1) is a base case, fast(3) = 2, and memo.set(3, 2). Back in fast(4), the second child is fast(2).',
    line: 15,
    fn: 'fast',
    calls: {
      r: c('call', 'f(4)'),
      a: c('done', 'f(3)=2'),
      aa: c('done', 'f(2)=1'),
      aaa: c('done', 'f(1)=1'),
      aab: c('done', 'f(0)=0'),
      ab: c('done', 'f(1)=1'),
    },
    memo: ['2 → 1', '3 → 2'],
    counter: 'calls: 6',
    out: L.slice(0, 1),
  },
  {
    title: 'fast(2): already known',
    caption:
      'memo.has(2) is true, so fast(2) returns 1 straight from the Map. Its whole subtree is never built. One call instead of three.',
    line: 13,
    fn: 'fast',
    calls: { ...FAST_DONE, r: c('wait', 'f(4)') },
    memo: ['2 → 1', '3 → 2'],
    memoRead: '2 → 1',
    counter: 'calls: 7',
    out: L.slice(0, 1),
  },
  {
    title: 'fast(4) = 3 after 7 calls',
    caption: 'fast(4) stores its own answer and returns. Each n is computed once; every later request is a Map lookup.',
    line: 19,
    fn: 'fast',
    calls: FAST_DONE,
    memo: ['2 → 1', '3 → 2', '4 → 3'],
    counter: 'calls: 7',
    out: L.slice(0, 2),
  },
  {
    title: 'At n = 25 the gap is huge',
    caption:
      'Without the memo: 242,785 calls. With it: 49, two per n. The memo turns exponential work into linear work, paid for with one Map entry per n.',
    line: 27,
    fn: 'fast',
    calls: FAST_DONE,
    memo: ['2 → 1', '3 → 2', '4 → 3'],
    counter: 'fib 242785 · fast 49',
    out: L,
  },
  {
    title: 'What the memo cannot fix',
    caption:
      'The calls still nest: fast(25) has 25 frames open at its deepest point. Recursion depth is limited by the call stack, so very large n needs a loop instead.',
    fn: 'fast',
    calls: FAST_DONE,
    memo: ['2 → 1', '3 → 2', '4 → 3'],
    counter: 'fib 242785 · fast 49',
    out: L,
  },
]
