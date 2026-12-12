import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node binary-search.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/binary-search`).
 * Output copied verbatim.
 */
export const code = `const nums = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]

function search(target) {
  let lo = 0
  let hi = nums.length - 1
  let steps = 0
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    steps++
    console.log(\`lo \${lo} hi \${hi} mid \${mid}\`)
    if (nums[mid] === target) {
      return \`found at \${mid} in \${steps} steps\`
    }
    if (nums[mid] < target) lo = mid + 1
    else hi = mid - 1
  }
  return \`missing, lo \${lo}, \${steps} steps\`
}

console.log(search(23))
console.log(search(60))`

export const NUMS = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]

export interface Step extends BaseStep {
  lo: number
  hi: number
  mid?: number
  /** The index whose value equals the target. */
  found?: number
  /** What the compare plate shows. */
  note: string
  steps: number
}

const L = [
  'lo 0 hi 9 mid 4',
  'lo 5 hi 9 mid 7',
  'lo 5 hi 6 mid 5',
  'found at 5 in 3 steps',
  'lo 0 hi 9 mid 4',
  'lo 5 hi 9 mid 7',
  'lo 8 hi 9 mid 8',
  'missing, lo 8, 3 steps',
]
const upto = (n: number) => L.slice(0, n)

export const steps: Step[] = [
  {
    title: 'A sorted array of ten',
    caption: 'Binary search only works on sorted data. Here the values rise from 2 to 91, so any value tells you which side the target must be on.',
    line: 1,
    lo: 0,
    hi: 9,
    note: 'target 23',
    steps: 0,
    out: [],
  },
  {
    title: 'lo and hi cover everything',
    caption: 'lo is the first index that could hold 23, hi the last. Both ends count: hi is length − 1, not length. The target, if present, is somewhere in lo..hi.',
    line: 5,
    lo: 0,
    hi: 9,
    note: 'target 23',
    steps: 0,
    out: [],
  },
  {
    title: 'Look in the middle',
    caption: 'mid is the middle of the range, rounded down: (0 + 9) / 2 → 4. nums[4] is 16. One comparison, and it decides which half survives.',
    line: 10,
    lo: 0,
    hi: 9,
    mid: 4,
    note: 'nums[4] = 16',
    steps: 1,
    out: upto(1),
  },
  {
    title: '16 < 23: drop the left half',
    caption: 'Everything at index 4 or below is 16 or less, so 23 cannot be there. lo jumps to mid + 1 = 5. Five elements gone in one step.',
    line: 14,
    lo: 5,
    hi: 9,
    note: '16 < 23 → lo = 5',
    steps: 1,
    out: upto(1),
  },
  {
    title: 'Middle again: 56',
    caption: '(5 + 9) / 2 → 7. nums[7] is 56.',
    line: 10,
    lo: 5,
    hi: 9,
    mid: 7,
    note: 'nums[7] = 56',
    steps: 2,
    out: upto(2),
  },
  {
    title: '56 > 23: drop the right half',
    caption: 'Everything from index 7 up is 56 or more. hi becomes mid − 1 = 6. The range is down to two elements.',
    line: 15,
    lo: 5,
    hi: 6,
    note: '56 > 23 → hi = 6',
    steps: 2,
    out: upto(2),
  },
  {
    title: 'Middle: 23',
    caption: '(5 + 6) / 2 → 5. nums[5] is 23, the target.',
    line: 10,
    lo: 5,
    hi: 6,
    mid: 5,
    note: 'nums[5] = 23',
    steps: 3,
    out: upto(3),
  },
  {
    title: 'Found in 3 steps',
    caption: 'Three comparisons for ten elements. Each one halves the range: 10, then 5, then 2. A linear scan would have needed six.',
    line: 20,
    lo: 5,
    hi: 6,
    mid: 5,
    found: 5,
    note: 'found at 5',
    steps: 3,
    out: upto(4),
  },
  {
    title: 'Now search for 60',
    caption: 'search(60) starts over. 16 < 60 and 56 < 60, so both first steps move lo: first to 5, then to 8.',
    line: 14,
    lo: 8,
    hi: 9,
    note: '56 < 60 → lo = 8',
    steps: 2,
    out: upto(6),
  },
  {
    title: '72 > 60: hi drops to 7',
    caption: 'mid is 8, and nums[8] = 72 is too big. hi becomes 7, which is now smaller than lo.',
    line: 15,
    lo: 8,
    hi: 7,
    note: '72 > 60 → hi = 7',
    steps: 3,
    out: upto(7),
  },
  {
    title: 'lo passed hi: not there',
    caption: 'lo <= hi is false, so the range is empty and 60 is missing. lo stopped at 8: the index where 60 would have to be inserted to keep nums sorted.',
    line: 17,
    lo: 8,
    hi: 7,
    note: 'missing, lo = 8',
    steps: 3,
    out: upto(8),
  },
  {
    title: 'Why it is O(log n)',
    caption: 'Every step halves the range, so n elements take about log₂ n steps: 20 for a million, 30 for a billion. Getting lo, hi and the loop test right is the whole difficulty.',
    lo: 8,
    hi: 7,
    note: 'log₂ n steps',
    steps: 3,
    out: upto(8),
  },
]
