import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node heap-snapshots.js`, or `node scripts/check-web-lesson.mjs src/lessons/debug/heap-snapshots`).
 * Output copied verbatim; identical over three runs. The sample hard-codes the Node 20 snapshot layout it reads:
 * edge_count is node field 4, node type 3 is "object", edge type 1 is "element" (an index), and edge types 5 and 6
 * are "shortcut" and "weak". The snapshot file is written to the current folder and deleted straight away.
 */
export const code = `const v8 = require('v8'), fs = require('fs')

class Session { constructor(id) { this.id = id } }
const cache = new Map()
const open = (id) => cache.set(id, new Session(id))
let close = (id) => {} // bug: cache keeps it

function report(label) {
  const file = v8.writeHeapSnapshot()
  const snap = JSON.parse(fs.readFileSync(file))
  fs.unlinkSync(file)
  const { nodes, edges, strings: str } = snap
  const N = snap.snapshot.meta.node_fields.length
  const name = (i) => str[nodes[i + 1]]
  const at = [0] // where each node's edges start
  for (let i = 0; i < nodes.length; i += N)
    at.push(at.at(-1) + nodes[i + 4] * 3)
  const from = new Map([[0, null]]) // retainers
  for (const i of from.keys()) // breadth-first
    for (let e = at[i / N]; e < at[i / N + 1];) {
      const [type, key, to] = edges.slice(e, e += 3)
      if (from.has(to) || type >= 5) continue
      from.set(to, [i, type === 1 ? key : str[key]])
    }
  const alive = [...from.keys()].filter((i) =>
    nodes[i] === 3 && name(i) === 'Session')
  console.log(\`\${label}: \${alive.length} alive\`)
  for (let i = alive[0], p, k; i; i = p) {
    ;[p, k] = from.get(i)
    if (name(p).startsWith('(')) break
    console.log(\`  \${k} in \${name(p) || 'array'}\`)
  }
}

for (const id of [1, 2, 3]) { open(id); close(id) }
report('after close')
close = (id) => cache.delete(id)
for (const id of [1, 2, 3]) close(id)
report('after fix')`

export type NodeId = 'roots' | 'ctx' | 'map' | 'arr' | 's1' | 's2' | 's3'

/**
 * rest: in memory, nothing special · idle: not reached yet / built-in · focus: this step's node · leak: reachable
 * but no longer wanted · freed: unreachable, will be collected.
 */
export type NodeState = 'rest' | 'idle' | 'focus' | 'leak' | 'freed'

export interface Step extends BaseStep {
  /** Nodes on the floor and their state; a missing node has been collected. */
  nodes: Partial<Record<NodeId, NodeState>>
  /** Edges drawn (child id → its retainer is fixed by the layout). */
  links: NodeId[]
  /** Edges lit as the retainer path. */
  path?: NodeId[]
  /** The counter plate on the front row. */
  counter?: { text: string; tone: 'neutral' | 'webapi' | 'micro' }
  /** Where to draw the alert ring. */
  ring?: NodeId
}

const ALL: NodeId[] = ['ctx', 'map', 'arr', 's1', 's2', 's3']
const all = (s: NodeState, extra: Partial<Record<NodeId, NodeState>> = {}) => ({
  roots: 'idle' as NodeState,
  ...Object.fromEntries(ALL.map((id) => [id, s])),
  ...extra,
})
const O1 = ['after close: 3 alive']
const PATH = ['  6 in array', '  table in Map', '  cache in system / Context']
const O3 = ['after fix: 0 alive']

export const steps: Step[] = [
  {
    title: 'A cache in module scope',
    caption:
      'open() puts each new Session into cache, a Map at the top of the module. Three Sessions, each held by the Map\u2019s internal table.',
    line: 35,
    nodes: all('rest', { s1: 'focus', s2: 'focus', s3: 'focus' }),
    links: ALL,
    out: [],
  },
  {
    title: 'close forgets the cache',
    caption:
      'close() is meant to end a session, but it never removes it from cache. The app is done with all three. The heap still points at every one of them.',
    line: 6,
    nodes: all('rest', { s1: 'leak', s2: 'leak', s3: 'leak' }),
    links: ALL,
    out: [],
  },
  {
    title: 'Write a heap snapshot',
    caption:
      'writeHeapSnapshot runs a full GC, then writes every object and every reference to a file. It is the same file the DevTools Memory tab saves and loads.',
    line: 9,
    nodes: all('rest', { s1: 'leak', s2: 'leak', s3: 'leak' }),
    links: ALL,
    counter: { text: 'snapshot', tone: 'neutral' },
    out: [],
  },
  {
    title: 'A graph in two flat arrays',
    caption:
      'nodes holds N numbers per object: type, name, id, size, edge count. edges holds three per reference: type, name, target. at[] says where each node\u2019s edges start.',
    line: 15,
    nodes: all('idle'),
    links: ALL,
    counter: { text: 'snapshot', tone: 'neutral' },
    out: [],
  },
  {
    title: 'Start at the GC roots',
    caption:
      'Node 0 is the root of the graph. The garbage collector starts there too: anything it can reach from the roots stays, everything else is freed.',
    line: 18,
    nodes: all('idle', { roots: 'focus' }),
    links: ALL,
    counter: { text: 'snapshot', tone: 'neutral' },
    out: [],
  },
  {
    title: 'Walk outward, remember who led here',
    caption:
      'The loop visits nodes breadth-first. Each newly reached node records its retainer: the node and the edge that reached it first. Here the Context leads to the Map.',
    line: 23,
    nodes: all('idle', { roots: 'rest', ctx: 'rest', map: 'focus' }),
    links: ALL,
    path: ['ctx', 'map'],
    counter: { text: 'snapshot', tone: 'neutral' },
    out: [],
  },
  {
    title: 'The Sessions are reachable',
    caption:
      'From the Map the walk reaches its table, and from the table all three Sessions. Weak edges are skipped (type 5 and up), because they don\u2019t keep anything alive.',
    line: 22,
    nodes: all('rest', { roots: 'rest', s1: 'leak', s2: 'leak', s3: 'leak' }),
    links: ALL,
    path: ['ctx', 'map', 'arr', 's1', 's2', 's3'],
    counter: { text: 'snapshot', tone: 'neutral' },
    out: [],
  },
  {
    title: 'Three alive',
    caption:
      'Counting reached objects named Session gives 3. In DevTools this is the Constructor column. A count that keeps growing between snapshots is the first sign of a leak.',
    line: 27,
    nodes: all('rest', { roots: 'rest', s1: 'leak', s2: 'leak', s3: 'leak' }),
    links: ALL,
    counter: { text: 'alive: 3', tone: 'webapi' },
    out: O1,
  },
  {
    title: 'Read the retainers back',
    caption:
      'Walking the recorded retainers from one Session up: element 6 of an array, the table of a Map, the cache variable of a Context. This is the Retainers panel in DevTools.',
    line: 31,
    nodes: all('rest', { roots: 'rest', s1: 'focus', s2: 'leak', s3: 'leak' }),
    links: ALL,
    path: ['ctx', 'map', 'arr', 's1'],
    counter: { text: 'alive: 3', tone: 'webapi' },
    ring: 's1',
    out: [...O1, ...PATH],
  },
  {
    title: 'system / Context is a scope',
    caption:
      'cache is a const that closures use, so V8 keeps it in a Context: the scope object of the module. That scope lives as long as the module does. The leak is the Map, not the Sessions.',
    line: 4,
    nodes: all('rest', { roots: 'rest', ctx: 'focus', s1: 'leak', s2: 'leak', s3: 'leak' }),
    links: ALL,
    path: ['ctx', 'map'],
    counter: { text: 'alive: 3', tone: 'webapi' },
    out: [...O1, ...PATH],
  },
  {
    title: 'The fix removes the edges',
    caption:
      'The fixed close() calls cache.delete(id). The table no longer points at the Sessions. Nothing else does either, so the next GC may free them.',
    line: 37,
    nodes: all('rest', { roots: 'rest', s1: 'freed', s2: 'freed', s3: 'freed' }),
    links: ['ctx', 'map', 'arr'],
    counter: { text: 'alive: 3', tone: 'webapi' },
    out: [...O1, ...PATH],
  },
  {
    title: 'The second snapshot proves it',
    caption:
      'The snapshot\u2019s own GC frees them, and the walk finds 0 alive. Always prove a leak fix with a second snapshot taken the same way, not by reading the code.',
    line: 39,
    nodes: { roots: 'rest', ctx: 'rest', map: 'rest', arr: 'rest' },
    links: ['ctx', 'map', 'arr'],
    counter: { text: 'alive: 0', tone: 'micro' },
    out: [...O1, ...PATH, ...O3],
  },
]
