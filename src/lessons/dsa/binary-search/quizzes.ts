/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const nums = [1, 3, 5, 7]
function search(target) {
  let lo = 0
  let hi = nums.length - 1
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (nums[mid] === target) return mid
    if (nums[mid] < target) lo = mid + 1
    else hi = mid - 1
  }
  return -1
}
console.log(search(3), search(7), search(1))`,
    answer: '1 -1 -1',
  },
  {
    code: `const nums = Array.from({ length: 1000000 }, (_, i) => i)
const target = 1000000 // bigger than every element
let steps = 0
let lo = 0
let hi = nums.length - 1
while (lo <= hi) {
  const mid = Math.floor((lo + hi) / 2)
  steps++
  if (nums[mid] === target) break
  if (nums[mid] < target) lo = mid + 1
  else hi = mid - 1
}
console.log('steps:', steps)`,
    answer: 'steps: 20',
  },
  {
    code: `const nums = [9, 1, 7, 3, 5]
function search(target) {
  let lo = 0
  let hi = nums.length - 1
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (nums[mid] === target) return mid
    if (nums[mid] < target) lo = mid + 1
    else hi = mid - 1
  }
  return -1
}
console.log(search(7), search(9), search(5))`,
    answer: '2 -1 -1',
  },
]
