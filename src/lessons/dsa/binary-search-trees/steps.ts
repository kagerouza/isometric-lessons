import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/dsa/binary-search-trees`). Output copied
 * verbatim. The sorted keys get their own named array on purpose: a line starting with `[` right after
 * `root = null` would be parsed as `null[...]` (no automatic semicolon there).
 */
export const code = `class Node {
  l = null
  r = null
  constructor(v) { this.v = v }
}
let root = null
function insert(v) {
  if (!root) return (root = new Node(v))
  let n = root
  while (true) {
    const side = v < n.v ? 'l' : 'r'
    if (!n[side]) return (n[side] = new Node(v))
    n = n[side]
  }
}
function find(v) {
  let n = root
  let steps = 0
  while (n) {
    steps++
    if (v === n.v) break
    n = v < n.v ? n.l : n.r
  }
  const how = n ? 'found' : 'missing'
  console.log(\`find \${v}: \${how}, \${steps} step(s)\`)
}

const mixed = [50, 30, 70, 20, 40, 60, 80]
mixed.forEach(insert)
find(60)
find(65)

const sorted = [10, 20, 30, 40, 50, 60, 70]
root = null
sorted.forEach(insert)
find(70)`

/** idle = stored; path = passed on the way down; visit = being compared now; added = just inserted;
 *  found = the key find() was looking for; cost = one step of a walk down a degenerate tree. */
export type NodeState = 'idle' | 'path' | 'visit' | 'added' | 'found' | 'cost'

export interface Step extends BaseStep {
  /** Which tree is on the floor: the balanced one from mixed input or the chain from sorted input. */
  tree: 'mixed' | 'sorted'
  /** Keys present, with their state. */
  nodes: Record<number, NodeState>
  /** What the operation plate on the back row says. */
  op?: string
  /** The empty child slot where find() fell off the tree. */
  missing?: boolean
  /** The front counter plate. */
  counter: string
}

const L = ['find 60: found, 3 step(s)', 'find 65: missing, 3 step(s)', 'find 70: found, 7 step(s)']
const ALL: Record<number, NodeState> = { 50: 'idle', 30: 'idle', 70: 'idle', 20: 'idle', 40: 'idle', 60: 'idle', 80: 'idle' }
const CHAIN: Record<number, NodeState> = { 10: 'idle', 20: 'idle', 30: 'idle', 40: 'idle', 50: 'idle', 60: 'idle', 70: 'idle' }

export const steps: Step[] = [
  {
    title: 'The first key is the root',
    caption: 'insert(50) finds an empty tree, so 50 becomes the root. Every later key starts its trip here.',
    line: 8,
    tree: 'mixed',
    nodes: { 50: 'added' },
    op: 'insert 50',
    counter: '1 node · height 1',
    out: [],
  },
  {
    title: 'Smaller goes left',
    caption: '30 < 50, so 30 belongs on the left. The left child of 50 is empty, and 30 takes it.',
    line: 12,
    tree: 'mixed',
    nodes: { 50: 'visit', 30: 'added' },
    op: 'insert 30: < 50, left',
    counter: '2 nodes · height 2',
    out: [],
  },
  {
    title: 'Larger goes right',
    caption: '70 > 50, so it goes right. That one rule, applied at every node, keeps the whole tree sorted from left to right.',
    line: 11,
    tree: 'mixed',
    nodes: { 50: 'visit', 30: 'idle', 70: 'added' },
    op: 'insert 70: > 50, right',
    counter: '3 nodes · height 2',
    out: [],
  },
  {
    title: '40: left, then right',
    caption:
      '40 < 50 goes left to 30, and 40 > 30 goes right. The loop on line 13 walks down one level per comparison until it finds an empty slot.',
    line: 13,
    tree: 'mixed',
    nodes: { 50: 'path', 30: 'visit', 70: 'idle', 20: 'idle', 40: 'added' },
    op: 'insert 40: > 30, right',
    counter: '5 nodes · height 3',
    out: [],
  },
  {
    title: '60 and 80 fill the right side',
    caption: '60 goes right of 50, then left of 70. 80 goes right twice. Seven keys now sit on just three levels.',
    line: 29,
    tree: 'mixed',
    nodes: { ...ALL, 50: 'path', 70: 'visit', 60: 'added' },
    op: 'insert 60: < 70, left',
    counter: '7 nodes · height 3',
    out: [],
  },
  {
    title: 'find(60): right of 50',
    caption: 'find() follows the same rule. 60 > 50, so the whole left side, with 20, 30 and 40, can be skipped.',
    line: 22,
    tree: 'mixed',
    nodes: { ...ALL, 50: 'visit' },
    op: 'find 60: > 50, right',
    counter: 'steps: 1',
    out: [],
  },
  {
    title: 'Left of 70',
    caption: '60 < 70, so go left. Each comparison drops one level and throws away half of what is left below.',
    line: 22,
    tree: 'mixed',
    nodes: { ...ALL, 50: 'path', 70: 'visit' },
    op: 'find 60: < 70, left',
    counter: 'steps: 2',
    out: [],
  },
  {
    title: 'Found in 3 steps',
    caption: '60 === 60. Three comparisons for seven keys: the number of steps is the height of the tree, not the number of nodes.',
    line: 25,
    tree: 'mixed',
    nodes: { ...ALL, 50: 'path', 70: 'path', 60: 'found' },
    op: 'find 60: === 60',
    counter: 'steps: 3',
    out: L.slice(0, 1),
  },
  {
    title: 'A missing key costs the same',
    caption:
      '65 follows the path to 60, then needs 60’s right child, which is null. Three steps prove 65 is not in the tree.',
    line: 25,
    tree: 'mixed',
    nodes: { ...ALL, 50: 'path', 70: 'path', 60: 'visit' },
    op: 'find 65: > 60, null',
    missing: true,
    counter: 'steps: 3',
    out: L.slice(0, 2),
  },
  {
    title: 'Same keys, sorted order',
    caption:
      'Now insert 10, 20 … 70 in order. Each new key is larger than everything before it, so it always goes right. No node ever gets a left child.',
    line: 35,
    tree: 'sorted',
    nodes: { ...CHAIN, 70: 'added' },
    op: 'insert 70: right ×6',
    counter: '7 nodes · height 7',
    out: L.slice(0, 2),
  },
  {
    title: 'find(70) walks every node',
    caption:
      'The tree is a linked list leaning right. Finding 70 compares against all seven keys: O(n), no better than scanning an array.',
    line: 36,
    tree: 'sorted',
    nodes: { 10: 'cost', 20: 'cost', 30: 'cost', 40: 'cost', 50: 'cost', 60: 'cost', 70: 'found' },
    op: 'find 70: right ×6',
    counter: 'steps: 7',
    out: L,
  },
  {
    title: 'Height is the whole cost',
    caption:
      'Balanced, a tree of n keys is about log₂ n levels tall: 20 levels for a million. Self-balancing trees (red-black, AVL) rotate nodes on insert to keep it that way.',
    tree: 'sorted',
    nodes: { ...CHAIN, 70: 'found' },
    counter: 'height 7, could be 3',
    out: L,
  },
]
