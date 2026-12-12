import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node two-pointers.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/two-pointers`).
 * Output copied verbatim. Brute force reaches 4 + 6 on its 10th pair: 5 pairs with 1, 4 with 3, then (4, 6).
 * Two pointers: (1, 11) 12, (1, 8) 9, (3, 8) 11, (3, 6) 9, (4, 6) 10.
 */
export const code = `const nums = [1, 3, 4, 6, 8, 11]

function bruteForce(target) {
  let checks = 0
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      checks++
      if (nums[i] + nums[j] === target) return checks
    }
  }
  return checks
}

function twoPointers(target) {
  let lo = 0
  let hi = nums.length - 1
  let checks = 0
  while (lo < hi) {
    checks++
    const sum = nums[lo] + nums[hi]
    if (sum === target) {
      console.log(\`found \${nums[lo]} + \${nums[hi]}\`)
      return checks
    }
    if (sum < target) lo++
    else hi--
  }
  return checks
}

console.log('brute force checks:', bruteForce(10))
console.log('two pointer checks:', twoPointers(10))`

export const NUMS = [1, 3, 4, 6, 8, 11]

export interface Step extends BaseStep {
  /** The two indexes being compared, and what the code calls them. */
  left?: number
  right?: number
  names: [string, string]
  /** Indexes already ruled out: no pair with them can reach the target. */
  dropped: number[]
  /** The index this comparison is about to rule out. */
  ruling?: number
  /** Both indexes of the pair that hit the target. */
  found?: boolean
  /** What the sum plate shows. */
  sum?: string
  checks: number
}

const L = ['brute force checks: 10', 'found 4 + 6', 'two pointer checks: 5']
const LH: [string, string] = ['lo', 'hi']

export const steps: Step[] = [
  {
    title: 'A sorted array and a target',
    caption: 'Find two numbers in nums that add up to 10. The array is sorted from small to large, and that order is what the faster method relies on.',
    line: 1,
    names: ['i', 'j'],
    dropped: [],
    sum: 'target 10',
    checks: 0,
    out: [],
  },
  {
    title: 'Brute force: every pair',
    caption: 'bruteForce pairs each number with every number after it: (1, 3), (1, 4), (1, 6)… Six numbers make 15 pairs; n numbers make n(n − 1) / 2.',
    line: 7,
    left: 0,
    right: 1,
    names: ['i', 'j'],
    dropped: [],
    sum: '1 + 3 = 4',
    checks: 1,
    out: [],
  },
  {
    title: 'Found on the 10th pair',
    caption: 'All five pairs with 1 fail, all four with 3 fail, and (4, 6) is the 10th pair tried. The sorted order was never used.',
    line: 31,
    left: 2,
    right: 3,
    names: ['i', 'j'],
    dropped: [],
    found: true,
    sum: '4 + 6 = 10',
    checks: 10,
    out: L.slice(0, 1),
  },
  {
    title: 'Two pointers start at the ends',
    caption: 'lo points at the smallest number, hi at the largest. Their sum is the widest bet: anything else is a smaller number on one side.',
    line: 16,
    left: 0,
    right: 5,
    names: LH,
    dropped: [],
    checks: 0,
    out: L.slice(0, 1),
  },
  {
    title: '1 + 11 is too big: drop 11',
    caption: '12 > 10. 11 plus the smallest number is already too big, so 11 plus anything else is too. 11 is out, and hi moves left.',
    line: 26,
    left: 0,
    right: 5,
    names: LH,
    dropped: [],
    ruling: 5,
    sum: '1 + 11 = 12 > 10',
    checks: 1,
    out: L.slice(0, 1),
  },
  {
    title: '1 + 8 is too small: drop 1',
    caption: '9 < 10. 1 plus the largest number left is too small, so 1 cannot be in the answer. lo moves right.',
    line: 25,
    left: 0,
    right: 4,
    names: LH,
    dropped: [5],
    ruling: 0,
    sum: '1 + 8 = 9 < 10',
    checks: 2,
    out: L.slice(0, 1),
  },
  {
    title: '3 + 8 is too big: drop 8',
    caption: '11 > 10. 8 with the smallest number left is too big, so 8 is out and hi moves left.',
    line: 26,
    left: 1,
    right: 4,
    names: LH,
    dropped: [5, 0],
    ruling: 4,
    sum: '3 + 8 = 11 > 10',
    checks: 3,
    out: L.slice(0, 1),
  },
  {
    title: '3 + 6 is too small: drop 3',
    caption: '9 < 10. Every check rules out one number for good, and the pointers only ever move toward each other.',
    line: 25,
    left: 1,
    right: 3,
    names: LH,
    dropped: [5, 0, 4],
    ruling: 1,
    sum: '3 + 6 = 9 < 10',
    checks: 4,
    out: L.slice(0, 1),
  },
  {
    title: '4 + 6 = 10',
    caption: 'The fifth check hits the target. Five checks instead of ten, and the gap grows with n.',
    line: 22,
    left: 2,
    right: 3,
    names: LH,
    dropped: [5, 0, 4, 1],
    found: true,
    sum: '4 + 6 = 10',
    checks: 5,
    out: L.slice(0, 2),
  },
  {
    title: 'One pass instead of all pairs',
    caption: 'Each check drops one number, so there are at most n − 1 checks: O(n). For 1,000 numbers that is at most 999 checks, against up to 499,500 pairs.',
    line: 32,
    left: 2,
    right: 3,
    names: LH,
    dropped: [5, 0, 4, 1],
    found: true,
    sum: '4 + 6 = 10',
    checks: 5,
    out: L,
  },
]
