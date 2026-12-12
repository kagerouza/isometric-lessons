import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node arrays-memory.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/arrays-memory`).
 * Output copied verbatim. `mem` stands in for the contiguous block of memory behind an array; insert and remove
 * do by hand the shifting that unshift, shift and splice do inside the engine.
 */
export const code = `const mem = []
let moves = 0

function push(v) {
  mem[mem.length] = v
}
function insert(i, v) {
  for (let k = mem.length; k > i; k--) {
    mem[k] = mem[k - 1]
    moves++
  }
  mem[i] = v
}
function remove(i) {
  for (let k = i; k < mem.length - 1; k++) {
    mem[k] = mem[k + 1]
    moves++
  }
  mem.length--
}
function log(op) {
  console.log(\`\${op}: [\${mem}] moves \${moves}\`)
  moves = 0
}

push('b')
push('c')
push('d')
log('push ×3')
insert(0, 'a')
log('insert at 0')
remove(1)
log('remove at 1')
console.log(\`mem[2] = \${mem[2]}\`)`

export interface Step extends BaseStep {
  /** Value id → slot index, for every value in a slot. */
  slots: Record<string, number>
  /** A value waiting on the back row to be written. */
  waiting?: string
  /** mem.length. */
  length: number
  /** The moves counter. */
  moves: number
  /** The value written this step. */
  focus?: string
  /** The value shifted this step (a move). */
  moving?: string
  /** The slot read by index this step. */
  read?: number
}

const L = ['push ×3: [b,c,d] moves 0', 'insert at 0: [a,b,c,d] moves 3', 'remove at 1: [a,c,d] moves 2', 'mem[2] = d']
const BCD = { b: 0, c: 1, d: 2 }
const ABCD = { a: 0, b: 1, c: 2, d: 3 }
const ACD = { a: 0, c: 1, d: 2 }

export const steps: Step[] = [
  {
    title: 'A row of slots',
    caption:
      'Behind an array is one block of memory cut into equal slots, numbered from 0. Slot i sits at a fixed distance from the start, so the engine can jump straight to it.',
    line: 1,
    slots: {},
    length: 0,
    moves: 0,
    out: [],
  },
  {
    title: 'push writes at the end',
    caption: 'push writes into slot mem.length, the first free one, and the length grows by one. Nothing else moves.',
    line: 26,
    slots: { b: 0 },
    focus: 'b',
    length: 1,
    moves: 0,
    out: [],
  },
  {
    title: 'Two more pushes',
    caption: 'c goes into slot 1 and d into slot 2. Each push is one write, however long the array already is: O(1).',
    line: 28,
    slots: BCD,
    focus: 'd',
    length: 3,
    moves: 0,
    out: [],
  },
  {
    title: 'Three pushes, zero moves',
    caption: 'The log confirms it: three values in, no value ever shifted.',
    line: 29,
    slots: BCD,
    length: 3,
    moves: 0,
    out: L.slice(0, 1),
  },
  {
    title: 'insert at 0: make room first',
    caption:
      'Slot 0 is taken, and slots cannot squeeze. To free it, every value has to step one slot right, starting from the end so nothing is overwritten. d moves from 2 to 3.',
    line: 9,
    slots: { b: 0, c: 1, d: 3 },
    waiting: 'a',
    moving: 'd',
    length: 3,
    moves: 1,
    out: L.slice(0, 1),
  },
  {
    title: 'c moves, then b',
    caption: 'c moves from 1 to 2. Each step right is one copy, and moves counts them.',
    line: 10,
    slots: { b: 0, c: 2, d: 3 },
    waiting: 'a',
    moving: 'c',
    length: 3,
    moves: 2,
    out: L.slice(0, 1),
  },
  {
    title: 'b moves: slot 0 is free',
    caption: 'b moves from 0 to 1. Three values shifted to make one gap: as many moves as there were elements.',
    line: 10,
    slots: { b: 1, c: 2, d: 3 },
    waiting: 'a',
    moving: 'b',
    length: 3,
    moves: 3,
    out: L.slice(0, 1),
  },
  {
    title: 'a goes into slot 0',
    caption: 'Only now can a be written. Inserting at the front of n values costs n moves: O(n). This is exactly what unshift does.',
    line: 12,
    slots: ABCD,
    focus: 'a',
    length: 4,
    moves: 3,
    out: L.slice(0, 1),
  },
  {
    title: 'One insert, three moves',
    caption: 'The log prints moves 3 and resets the counter.',
    line: 31,
    slots: ABCD,
    length: 4,
    moves: 0,
    out: L.slice(0, 2),
  },
  {
    title: 'remove at 1: close the gap',
    caption:
      'Removing b leaves a hole, and an array has no holes in its middle. c copies left over b’s slot, so b is gone.',
    line: 16,
    slots: { a: 0, c: 1, d: 3 },
    moving: 'c',
    length: 4,
    moves: 1,
    out: L.slice(0, 2),
  },
  {
    title: 'd moves left too',
    caption: 'Every value after the removed one moves left by one. Two values after b, two moves.',
    line: 17,
    slots: ACD,
    moving: 'd',
    length: 4,
    moves: 2,
    out: L.slice(0, 2),
  },
  {
    title: 'length-- drops the last slot',
    caption: 'The last slot is now a stale copy, so length shrinks to 3. This is the work shift and splice do: O(n) for anything near the front.',
    line: 19,
    slots: ACD,
    length: 3,
    moves: 2,
    out: L.slice(0, 2),
  },
  {
    title: 'remove at 1: two moves',
    caption: 'Removing near the end is cheaper: fewer values behind it. Removing the last one, like pop, moves nothing.',
    line: 33,
    slots: ACD,
    length: 3,
    moves: 0,
    out: L.slice(0, 3),
  },
  {
    title: 'mem[2]: no search at all',
    caption: 'Reading by index is arithmetic: start + 2 × slot size. One jump, whatever the length. That is why arr[i] is O(1).',
    line: 34,
    slots: ACD,
    read: 2,
    length: 3,
    moves: 0,
    out: L,
  },
  {
    title: 'Cheap at the end, costly at the front',
    caption:
      'push, pop and arr[i] touch one slot: O(1). unshift, shift and splice near the front move everything after the gap: O(n). Build arrays from the end when you can.',
    slots: ACD,
    length: 3,
    moves: 0,
    out: L,
  },
]
