import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node backtracking.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/backtracking`).
 * Output copied verbatim. Full trace (from an instrumented copy): choose 1; reject 2; choose 3 → [1,3]; reject 2, 4:
 * dead end; undo 3; choose 4 → [1,4]; choose 2 → [1,4,2]; reject 3: dead end; undo to []; choose 2; reject 1, 3;
 * choose 4; choose 1; choose 3 → found 2413; … found 3142; [4,1,3] dead end; [4,2] dead end. 16 tries, 4 dead ends.
 */
export const code = `const nums = [1, 2, 3, 4]
const path = []
const used = new Set()
let tries = 0
let deadEnds = 0

function fits(n) {
  if (path.length === 0) return true
  return Math.abs(path[path.length - 1] - n) !== 1
}

function solve() {
  if (path.length === nums.length) {
    console.log('found', path.join(''))
    return
  }
  let moved = false
  for (const n of nums) {
    if (used.has(n) || !fits(n)) continue
    tries++
    moved = true
    path.push(n); used.add(n) // choose
    solve() // explore
    path.pop(); used.delete(n) // undo
  }
  if (!moved) deadEnds++
}

solve()
console.log(\`tries \${tries}, dead ends \${deadEnds}\`)`

export interface Step extends BaseStep {
  /** The numbers placed so far, slot 0 first. */
  path: number[]
  /** Numbers that were just tried next to the last one and do not fit. */
  rejected?: number[]
  /** No number fits in the next slot. */
  dead?: boolean
  /** The path is complete: a solution. */
  found?: boolean
  /** Solutions printed so far. */
  solutions: string[]
  tries: number
  deadEnds: number
}

const L = ['found 2413', 'found 3142', 'tries 16, dead ends 4']

export const steps: Step[] = [
  {
    title: 'Arrange 1 to 4, no neighbours in a row',
    caption:
      'Find every order of 1, 2, 3, 4 where no two neighbours differ by 1. Backtracking builds the answer one slot at a time and backs out the moment a slot cannot be filled.',
    line: 29,
    path: [],
    solutions: [],
    tries: 0,
    deadEnds: 0,
    out: [],
  },
  {
    title: 'Choose 1',
    caption: 'The first slot has no neighbour, so 1 fits. push it onto path and mark it used: that is the choose part.',
    line: 22,
    path: [1],
    solutions: [],
    tries: 1,
    deadEnds: 0,
    out: [],
  },
  {
    title: 'Explore: 2 is rejected, 3 fits',
    caption:
      'solve() calls itself for the next slot. 2 sits next to 1 and differs by 1, so fits() rejects it without exploring. 3 is fine.',
    line: 19,
    path: [1, 3],
    rejected: [2],
    solutions: [],
    tries: 2,
    deadEnds: 0,
    out: [],
  },
  {
    title: 'Dead end after 1, 3',
    caption:
      'Only 2 and 4 are left, and both differ from 3 by 1. No number fits, so moved stays false and this call counts a dead end and returns.',
    line: 26,
    path: [1, 3],
    rejected: [2, 4],
    dead: true,
    solutions: [],
    tries: 2,
    deadEnds: 1,
    out: [],
  },
  {
    title: 'Undo: 3 goes back',
    caption:
      'Back in the caller, pop() and delete() put 3 back exactly as it was before. Undo is what lets one path array serve every branch of the search.',
    line: 24,
    path: [1],
    solutions: [],
    tries: 2,
    deadEnds: 1,
    out: [],
  },
  {
    title: 'Try the next choice: 4',
    caption: 'The loop in the caller moves on to its next candidate. 4 differs from 1 by 3, so it fits.',
    line: 22,
    path: [1, 4],
    solutions: [],
    tries: 3,
    deadEnds: 1,
    out: [],
  },
  {
    title: '1, 4, 2 and another dead end',
    caption: '2 fits next to 4. The only number left is 3, and 3 sits next to 2. Dead end number two.',
    line: 26,
    path: [1, 4, 2],
    rejected: [3],
    dead: true,
    solutions: [],
    tries: 4,
    deadEnds: 2,
    out: [],
  },
  {
    title: 'Nothing starts with 1',
    caption:
      'Every branch under 1 died, so the calls unwind and undo all the way back to an empty path. The top-level loop moves on to 2.',
    line: 24,
    path: [],
    solutions: [],
    tries: 4,
    deadEnds: 2,
    out: [],
  },
  {
    title: 'Choose 2, then 4',
    caption: 'After 2, both 1 and 3 are rejected. 4 fits. Rejecting early is the whole speed-up: no call is spent on 2, 1 or 2, 3.',
    line: 19,
    path: [2, 4],
    rejected: [1, 3],
    solutions: [],
    tries: 6,
    deadEnds: 2,
    out: [],
  },
  {
    title: '2, 4, 1',
    caption: '1 differs from 4 by 3. It fits.',
    line: 22,
    path: [2, 4, 1],
    solutions: [],
    tries: 7,
    deadEnds: 2,
    out: [],
  },
  {
    title: 'Found 2413',
    caption:
      '3 differs from 1 by 2, and the path is full. The base case prints it and returns. The search does not stop: undo, and keep looking.',
    line: 14,
    path: [2, 4, 1, 3],
    found: true,
    solutions: ['2413'],
    tries: 8,
    deadEnds: 2,
    out: L.slice(0, 1),
  },
  {
    title: 'Found 3142',
    caption: 'Starting from 3, the same moves find the mirror image: 3, 1, 4, 2. Four more tries, no dead ends on the way.',
    line: 14,
    path: [3, 1, 4, 2],
    found: true,
    solutions: ['2413', '3142'],
    tries: 12,
    deadEnds: 2,
    out: L.slice(0, 2),
  },
  {
    title: 'Starting with 4: two dead ends',
    caption: '4, 1, 3 gets stuck because only 2 is left. 4, 2 gets stuck at once: 1 and 3 both sit next to 2.',
    line: 26,
    path: [4, 2],
    rejected: [1, 3],
    dead: true,
    solutions: ['2413', '3142'],
    tries: 16,
    deadEnds: 4,
    out: L.slice(0, 2),
  },
  {
    title: '16 tries instead of 24 orders',
    caption:
      'Trying all 4! = 24 orders would build each one in full. Rejecting a number the moment it breaks the rule cut the work to 16 placements, and the gap grows fast with n.',
    line: 30,
    path: [],
    solutions: ['2413', '3142'],
    tries: 16,
    deadEnds: 4,
    out: L,
  },
  {
    title: 'Choose, explore, undo',
    caption:
      'Every backtracking search is this loop: for each candidate that passes the check, choose it, recurse, then undo it. The check decides how much of the tree you never visit.',
    path: [],
    solutions: ['2413', '3142'],
    tries: 16,
    deadEnds: 4,
    out: L,
  },
]
