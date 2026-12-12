import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node dijkstra.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/dijkstra`).
 * Output copied verbatim. Directed edges: S→A 4, S→B 1, B→A 2, A→T 1, B→T 6.
 * Array.prototype.sort is stable, so equal distances keep push order: [4, A] stays ahead of [4, T].
 */
export const code = `const graph = {
  S: { A: 4, B: 1 },
  A: { T: 1 },
  B: { A: 2, T: 6 },
  T: {},
}

function dijkstra(start) {
  const dist = { [start]: 0 }
  const done = new Set()
  const pq = [[0, start]]
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0])
    const [d, node] = pq.shift()
    if (done.has(node)) {
      console.log(\`skip \${node} \${d} (stale)\`)
      continue
    }
    done.add(node)
    console.log(\`settle \${node} \${d}\`)
    const edges = Object.entries(graph[node])
    for (const [to, w] of edges) {
      const nd = d + w
      if (nd < (dist[to] ?? Infinity)) {
        dist[to] = nd
        pq.push([nd, to])
      }
    }
  }
  return dist
}

console.log(dijkstra('S'))`

export type NodeId = 'S' | 'A' | 'B' | 'T'
export type EdgeId = 'SA' | 'SB' | 'BA' | 'AT' | 'BT'

export interface Entry {
  /** Stable per push, so an entry keeps its block while the queue is re-sorted. */
  id: string
  d: number
  node: NodeId
}

export interface Step extends BaseStep {
  /** Best distance found so far per node (missing = Infinity). */
  dist: Partial<Record<NodeId, number>>
  /** Settled nodes: their distance is final. */
  done: NodeId[]
  /** The priority queue, in array order. */
  pq: Entry[]
  /** The node being settled or relaxed from. */
  current?: NodeId
  /** Edges being relaxed this step. */
  relax?: EdgeId[]
  /** A node whose stale entry was just popped and skipped. */
  skip?: NodeId
}

const E = {
  s0: { id: 'e1', d: 0, node: 'S' },
  a4: { id: 'e2', d: 4, node: 'A' },
  b1: { id: 'e3', d: 1, node: 'B' },
  a3: { id: 'e4', d: 3, node: 'A' },
  t7: { id: 'e5', d: 7, node: 'T' },
  t4: { id: 'e6', d: 4, node: 'T' },
} satisfies Record<string, Entry>

const L = [
  'settle S 0',
  'settle B 1',
  'settle A 3',
  'skip A 4 (stale)',
  'settle T 4',
  'skip T 7 (stale)',
  '{ S: 0, A: 3, B: 1, T: 4 }',
]
const upto = (n: number) => L.slice(0, n)
const FINAL = { S: 0, A: 3, B: 1, T: 4 }

export const steps: Step[] = [
  {
    title: 'Edges with costs',
    caption:
      'Each edge has a weight: S to A costs 4, S to B costs 1, B to A costs 2. The question is the cheapest total cost from S to every node, not the fewest hops.',
    line: 1,
    dist: {},
    done: [],
    pq: [],
    out: [],
  },
  {
    title: 'S costs 0, everything else ∞',
    caption:
      'dist starts with S at 0; any node missing from dist counts as Infinity. The priority queue holds one entry, [0, S]: a distance and the node it leads to.',
    line: 11,
    dist: { S: 0 },
    done: [],
    pq: [E.s0],
    out: [],
  },
  {
    title: 'Take the smallest: settle S',
    caption:
      'Sort by distance, shift the smallest. S is not done yet, so it is settled: its distance, 0, is final. Nothing can ever reach S more cheaply.',
    line: 20,
    dist: { S: 0 },
    done: ['S'],
    pq: [],
    current: 'S',
    out: upto(1),
  },
  {
    title: 'Relax S’s edges',
    caption:
      'For each edge out of S, try d + w. 0 + 4 = 4 beats ∞ for A, and 0 + 1 = 1 beats ∞ for B. Both new distances are written to dist and pushed onto the queue.',
    line: 26,
    dist: { S: 0, A: 4, B: 1 },
    done: ['S'],
    pq: [E.a4, E.b1],
    current: 'S',
    relax: ['SA', 'SB'],
    out: upto(1),
  },
  {
    title: 'Sort: B comes first',
    caption: 'The queue is sorted by distance before every shift. [1, B] moves ahead of [4, A]: the closest unsettled node always comes out next.',
    line: 13,
    dist: { S: 0, A: 4, B: 1 },
    done: ['S'],
    pq: [E.b1, E.a4],
    out: upto(1),
  },
  {
    title: 'Settle B at 1',
    caption:
      'B comes out with 1. Every other route to B would start with an edge from S that already costs at least 1, so 1 is final.',
    line: 20,
    dist: { S: 0, A: 4, B: 1 },
    done: ['S', 'B'],
    pq: [E.a4],
    current: 'B',
    out: upto(2),
  },
  {
    title: 'A cheaper route to A',
    caption:
      'Through B, A costs 1 + 2 = 3, less than 4. dist.A becomes 3 and [3, A] is pushed. The old [4, A] cannot be found and removed cheaply, so it stays in the queue, now stale. T gets 7.',
    line: 25,
    dist: { S: 0, A: 3, B: 1, T: 7 },
    done: ['S', 'B'],
    pq: [E.a4, E.a3, E.t7],
    current: 'B',
    relax: ['BA', 'BT'],
    out: upto(2),
  },
  {
    title: 'Settle A at 3',
    caption: 'After sorting, [3, A] is first. A is settled at 3, the fresh entry, not the stale 4.',
    line: 20,
    dist: { S: 0, A: 3, B: 1, T: 7 },
    done: ['S', 'B', 'A'],
    pq: [E.a4, E.t7],
    current: 'A',
    out: upto(3),
  },
  {
    title: 'T drops from 7 to 4',
    caption: 'A to T costs 1, so T can be reached for 3 + 1 = 4. That beats 7: dist.T becomes 4 and [4, T] joins the queue. [7, T] is now stale too.',
    line: 25,
    dist: { S: 0, A: 3, B: 1, T: 4 },
    done: ['S', 'B', 'A'],
    pq: [E.a4, E.t7, E.t4],
    current: 'A',
    relax: ['AT'],
    out: upto(3),
  },
  {
    title: 'Stale [4, A]: skip',
    caption:
      'Sorting puts [4, A] first; sort is stable, so it stays ahead of [4, T], pushed later. But A is already done. The entry is skipped: this lazy deletion is cheaper than searching the queue.',
    line: 16,
    dist: { S: 0, A: 3, B: 1, T: 4 },
    done: ['S', 'B', 'A'],
    pq: [E.t4, E.t7],
    skip: 'A',
    out: upto(4),
  },
  {
    title: 'Settle T at 4',
    caption: 'T comes out with 4 and is settled. The cheapest route is S → B → A → T, three edges, even though S → B → T is only two.',
    line: 20,
    dist: { S: 0, A: 3, B: 1, T: 4 },
    done: ['S', 'B', 'A', 'T'],
    pq: [E.t7],
    current: 'T',
    out: upto(5),
  },
  {
    title: 'Stale [7, T]: skip',
    caption: 'The last entry belongs to a node already settled. It is skipped and the queue is empty, so the loop ends.',
    line: 16,
    dist: FINAL,
    done: ['S', 'B', 'A', 'T'],
    pq: [],
    skip: 'T',
    out: upto(6),
  },
  {
    title: 'Every distance is final',
    caption: 'dijkstra returns dist. Keys are in the order they were first written, which is why A prints before B.',
    line: 33,
    dist: FINAL,
    done: ['S', 'B', 'A', 'T'],
    pq: [],
    out: upto(7),
  },
  {
    title: 'Why settling is safe',
    caption:
      'A node comes out only when no queued distance is smaller. With weights of 0 or more, any other route passes through a node at least that far away and can only add cost. Negative weights break this.',
    dist: FINAL,
    done: ['S', 'B', 'A', 'T'],
    pq: [],
    out: upto(7),
  },
]
