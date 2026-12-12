/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const graph = {
  S: ['A', 'B'], A: ['C'], B: ['T'], C: ['T'], T: [],
}
const dist = { S: 0 }
const queue = ['S']
while (queue.length) {
  const node = queue.shift()
  for (const next of graph[node]) {
    if (next in dist) continue
    dist[next] = dist[node] + 1
    queue.push(next)
  }
}
console.log(dist.T, Object.keys(dist).join(' '))`,
    answer: '2 S A B C T',
  },
  {
    code: `const graph = {
  A: ['B', 'C'], B: ['A', 'D'], C: ['A', 'E'],
  D: ['B', 'F'], E: ['C', 'F'], F: ['D', 'E'],
}
const seen = new Set()
const order = []
function dfs(node) {
  seen.add(node)
  order.push(node)
  for (const next of graph[node])
    if (!seen.has(next)) dfs(next)
}
dfs('A')
console.log(order.join(' '))`,
    answer: 'A B D F E C',
  },
  {
    code: `const graph = {
  A: ['B', 'C'], B: ['A', 'D'],
  C: ['A', 'D'], D: ['B', 'C'],
}
// marks a node seen when it is visited, not queued
const seen = new Set()
const queue = ['A']
let shifts = 0
while (queue.length) {
  const node = queue.shift()
  shifts++
  if (seen.has(node)) continue
  seen.add(node)
  for (const next of graph[node])
    if (!seen.has(next)) queue.push(next)
}
console.log(seen.size, shifts)`,
    answer: '4 5',
  },
]
