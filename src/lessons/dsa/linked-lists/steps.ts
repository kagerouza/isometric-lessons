import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node linked-lists.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/linked-lists`).
 * Output copied verbatim. In the last line, at(3) runs before the template reads hops, so it prints 3.
 */
export const code = `class ListNode {
  constructor(value, next = null) {
    this.value = value
    this.next = next
  }
}
let head = null
let hops = 0

function prepend(value) {
  head = new ListNode(value, head)
}
function at(i) {
  let node = head
  for (hops = 0; hops < i; hops++) node = node.next
  return node
}
function insertAfter(node, value) {
  node.next = new ListNode(value, node.next)
}
function print() {
  const out = []
  for (let n = head; n; n = n.next) out.push(n.value)
  console.log(out.join(' → '))
}

prepend('d')
prepend('b')
prepend('a')
print()
const b = at(1)
console.log(\`at(1) = \${b.value}, \${hops} hop(s)\`)
insertAfter(b, 'c')
print()
console.log(\`at(3) = \${at(3).value}, \${hops} hop(s)\`)`

export type NodeId = 'a' | 'b' | 'c' | 'd'

export interface Step extends BaseStep {
  /** Every node that exists, with where its next pointer goes (null = end of the list). */
  nodes: { id: NodeId; next: NodeId | null }[]
  /** What head points at. */
  head: NodeId | null
  /** The node just created or whose next pointer was just written. */
  focus?: NodeId
  /** A pointer written this step: head, or a node's next. */
  wrote?: 'head' | NodeId
  /** Where at()'s `node` variable points. */
  cursor?: NodeId
  /** at() has returned: the cursor's node is the answer. */
  found?: boolean
  /** The hops counter, while at() runs or right after. */
  hops?: number
}

const L = ['a → b → d', 'at(1) = b, 1 hop(s)', 'a → b → c → d', 'at(3) = d, 3 hop(s)']
const ABD: Step['nodes'] = [
  { id: 'd', next: null },
  { id: 'b', next: 'd' },
  { id: 'a', next: 'b' },
]
const ABCD: Step['nodes'] = [
  { id: 'd', next: null },
  { id: 'b', next: 'c' },
  { id: 'a', next: 'b' },
  { id: 'c', next: 'd' },
]

export const steps: Step[] = [
  {
    title: 'Nodes, not slots',
    caption:
      'A linked list is not one block of memory. Each value lives in its own small object, a node, wherever the heap had room, and holds a pointer to the next node.',
    line: 1,
    nodes: [],
    head: null,
    out: [],
  },
  {
    title: 'prepend d',
    caption: 'A new node for d, with next = head, which is still null. Then head points at it. The list is one node long.',
    line: 27,
    nodes: [{ id: 'd', next: null }],
    head: 'd',
    focus: 'd',
    wrote: 'head',
    out: [],
  },
  {
    title: 'prepend b',
    caption: 'b’s node is created pointing at the old head, d. Then head moves to b. Nothing about d changed.',
    line: 28,
    nodes: [
      { id: 'd', next: null },
      { id: 'b', next: 'd' },
    ],
    head: 'b',
    focus: 'b',
    wrote: 'head',
    out: [],
  },
  {
    title: 'prepend a: still one step',
    caption:
      'Adding at the front is one new node and one pointer write, however long the list is: O(1). An array’s unshift would have shifted every element.',
    line: 29,
    nodes: ABD,
    head: 'a',
    focus: 'a',
    wrote: 'head',
    out: [],
  },
  {
    title: 'print follows the pointers',
    caption: 'print starts at head and follows next until it reaches null. The order comes from the arrows, not from where the nodes sit.',
    line: 30,
    nodes: ABD,
    head: 'a',
    out: L.slice(0, 1),
  },
  {
    title: 'at(1) starts at head',
    caption: 'There is no address arithmetic for “the second node”. at() can only start where head points and count hops.',
    line: 14,
    nodes: ABD,
    head: 'a',
    cursor: 'a',
    hops: 0,
    out: L.slice(0, 1),
  },
  {
    title: 'One hop to b',
    caption: 'node = node.next moves the cursor along one arrow and hops becomes 1. Index 1 took one hop.',
    line: 15,
    nodes: ABD,
    head: 'a',
    cursor: 'b',
    hops: 1,
    found: true,
    out: L.slice(0, 1),
  },
  {
    title: 'at(1) = b',
    caption: 'Index i costs i hops: reading by position is O(n) in a linked list, where an array does it in one jump.',
    line: 32,
    nodes: ABD,
    head: 'a',
    cursor: 'b',
    hops: 1,
    found: true,
    out: L.slice(0, 2),
  },
  {
    title: 'insertAfter: the new node first',
    caption: 'c is created pointing at b’s old next, d. At this moment two arrows point at d, and the list itself has not changed yet.',
    line: 19,
    nodes: [
      { id: 'd', next: null },
      { id: 'b', next: 'd' },
      { id: 'a', next: 'b' },
      { id: 'c', next: 'd' },
    ],
    head: 'a',
    focus: 'c',
    wrote: 'c',
    out: L.slice(0, 2),
  },
  {
    title: 'Then b.next = c',
    caption:
      'One pointer write splices c in. No node moved. Once you hold the node, inserting after it is O(1), in the middle of any length.',
    line: 19,
    nodes: ABCD,
    head: 'a',
    focus: 'b',
    wrote: 'b',
    out: L.slice(0, 2),
  },
  {
    title: 'a → b → c → d',
    caption: 'print walks the new chain. c sits far from b in memory, but the arrows put it in second-to-last place.',
    line: 34,
    nodes: ABCD,
    head: 'a',
    out: L.slice(0, 3),
  },
  {
    title: 'at(3): walk again from head',
    caption: 'The list remembers nothing from the last walk. at(3) starts at a with hops at 0.',
    line: 14,
    nodes: ABCD,
    head: 'a',
    cursor: 'a',
    hops: 0,
    out: L.slice(0, 3),
  },
  {
    title: 'b, then c',
    caption: 'Two hops reach c. Each hop is a memory read at an address only the previous node knew.',
    line: 15,
    nodes: ABCD,
    head: 'a',
    cursor: 'c',
    hops: 2,
    out: L.slice(0, 3),
  },
  {
    title: 'at(3) = d, 3 hops',
    caption: 'The third hop lands on d. Three hops for index 3: the cost grows with the position you ask for.',
    line: 35,
    nodes: ABCD,
    head: 'a',
    cursor: 'd',
    hops: 3,
    found: true,
    out: L,
  },
  {
    title: 'The trade',
    caption:
      'Linked lists make insert and remove at a known node O(1) and lookup by position O(n). Arrays are the opposite. In JavaScript, arrays usually win anyway: scattered nodes are slow for the CPU cache.',
    nodes: ABCD,
    head: 'a',
    out: L,
  },
]
