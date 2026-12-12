import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node graph-traversal.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/graph-traversal`).
 * Output copied verbatim. The graph: A–B, A–C, B–D, C–E, D–F, E–F (undirected, stored both ways).
 * Container entries carry an id per push, because the DFS stack can hold the same node more than once.
 */
export const code = `const graph = {
  A: ['B', 'C'], B: ['A', 'D'], C: ['A', 'E'],
  D: ['B', 'F'], E: ['C', 'F'], F: ['D', 'E'],
}

function bfs(start) {
  const seen = new Set([start])
  const queue = [start]
  const order = []
  while (queue.length) {
    const node = queue.shift()
    order.push(node)
    for (const next of graph[node]) {
      if (seen.has(next)) continue
      seen.add(next)
      queue.push(next)
    }
  }
  return order.join(' ')
}
function dfs(start) {
  const seen = new Set()
  const stack = [start]
  const order = []
  while (stack.length) {
    const node = stack.pop()
    if (seen.has(node)) continue
    seen.add(node)
    order.push(node)
    for (const next of graph[node]) stack.push(next)
  }
  return order.join(' ')
}

console.log('bfs:', bfs('A'))
console.log('dfs:', dfs('A'))`

export type NodeId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'

export interface Entry {
  /** Unique per push: `A0`, `B1`… */
  id: string
  node: NodeId
}

export interface Step extends BaseStep {
  mode: 'bfs' | 'dfs'
  /** Visit order so far. */
  order: NodeId[]
  /** The queue (front first) or the stack (bottom first). */
  box: Entry[]
  /** The node just taken out and visited. */
  current?: NodeId
  /** A node taken out but skipped: already seen. */
  skip?: NodeId
}

const e = (id: string): Entry => ({ id, node: id[0] as NodeId })
const L = ['bfs: A B C D E F', 'dfs: A C E F D B']

export const steps: Step[] = [
  {
    title: 'Six nodes, six edges',
    caption:
      'The graph is an adjacency list: each node maps to its neighbours. Every edge is listed from both ends. B and C are one hop from A, D and E two, F three.',
    line: 1,
    mode: 'bfs',
    order: [],
    box: [],
    out: [],
  },
  {
    title: 'BFS: A out, B and C in',
    caption:
      'BFS starts with A in a queue and marks it seen. shift takes A from the front, and its unseen neighbours B and C go in at the back.',
    line: 16,
    mode: 'bfs',
    order: ['A'],
    box: [e('B'), e('C')],
    current: 'A',
    out: [],
  },
  {
    title: 'B out, D in',
    caption: 'B is at the front, so B is next. A is already seen and is skipped; D is new and joins the back of the queue, behind C.',
    line: 16,
    mode: 'bfs',
    order: ['A', 'B'],
    box: [e('C'), e('D')],
    current: 'B',
    out: [],
  },
  {
    title: 'C out, E in',
    caption: 'C was queued before D, so C goes before D. Everything one hop from A comes out before anything two hops away.',
    line: 16,
    mode: 'bfs',
    order: ['A', 'B', 'C'],
    box: [e('D'), e('E')],
    current: 'C',
    out: [],
  },
  {
    title: 'D out, F in',
    caption: 'D adds F. F is now marked seen, so when E looks at it next, it will not be queued twice.',
    line: 16,
    mode: 'bfs',
    order: ['A', 'B', 'C', 'D'],
    box: [e('E'), e('F')],
    current: 'D',
    out: [],
  },
  {
    title: 'E out, nothing new',
    caption: 'Both of E’s neighbours, C and F, are already seen. Marking nodes when they are queued, not when they are visited, keeps every node in the queue at most once.',
    line: 14,
    mode: 'bfs',
    order: ['A', 'B', 'C', 'D', 'E'],
    box: [e('F')],
    current: 'E',
    out: [],
  },
  {
    title: 'BFS order: rings around A',
    caption:
      'F comes out last and the queue is empty. The order is A, then B C, then D E, then F: ring by ring, by number of hops. That is why BFS finds shortest paths in unweighted graphs.',
    line: 35,
    mode: 'bfs',
    order: ['A', 'B', 'C', 'D', 'E', 'F'],
    box: [],
    current: 'F',
    out: L.slice(0, 1),
  },
  {
    title: 'DFS: same loop, a stack',
    caption:
      'dfs swaps the queue for a stack: pop takes from the end. A comes out, and B and C are pushed. The last one pushed, C, is on top.',
    line: 30,
    mode: 'dfs',
    order: ['A'],
    box: [e('B1'), e('C2')],
    current: 'A',
    out: L.slice(0, 1),
  },
  {
    title: 'C before B',
    caption: 'pop takes C, not B. C pushes its neighbours A and E, and E is now on top. B waits at the bottom.',
    line: 26,
    mode: 'dfs',
    order: ['A', 'C'],
    box: [e('B1'), e('A3'), e('E4')],
    current: 'C',
    out: L.slice(0, 1),
  },
  {
    title: 'Diving: E, then F',
    caption: 'E is popped and pushes C and F. F is popped next and pushes D and E. Each step goes one hop further from A instead of finishing A’s neighbours first.',
    line: 30,
    mode: 'dfs',
    order: ['A', 'C', 'E', 'F'],
    box: [e('B1'), e('A3'), e('C5'), e('D7'), e('E8')],
    current: 'F',
    out: L.slice(0, 1),
  },
  {
    title: 'E again: skip',
    caption:
      'This dfs marks a node seen when it is popped, so the stack can hold duplicates. E comes out a second time, seen.has(E) is true, and the loop continues.',
    line: 27,
    mode: 'dfs',
    order: ['A', 'C', 'E', 'F'],
    box: [e('B1'), e('A3'), e('C5'), e('D7')],
    skip: 'E',
    out: L.slice(0, 1),
  },
  {
    title: 'D, then B at last',
    caption: 'D is popped and pushes B and F. F is skipped, and B, pushed first of all, is visited last.',
    line: 29,
    mode: 'dfs',
    order: ['A', 'C', 'E', 'F', 'D', 'B'],
    box: [e('B1'), e('A3'), e('C5'), e('A11'), e('D12')],
    current: 'B',
    out: L.slice(0, 1),
  },
  {
    title: 'Drain the leftovers',
    caption: 'The five entries left are all seen nodes, popped and skipped one by one. The stack empties and dfs returns A C E F D B.',
    line: 36,
    mode: 'dfs',
    order: ['A', 'C', 'E', 'F', 'D', 'B'],
    box: [],
    out: L,
  },
  {
    title: 'The container is the algorithm',
    caption:
      'Same graph, same loop, two orders. A queue (first in, first out) spreads out in rings. A stack (last in, first out) follows one path as far as it goes. Both visit each node once: O(V + E).',
    mode: 'dfs',
    order: ['A', 'C', 'E', 'F', 'D', 'B'],
    box: [],
    out: L,
  },
]
