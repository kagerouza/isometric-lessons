/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const nums = [1, 3, 4, 6, 8, 11]
let checks = 0
let lo = 0
let hi = nums.length - 1
while (lo < hi) {
  checks++
  const sum = nums[lo] + nums[hi]
  if (sum === 100) break
  if (sum < 100) lo++
  else hi--
}
console.log('checks:', checks, 'lo:', lo, 'hi:', hi)`,
    answer: 'checks: 5 lo: 5 hi: 5',
  },
  {
    code: `const temps = [2, 1, 5, 1, 3, 2]
const k = 3
let sum = temps[0] + temps[1] + temps[2]
const sums = [sum]
for (let right = k; right < temps.length; right++) {
  sum += temps[right] - temps[right - k]
  sums.push(sum)
}
console.log(sums.join(' '), 'max:', Math.max(...sums))`,
    answer: '8 7 9 6 max: 9',
  },
  {
    code: `const a = [1, 1, 2, 3, 3, 3, 4]
let slow = 0
for (let fast = 1; fast < a.length; fast++) {
  if (a[fast] !== a[slow]) {
    slow++
    a[slow] = a[fast]
  }
}
console.log(slow + 1, a.join(' '))`,
    answer: '4 1 2 3 4 3 3 4',
  },
]
