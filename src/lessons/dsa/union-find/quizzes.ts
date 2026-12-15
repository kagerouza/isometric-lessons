/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const parent = [0, 1, 2, 3, 4, 5]
let hops = 0
function find(x) {
  while (parent[x] !== x) {
    x = parent[x]
    hops++
  }
  return x
}
function union(a, b) { // no size check
  parent[find(a)] = find(b)
}
for (let i = 0; i < 5; i++) union(i, i + 1)
hops = 0
find(0)
console.log(parent.join(' '), '| hops:', hops)`,
    answer: '1 2 3 4 5 5 | hops: 5',
  },
  {
    code: `const parent = [0, 1, 2, 3, 4, 5]
const size = [1, 1, 1, 1, 1, 1]
let groups = 6
function find(x) {
  while (parent[x] !== x) x = parent[x]
  return x
}
function union(a, b) {
  let ra = find(a), rb = find(b)
  if (ra === rb) return
  if (size[ra] < size[rb]) [ra, rb] = [rb, ra]
  parent[rb] = ra
  size[ra] += size[rb]
  groups--
}
const friends = [[0, 1], [1, 2], [3, 4], [2, 0]]
for (const [a, b] of friends) union(a, b)
console.log('groups:', groups)
const same = (a, b) => find(a) === find(b)
console.log(same(2, 0), same(4, 0))`,
    answer: 'groups: 3 · true false',
  },
  {
    code: `const parent = [0, 0, 1, 2, 3]
let hops = 0
function find(x) {
  let root = x
  while (parent[root] !== root) {
    root = parent[root]
    hops++
  }
  while (parent[x] !== root) {
    const next = parent[x]
    parent[x] = root
    x = next
  }
  return root
}
find(4)
console.log(hops, parent.join(' '))
hops = 0
find(4), find(3), find(2)
console.log(hops)`,
    answer: '4 0 0 0 0 0 · 3',
  },
]
