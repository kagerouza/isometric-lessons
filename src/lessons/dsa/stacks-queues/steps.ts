import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node stacks-queues.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/stacks-queues`).
 * Output copied verbatim. shift() here is written out by hand so its element moves can be counted; the
 * built-in Array.prototype.shift is specified the same way (every element moves down one index).
 */
export const code = `let moves = 0
function shift(a) {
  const first = a[0]
  for (let i = 1; i < a.length; i++, moves++)
    a[i - 1] = a[i]
  a.length--
  return first
}

const stack = ['a', 'b', 'c', 'd']
console.log(stack.pop(), 'moves:', moves)

const queue = ['a', 'b', 'c', 'd']
console.log(shift(queue), 'moves:', moves)

class Ring {
  slots = new Array(4)
  head = 0
  count = 0
  push(x) {
    const n = this.slots.length
    this.slots[(this.head + this.count) % n] = x
    this.count++
  }
  shift() {
    const x = this.slots[this.head]
    this.head = (this.head + 1) % this.slots.length
    this.count--
    return x
  }
}
const ring = new Ring()
for (const x of ['a', 'b', 'c', 'd']) ring.push(x)
console.log(ring.shift(), 'moves:', moves)
ring.push('e')
console.log(ring.slots.join(' '), 'head:', ring.head)`

export type Row = 'stack' | 'queue' | 'ring'

/** One slot's content: a value block with an id that stays the same while it moves, or empty. */
export type Slot = { id: string; v: string } | null

export interface Step extends BaseStep {
  stack: Slot[]
  queue: Slot[]
  ring: Slot[]
  /** The ring buffer's head index, once the ring exists. */
  head?: number
  /** The row this step works on. */
  row?: Row
  /** The block being read, popped or written this step. */
  focus?: string
  /** Blocks that were just moved one slot down (the cost). */
  moved?: string[]
  /** Ring slots whose value was already taken: still in memory, no longer in the queue. */
  stale?: string[]
  /** The write wrapped from the last slot back to slot 0. */
  wrap?: boolean
  /** The moves counter. */
  moves: number
}

const s = (row: Row, v: string): Slot => ({ id: `${row}-${v}`, v })
const full = (row: Row) => ['a', 'b', 'c', 'd'].map((v) => s(row, v))
const EMPTY: Slot[] = [null, null, null, null]

const STACK_POPPED = [s('stack', 'a'), s('stack', 'b'), s('stack', 'c'), null]
const QUEUE_DONE = [s('queue', 'b'), s('queue', 'c'), s('queue', 'd'), null]

const L = ['d moves: 0', 'a moves: 3', 'a moves: 3', 'e b c d head: 1']

export const steps: Step[] = [
  {
    title: 'A stack uses one end',
    caption: 'A stack is an array you only touch at the end: push adds after the last slot, pop takes the last slot back. Four values, four slots.',
    line: 10,
    stack: full('stack'),
    queue: EMPTY,
    ring: EMPTY,
    row: 'stack',
    moves: 0,
    out: [],
  },
  {
    title: 'pop() takes the last slot',
    caption: 'pop() reads slot 3 and shortens the array by one. It does not need to know how many values sit in front of d.',
    line: 11,
    stack: full('stack'),
    queue: EMPTY,
    ring: EMPTY,
    row: 'stack',
    focus: 'stack-d',
    moves: 0,
    out: [],
  },
  {
    title: 'Nothing else moves',
    caption: 'a, b and c keep their indexes. The moves counter is still 0: push and pop are O(1) however long the stack gets.',
    line: 11,
    stack: STACK_POPPED,
    queue: EMPTY,
    ring: EMPTY,
    row: 'stack',
    moves: 0,
    out: L.slice(0, 1),
  },
  {
    title: 'A queue takes from the front',
    caption: 'A queue is first in, first out: values leave in the order they came. With a plain array, that means taking slot 0 with shift().',
    line: 13,
    stack: STACK_POPPED,
    queue: full('queue'),
    ring: EMPTY,
    row: 'queue',
    moves: 0,
    out: L.slice(0, 1),
  },
  {
    title: 'shift() reads slot 0',
    caption: 'shift() saves a, the value in slot 0. But an array must start at index 0, so slot 0 cannot simply be left empty.',
    line: 3,
    stack: STACK_POPPED,
    queue: full('queue'),
    ring: EMPTY,
    row: 'queue',
    focus: 'queue-a',
    moves: 0,
    out: L.slice(0, 1),
  },
  {
    title: 'b moves down to 0',
    caption: 'The loop copies slot 1 into slot 0. b now has index 0. That is one move, and every value behind it still has to follow.',
    line: 5,
    stack: STACK_POPPED,
    queue: [s('queue', 'b'), null, s('queue', 'c'), s('queue', 'd')],
    ring: EMPTY,
    row: 'queue',
    moved: ['queue-b'],
    moves: 1,
    out: L.slice(0, 1),
  },
  {
    title: 'c and d follow',
    caption: 'c moves to 1, d moves to 2, and length drops to 3. Taking one value from the front cost 3 moves: one for every value left behind it.',
    line: 14,
    stack: STACK_POPPED,
    queue: QUEUE_DONE,
    ring: EMPTY,
    row: 'queue',
    moved: ['queue-b', 'queue-c', 'queue-d'],
    moves: 3,
    out: L.slice(0, 2),
  },
  {
    title: 'shift() is O(n)',
    caption: 'With 10,000 values, one shift makes 9,999 moves. Draining the whole queue that way makes about n² / 2 moves: 50 million.',
    stack: STACK_POPPED,
    queue: QUEUE_DONE,
    ring: EMPTY,
    row: 'queue',
    moves: 3,
    out: L.slice(0, 2),
  },
  {
    title: 'A ring buffer keeps a head',
    caption: 'A ring buffer is a fixed row of slots plus two numbers: head, the index of the oldest value, and count. Four pushes fill slots 0 to 3.',
    line: 33,
    stack: STACK_POPPED,
    queue: QUEUE_DONE,
    ring: full('ring'),
    head: 0,
    row: 'ring',
    moves: 3,
    out: L.slice(0, 2),
  },
  {
    title: 'shift() moves the head, not the values',
    caption: 'ring.shift() reads slots[head], then head becomes 1. b, c and d stay where they are. The counter is still 3: this shift cost no moves.',
    line: 34,
    stack: STACK_POPPED,
    queue: QUEUE_DONE,
    ring: full('ring'),
    head: 1,
    row: 'ring',
    stale: ['ring-a'],
    moves: 3,
    out: L.slice(0, 3),
  },
  {
    title: 'push wraps around',
    caption: 'push("e") writes to (head + count) % 4 = (1 + 3) % 4 = 0. The slot a left behind is reused, so the buffer never needs to grow or move.',
    line: 22,
    stack: STACK_POPPED,
    queue: QUEUE_DONE,
    ring: [s('ring', 'e'), s('ring', 'b'), s('ring', 'c'), s('ring', 'd')],
    head: 1,
    row: 'ring',
    focus: 'ring-e',
    wrap: true,
    moves: 3,
    out: L.slice(0, 3),
  },
  {
    title: 'The order starts at head',
    caption: 'The slots print e b c d, but the queue reads from head = 1: b, c, d, then e. Index order and queue order are no longer the same.',
    line: 36,
    stack: STACK_POPPED,
    queue: QUEUE_DONE,
    ring: [s('ring', 'e'), s('ring', 'b'), s('ring', 'c'), s('ring', 'd')],
    head: 1,
    row: 'ring',
    moves: 3,
    out: L,
  },
  {
    title: 'Pick the end you remove from',
    caption: 'Removing from the end is free. Removing from the front moves everything, unless you track a head index instead. That one idea turns an O(n) queue into O(1).',
    stack: STACK_POPPED,
    queue: QUEUE_DONE,
    ring: [s('ring', 'e'), s('ring', 'b'), s('ring', 'c'), s('ring', 'd')],
    head: 1,
    moves: 3,
    out: L,
  },
]
