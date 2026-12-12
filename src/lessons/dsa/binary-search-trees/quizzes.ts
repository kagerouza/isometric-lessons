/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const t = {
  v: 8,
  l: { v: 3, l: { v: 1 }, r: { v: 6 } },
  r: { v: 10, r: { v: 14 } },
}
const out = []
function walk(n) {
  if (!n) return
  walk(n.l)
  out.push(n.v)
  walk(n.r)
}
walk(t)
console.log(out.join(' '))`,
    answer: '1 3 6 8 10 14',
  },
  {
    code: `function insert(n, v) {
  if (!n) return { v, l: null, r: null }
  if (v < n.v) n.l = insert(n.l, v)
  else n.r = insert(n.r, v)
  return n
}
const height = (n) =>
  n ? 1 + Math.max(height(n.l), height(n.r)) : 0
const build = (keys) => keys.reduce(insert, null)

console.log(height(build([4, 2, 6, 1, 3, 5, 7])))
console.log(height(build([1, 2, 3, 4, 5, 6, 7])))
console.log(height(build([4, 1, 2, 3, 7, 6, 5])))`,
    answer: '3 · 7 · 4',
  },
  {
    code: `const t = {
  v: 10,
  l: { v: 5, r: { v: 12 } },
  r: { v: 15 },
}
// each child on the correct side of its parent?
const local = (n) =>
  !n ||
  ((!n.l || n.l.v < n.v) && (!n.r || n.r.v > n.v) &&
    local(n.l) && local(n.r))

// every key inside the range its ancestors allow?
const ok = (n, lo = -Infinity, hi = Infinity) =>
  !n ||
  (n.v > lo && n.v < hi &&
    ok(n.l, lo, n.v) && ok(n.r, n.v, hi))

console.log(local(t), ok(t))`,
    answer: 'true false',
  },
]
