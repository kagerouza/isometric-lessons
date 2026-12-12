/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `function dijkstra(g, start) {
  const dist = { [start]: 0 }
  const done = new Set()
  const pq = [[0, start]]
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0])
    const [d, node] = pq.shift()
    if (done.has(node)) continue
    done.add(node)
    for (const [to, w] of Object.entries(g[node])) {
      if (d + w < (dist[to] ?? Infinity)) {
        dist[to] = d + w
        pq.push([d + w, to])
      }
    }
  }
  return dist
}
const graph = {
  S: { A: 2, B: 5 },
  A: { T: 1 },
  B: { A: -4 },
  T: {},
}
console.log(dijkstra(graph, 'S'))`,
    answer: '{ S: 0, A: 1, B: 5, T: 3 }',
  },
  {
    code: `const graph = {
  S: { A: 10, B: 1 },
  B: { C: 1 },
  C: { A: 1 },
  A: {},
}
const dist = { S: 0 }
const done = new Set()
const pq = [[0, 'S']]
let pops = 0
let stale = 0
while (pq.length) {
  pq.sort((a, b) => a[0] - b[0])
  const [d, node] = pq.shift()
  pops++
  if (done.has(node)) {
    stale++
    continue
  }
  done.add(node)
  for (const [to, w] of Object.entries(graph[node])) {
    if (d + w < (dist[to] ?? Infinity)) {
      dist[to] = d + w
      pq.push([d + w, to])
    }
  }
}
console.log(\`pops \${pops} stale \${stale} A \${dist.A}\`)`,
    answer: 'pops 5 stale 1 A 3',
  },
  {
    code: `const graph = {
  S: { A: 10, B: 9 },
  B: { A: 0 },
  A: { T: 1 },
  T: {},
}
const dist = { S: 0 }
const done = new Set()
const order = []
const pq = [[0, 'S']]
while (pq.length) {
  pq.sort() // no compare function
  const [d, node] = pq.shift()
  if (done.has(node)) continue
  done.add(node)
  order.push(node)
  for (const [to, w] of Object.entries(graph[node])) {
    if (d + w < (dist[to] ?? Infinity)) {
      dist[to] = d + w
      pq.push([d + w, to])
    }
  }
}
console.log(order.join(' '), dist.A, dist.T)`,
    answer: 'S A T B 9 11',
  },
]
