import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node tries.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/tries`).
 * Output copied verbatim. Node ids are the path from the root: 'c', 'ca', 'car', 'cart'…
 */
export const code = `const root = { kids: {}, end: false }

function insert(word) {
  let node = root
  let added = 0
  for (const ch of word) {
    if (!node.kids[ch]) {
      node.kids[ch] = { kids: {}, end: false }
      added++
    }
    node = node.kids[ch]
  }
  node.end = true
  console.log(\`insert \${word}: \${added} new node(s)\`)
}
function complete(prefix) {
  let node = root
  for (const ch of prefix) {
    node = node.kids[ch]
    if (!node) return []
  }
  const found = []
  const walk = (n, word) => {
    if (n.end) found.push(word)
    for (const c in n.kids) walk(n.kids[c], word + c)
  }
  walk(node, prefix)
  return found
}

insert('car')
insert('cat')
insert('cart')
insert('dog')
console.log(complete('ca'))
console.log(complete('cu'))`

export type NodeId = 'root' | 'c' | 'ca' | 'car' | 'cart' | 'cat' | 'd' | 'do' | 'dog'

export interface Step extends BaseStep {
  /** Nodes that exist so far. */
  nodes: NodeId[]
  /** Nodes whose `end` flag is true: a whole word stops here. */
  ends: NodeId[]
  /** Nodes walked through this step (existing ones). */
  path?: NodeId[]
  /** Nodes created this step. */
  fresh?: NodeId[]
  /** The word-end the subtree walk just reached. */
  hit?: NodeId
  /** The node where the lookup found no child to follow. */
  miss?: NodeId
  /** What the plate in front says. */
  status: string
}

const L = [
  'insert car: 3 new node(s)',
  'insert cat: 1 new node(s)',
  'insert cart: 1 new node(s)',
  'insert dog: 3 new node(s)',
  "[ 'car', 'cart', 'cat' ]",
  '[]',
]
const upto = (n: number) => L.slice(0, n)
const ALL: NodeId[] = ['root', 'c', 'ca', 'car', 'cat', 'cart', 'd', 'do', 'dog']
const ENDS: NodeId[] = ['car', 'cat', 'cart', 'dog']

export const steps: Step[] = [
  {
    title: 'One empty root',
    caption:
      'A trie starts as a single node with no letters. Each node holds a map of children, one per next letter, and an end flag that says whether a word stops here.',
    line: 1,
    nodes: ['root'],
    ends: [],
    status: '1 node',
    out: [],
  },
  {
    title: 'insert car: three new nodes',
    caption:
      'The root has no c child, so insert creates one, then a under it, then r under that. One node per letter, each a step further from the root.',
    line: 8,
    nodes: ['root', 'c', 'ca', 'car'],
    ends: [],
    path: ['root'],
    fresh: ['c', 'ca', 'car'],
    status: 'insert car · +3 nodes',
    out: [],
  },
  {
    title: 'The end flag marks a word',
    caption:
      'After the last letter, node.end = true. The word is not stored anywhere: it is the path of letters from the root down to a node whose flag is set.',
    line: 13,
    nodes: ['root', 'c', 'ca', 'car'],
    ends: ['car'],
    path: ['root', 'c', 'ca', 'car'],
    status: 'insert car · +3 nodes',
    out: upto(1),
  },
  {
    title: 'cat reuses c and a',
    caption: 'insert("cat") follows the existing c and a nodes, so only t is new. Words with a shared prefix share the nodes for it.',
    line: 32,
    nodes: ['root', 'c', 'ca', 'car', 'cat'],
    ends: ['car', 'cat'],
    path: ['root', 'c', 'ca'],
    fresh: ['cat'],
    status: 'insert cat · +1 node',
    out: upto(2),
  },
  {
    title: 'cart grows out of car',
    caption:
      'cart walks c, a, r and adds one t below r. r keeps its end flag, so the trie now holds both car and cart on one branch.',
    line: 33,
    nodes: ['root', 'c', 'ca', 'car', 'cat', 'cart'],
    ends: ['car', 'cat', 'cart'],
    path: ['root', 'c', 'ca', 'car'],
    fresh: ['cart'],
    status: 'insert cart · +1 node',
    out: upto(3),
  },
  {
    title: 'dog starts a new branch',
    caption: 'Nothing under the root starts with d, so dog pays for all three letters.',
    line: 34,
    nodes: ALL,
    ends: ENDS,
    path: ['root'],
    fresh: ['d', 'do', 'dog'],
    status: 'insert dog · +3 nodes',
    out: upto(4),
  },
  {
    title: '13 letters, 8 nodes',
    caption:
      'Four words with 13 letters between them need only 8 letter nodes. The more words share prefixes, the more the trie saves, which is why it suits dictionaries and autocomplete.',
    line: 34,
    nodes: ALL,
    ends: ENDS,
    status: '4 words · 8 letter nodes',
    out: upto(4),
  },
  {
    title: 'complete("ca"): walk the prefix',
    caption:
      'complete follows one child per letter of the prefix: root, c, a. That is two steps, however many words the trie holds.',
    line: 19,
    nodes: ALL,
    ends: ENDS,
    path: ['root', 'c', 'ca'],
    status: "complete('ca')",
    out: upto(4),
  },
  {
    title: 'Walk the subtree: car',
    caption:
      'Every word starting with ca lives below the a node. walk visits that subtree depth first and collects each node with the end flag. r is the first: car.',
    line: 24,
    nodes: ALL,
    ends: ENDS,
    path: ['ca'],
    hit: 'car',
    status: 'found: car',
    out: upto(4),
  },
  {
    title: 'Deeper first: cart',
    caption: 'Before leaving r, walk goes into its child t and finds cart. Children are visited in the order they were added.',
    line: 25,
    nodes: ALL,
    ends: ENDS,
    path: ['ca', 'car'],
    hit: 'cart',
    status: 'found: car, cart',
    out: upto(4),
  },
  {
    title: 'Then the other branch: cat',
    caption: 'Back at a, the next child is t: cat. The subtree is done, and the three words print in walk order.',
    line: 35,
    nodes: ALL,
    ends: ENDS,
    path: ['ca'],
    hit: 'cat',
    status: 'found: car, cart, cat',
    out: upto(5),
  },
  {
    title: 'complete("cu"): no u under c',
    caption:
      'The walk reaches c, but c has no u child. node becomes undefined and complete returns an empty array right away, without looking at a single word.',
    line: 20,
    nodes: ALL,
    ends: ENDS,
    path: ['root', 'c'],
    miss: 'c',
    status: "complete('cu') · no u",
    out: upto(6),
  },
  {
    title: 'Cost follows the prefix',
    caption:
      'Lookup costs one step per letter of the prefix, plus the size of the subtree it collects. The number of words stored elsewhere in the trie never enters into it.',
    nodes: ALL,
    ends: ENDS,
    status: '4 words · 8 letter nodes',
    out: upto(6),
  },
]
