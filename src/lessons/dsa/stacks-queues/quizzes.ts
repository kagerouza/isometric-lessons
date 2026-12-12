/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `function balanced(s) {
  const stack = []
  const pairs = { ')': '(', ']': '[', '}': '{' }
  for (const ch of s) {
    if ('([{'.includes(ch)) stack.push(ch)
    else if (stack.pop() !== pairs[ch]) return false
  }
  return stack.length === 0
}
console.log(balanced('([]{})'), balanced('([)]'), balanced('(('))`,
    answer: 'true false false',
  },
  {
    code: `let moves = 0
function shift(a) {
  for (let i = 1; i < a.length; i++, moves++)
    a[i - 1] = a[i]
  a.length--
}
const queue = [1, 2, 3, 4, 5]
while (queue.length) shift(queue)
console.log('moves:', moves)`,
    answer: 'moves: 10',
  },
  {
    code: `const slots = new Array(3)
let head = 0
let count = 0
const push = (x) => {
  slots[(head + count) % 3] = x
  count++
}
const shift = () => {
  const x = slots[head]
  head = (head + 1) % 3
  count--
  return x
}
push(1); push(2); push(3)
shift(); shift()
push(4); push(5)
console.log(slots.join(' '), 'head:', head)
console.log(shift(), shift(), shift())`,
    answer: '4 5 3 head: 2 · 3 4 5',
  },
]
