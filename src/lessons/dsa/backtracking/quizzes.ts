/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const nums = [1, 2, 3]
const path = []
const used = new Set()

function solve() {
  if (path.length === nums.length) {
    console.log(path.join(''))
    return
  }
  for (const n of nums) {
    if (used.has(n)) continue
    path.push(n); used.add(n)
    solve()
    path.pop() // used.delete(n) forgotten
  }
}
solve()`,
    answer: '123',
  },
  {
    code: `const results = []
const path = []

function pick(start) {
  if (path.length === 2) {
    results.push(path)
    return
  }
  for (let n = start; n <= 3; n++) {
    path.push(n)
    pick(n + 1)
    path.pop()
  }
}
pick(1)
console.log(results.length, JSON.stringify(results))`,
    answer: '3 [[],[],[]]',
  },
  {
    code: `const nums = [1, 2, 3, 4]
const path = []
let calls = 0

function sumTo(target, start, prune) {
  calls++
  if (target === 0) return console.log(path.join('+'))
  for (let i = start; i < nums.length; i++) {
    if (prune && nums[i] > target) break
    path.push(nums[i])
    sumTo(target - nums[i], i + 1, prune)
    path.pop()
  }
}
sumTo(5, 0, false)
console.log('calls:', calls)
calls = 0
sumTo(5, 0, true)
console.log('calls:', calls)`,
    answer: '1+4 · 2+3 · calls: 15 · 1+4 · 2+3 · calls: 9',
  },
]
