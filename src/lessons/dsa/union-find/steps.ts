import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node union-find.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/union-find`).
 * Output copied verbatim (three runs, identical). Parent array after all links: 0 0 0 2 0 4 4 6 0, size[0] = 9.
 * Without compression each round is find(7) 3 hops (7→6→4→0) + find(3) 2 hops (3→2→0): 5 × 5 = 25.
 * With compression the first round is 3 + 2 and re-points 7, 6 and 3 at 0; the next four rounds are 1 + 1: 5 + 8 = 13.
 */
export const code = `const parent = [...Array(9).keys()] // 9 machines
const size = Array(9).fill(1)
let groups = 9, hops = 0, compress = false

function find(x) {
  let root = x
  while (parent[root] !== root) {
    root = parent[root]
    hops++
  }
  while (compress && parent[x] !== root) {
    const next = parent[x]
    parent[x] = root // point straight at the root
    x = next
  }
  return root
}
function union(a, b) {
  let ra = find(a), rb = find(b)
  if (ra === rb)
    return console.log(\`\${a}-\${b}: same group\`)
  if (size[ra] < size[rb]) [ra, rb] = [rb, ra]
  parent[rb] = ra // smaller tree goes under
  size[ra] += size[rb]
  groups--
}

const links = [[0, 1], [2, 3], [0, 2], [4, 5],
  [6, 7], [4, 6], [0, 4], [8, 3], [1, 5]]
for (const [a, b] of links) union(a, b)
console.log('groups:', groups)
for (compress of [false, true]) {
  hops = 0 // is 7 linked to 3? ask 5 times
  for (let i = 0; i < 5; i++) find(7), find(3)
  console.log(\`compress \${compress}: \${hops} hops\`)
}`

export interface Step extends BaseStep {
  /** parent[i] for machines 0..8. */
  parent: number[]
  /** Group size per root (only roots are read). */
  size: number[]
  /** Machines on the find path this step follows, start first. */
  path?: number[]
  /** The two roots a union just joined: [new root, root that went under]. */
  joined?: [number, number]
  /** Machines whose parent pointer was just re-pointed at the root. */
  compressed?: number[]
  /** Two machines found already in the same group. */
  same?: [number, number]
  groups: number
  /** The hops counter plate, when the lesson is counting. */
  hops?: string
}

const L = ['1-5: same group', 'groups: 1', 'compress false: 25 hops', 'compress true: 13 hops']
const ID = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const ONES = [1, 1, 1, 1, 1, 1, 1, 1, 1]
const BUILT = [0, 0, 0, 2, 0, 4, 4, 6, 0]
const FLAT = [0, 0, 0, 0, 0, 4, 0, 0, 0]
const S9 = [9, 1, 2, 1, 4, 1, 2, 1, 1]

export const steps: Step[] = [
  {
    title: 'Nine machines, nine groups',
    caption:
      'Each machine starts as its own group: parent[i] is i, so every machine is a root. Two machines are in the same group when following parent pointers leads both to the same root.',
    line: 1,
    parent: ID,
    size: ONES,
    groups: 9,
    out: [],
  },
  {
    title: 'Link 0-1 and 2-3',
    caption:
      'union finds both roots and points one at the other. 1 now points at 0, and 3 at 2. One pointer write per link, and the group count drops by one each time.',
    line: 23,
    parent: [0, 0, 2, 2, 4, 5, 6, 7, 8],
    size: [2, 1, 2, 1, 1, 1, 1, 1, 1],
    joined: [2, 3],
    groups: 7,
    out: [],
  },
  {
    title: 'Link 0-2: two trees become one',
    caption:
      'union(0, 2) never touches 1 or 3. It only re-points root 2 at root 0, and the whole tree under 2 comes along. 3 is now two hops from its root: 3 → 2 → 0.',
    line: 23,
    parent: [0, 0, 0, 2, 4, 5, 6, 7, 8],
    size: [4, 1, 2, 1, 1, 1, 1, 1, 1],
    joined: [0, 2],
    groups: 6,
    out: [],
  },
  {
    title: 'The same on the right: 4-5, 6-7, 4-6',
    caption:
      'Three more links build a second group of four with root 4. Each union is two finds and one pointer write.',
    line: 30,
    parent: [0, 0, 0, 2, 4, 4, 4, 6, 8],
    size: [4, 1, 2, 1, 4, 1, 2, 1, 1],
    joined: [4, 6],
    groups: 3,
    out: [],
  },
  {
    title: 'Link 0-4: equal sizes, 4 goes under 0',
    caption:
      'Both groups have 4 machines, so either root may go under; the code keeps the first. 7 is now the deepest machine: 7 → 6 → 4 → 0, three hops.',
    line: 23,
    parent: [0, 0, 0, 2, 0, 4, 4, 6, 8],
    size: [8, 1, 2, 1, 4, 1, 2, 1, 1],
    joined: [0, 4],
    groups: 2,
    out: [],
  },
  {
    title: 'Link 8-3: the smaller tree goes under',
    caption:
      'union(8, 3) finds roots 8 (size 1) and 0 (size 8) and swaps them, so 8 hangs under 0. The other way round, all eight would sit one hop deeper. Union by size keeps trees at most log₂ n deep.',
    line: 22,
    parent: BUILT,
    size: S9,
    joined: [0, 8],
    groups: 1,
    out: [],
  },
  {
    title: '1-5: already linked',
    caption:
      'find(1) and find(5) both reach 0, so the link adds nothing. That check is how Kruskal’s algorithm skips an edge that would close a loop, and how a network tool spots a redundant cable.',
    line: 21,
    parent: BUILT,
    size: S9,
    path: [5, 4, 0],
    same: [1, 5],
    groups: 1,
    out: L.slice(0, 1),
  },
  {
    title: 'Without compression: 5 hops per question',
    caption:
      'Is 7 linked to 3? find(7) walks 3 pointers, find(3) walks 2. Nothing changes between questions, so asking five times walks the same 25 pointers.',
    line: 34,
    parent: BUILT,
    size: S9,
    path: [7, 6, 4, 0],
    groups: 1,
    hops: 'hops: 25',
    out: L.slice(0, 3),
  },
  {
    title: 'With compression: the first find flattens the path',
    caption:
      'The first find(7) still walks 3 hops, then its second loop points 7 and 6 straight at 0. find(3) does the same for 3. The trees are now nearly flat.',
    line: 13,
    parent: FLAT,
    size: S9,
    compressed: [7, 6, 3],
    groups: 1,
    hops: 'hops: 5 so far',
    out: L.slice(0, 3),
  },
  {
    title: 'Then one hop each: 13 in total',
    caption:
      'The next four questions cost 1 + 1 hops: 5 + 8 = 13 instead of 25. With both tricks, find is close to O(1) per call: the bound is the inverse Ackermann function, below 5 for any real n.',
    line: 35,
    parent: FLAT,
    size: S9,
    path: [7, 0],
    groups: 1,
    hops: 'hops: 13',
    out: L,
  },
]
