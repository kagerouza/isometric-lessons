/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const list = {
  v: 1, next: { v: 2, next: { v: 3, next: null } },
}
function reverse(head) {
  let prev = null
  while (head) {
    const next = head.next
    head.next = prev
    prev = head
    head = next
  }
  return prev
}
const r = reverse(list)
console.log(r.v, r.next.v, list.v, list.next)`,
    answer: '3 2 1 null',
  },
  {
    code: `const tail = { v: 'x', next: null }
const a = { v: 'a', next: tail }
const b = { v: 'b', next: tail }
tail.v = 'y'
console.log(a.next.v, b.next.v, a.next === b.next)`,
    answer: 'y y true',
  },
  {
    code: `let hops = 0
function removeLast(head) {
  let n = head
  while (n.next.next) {
    n = n.next
    hops++
  }
  n.next = null
}
let head = null
for (let v = 5; v >= 1; v--) head = { v, next: head }
removeLast(head)
removeLast(head)
const out = []
for (let n = head; n; n = n.next) out.push(n.v)
console.log(out.join(' → '), '| hops', hops)`,
    answer: '1 → 2 → 3 | hops 5',
  },
]
