/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Parsing now runs in setTimeout, so it no
// longer blocks taps."
const order = []
const parse = () => {
  const end = Date.now() + 30
  while (Date.now() < end) {} // 30 ms of parsing
  order.push('parse done')
}
setTimeout(parse, 0)
// A tap arrives while the parse is waiting to run.
setTimeout(() => order.push('tap handled'), 0)
await new Promise((r) => setTimeout(r, 60))
console.log(order.join(' → '))`,
    answer: 'parse done → tap handled',
  },
  {
    code: `// The same model as the lesson: 12 frames, the JS
// thread busy in frames 2 to 9.
const busy = [2, 3, 4, 5, 6, 7, 8, 9]
const count = (driver) => {
  let drawn = 0
  for (let t = 0; t < 12; t++) {
    const jsFree = !busy.includes(t)
    if (driver === 'native' || jsFree) drawn++
  }
  return drawn
}
console.log('js frames:', count('js'))
console.log('native frames:', count('native'))`,
    answer: 'js frames: 4 · native frames: 12',
  },
  {
    code: `const order = []
const work = (n) => () => {
  const end = Date.now() + 10
  while (Date.now() < end) {}
  order.push('chunk ' + n)
  if (n < 3) setTimeout(work(n + 1), 0)
}
setTimeout(work(1), 0)
setTimeout(() => order.push('tap'), 0)
await new Promise((r) => setTimeout(r, 80))
console.log(order.join(' → '))`,
    answer: 'chunk 1 → tap → chunk 2 → chunk 3',
  },
]
