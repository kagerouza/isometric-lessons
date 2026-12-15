import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node lru-cache.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/lru-cache`).
 * Output copied verbatim (three runs, identical). log() pads the action to 8 characters, and console.log adds one
 * space before the keys, so `put a` is followed by four spaces.
 * touch(keys, 0) on 1000 keys: the find loop stops at once (slots stays 1), the shift loop runs 999 times.
 */
export const code = `const cap = 3
const cache = new Map() // oldest key first
const log = (s) =>
  console.log(s.padEnd(8), ...cache.keys())
function get(key) {
  if (!cache.has(key)) return log(\`miss \${key}\`)
  const value = cache.get(key)
  cache.delete(key) // take it out…
  cache.set(key, value) // …and append it
  log(\`hit \${key}\`)
}
function put(key, value) {
  cache.delete(key)
  cache.set(key, value)
  if (cache.size <= cap) return log(\`put \${key}\`)
  const oldest = cache.keys().next().value
  cache.delete(oldest)
  log(\`evict \${oldest}\`)
}
put('a', 1)
put('b', 2)
put('c', 3)
get('a')
put('d', 4)
get('b')

function touch(keys, key) { // array, oldest first
  let i = 0, slots = 1
  for (; keys[i] !== key; i++) slots++ // find it
  for (; i < keys.length - 1; i++, slots++)
    keys[i] = keys[i + 1] // shift the rest left
  keys[i] = key
  return slots
}
const keys = [...Array(1000).keys()]
console.log('array touch:', touch(keys, 0), 'slots')`

export interface Step extends BaseStep {
  /** The Map's keys in iteration order (oldest first), or the array's values in the array steps. */
  row: string[]
  /** Labels printed on the floor under each slot pad. */
  pads: string[]
  /** The call arriving this step, shown on the back row. */
  request?: string
  /** A key taken out of the Map and waiting on the back row to be appended. */
  held?: string
  /** Keys that were evicted, on the back-right pad. */
  evicted: string[]
  /** The key or value this step is about. */
  focus?: string
  /** A hit (green). */
  hit?: string
  /** The oldest key, about to go (coral, with an arrow). */
  oldest?: string
  /** The request missed. */
  miss?: boolean
  /** Values the array had to move one slot left. */
  shifted?: string[]
  /** The slot that holds one entry too many. */
  over?: boolean
  /** The front counter plate. */
  counter: string
}

const L = [
  'put a    a',
  'put b    a b',
  'put c    a b c',
  'hit a    b c a',
  'evict b  c a d',
  'miss b   c a d',
  'array touch: 1000 slots',
]
const upto = (n: number) => L.slice(0, n)
const P3 = ['0', '1', '2']
const P4 = ['0', '1', '2', '3']
const AP = ['0', '1', '2', '3', '…', '999']

export const steps: Step[] = [
  {
    title: 'A Map with room for three',
    caption:
      'An LRU cache keeps the most recently used entries and drops the one unused for longest. Here the whole bookkeeping is a Map: it iterates in insertion order, so its first key is the oldest.',
    line: 2,
    row: [],
    pads: P3,
    evicted: [],
    counter: 'size 0 / cap 3',
    out: [],
  },
  {
    title: 'put a, b, c: the Map fills in order',
    caption:
      'Each put deletes the key (a no-op here) and sets it, which appends it at the end. After three puts the order is a b c: a is the least recently used, c the most.',
    line: 22,
    row: ['a', 'b', 'c'],
    pads: P3,
    request: "put('c', 3)",
    evicted: [],
    focus: 'c',
    counter: 'size 3 / cap 3',
    out: upto(3),
  },
  {
    title: 'get a: take it out…',
    caption:
      'get("a") is a hit. A Map cannot move a key, so get deletes it. b and c are now the first two keys. Deleting is O(1): V8 marks the entry as removed instead of moving the others.',
    line: 8,
    row: ['b', 'c'],
    pads: P3,
    request: "get('a')",
    held: 'a',
    evicted: [],
    focus: 'a',
    counter: 'size 2 / cap 3',
    out: upto(3),
  },
  {
    title: '…and set it again: newest',
    caption:
      'Setting a key that is not in the Map appends it. a goes from oldest to newest in two O(1) calls, and b becomes the oldest. That delete + set pair is the whole “move to front” of an LRU.',
    line: 9,
    row: ['b', 'c', 'a'],
    pads: P3,
    request: "get('a')",
    evicted: [],
    hit: 'a',
    counter: 'size 3 / cap 3',
    out: upto(4),
  },
  {
    title: 'put d: one key too many',
    caption:
      'd is appended, and the size is 4, over the cap of 3. Which key goes? The first one the Map yields: cache.keys().next().value is b, the key nobody has touched for longest.',
    line: 16,
    row: ['b', 'c', 'a', 'd'],
    pads: P4,
    request: "put('d', 4)",
    evicted: [],
    focus: 'd',
    oldest: 'b',
    over: true,
    counter: 'size 4 > cap 3',
    out: upto(4),
  },
  {
    title: 'Evict b',
    caption:
      'cache.delete("b") drops it and the size is back to 3. No scan, no sort, no timestamps: the order the Map already keeps is the usage order, so finding the oldest costs one step.',
    line: 18,
    row: ['c', 'a', 'd'],
    pads: P3,
    request: "put('d', 4)",
    evicted: ['b'],
    counter: 'size 3 / cap 3',
    out: upto(5),
  },
  {
    title: 'get b: a miss',
    caption:
      'b is gone, so has("b") is false and get reports a miss. The caller would now fetch b from the slow source and put it back, which would evict c, the next oldest.',
    line: 6,
    row: ['c', 'a', 'd'],
    pads: P3,
    request: "get('b')",
    evicted: ['b'],
    miss: true,
    counter: 'size 3 / cap 3',
    out: upto(6),
  },
  {
    title: 'The array version: find the key',
    caption:
      'Without Map order you would keep keys in an array, oldest first. Touching key 0 in a cache of 1000 starts by finding it: here at index 0, after one slot.',
    line: 29,
    row: ['0', '1', '2', '3', '…', '999'],
    pads: AP,
    request: 'touch(keys, 0)',
    evicted: [],
    focus: '0',
    counter: 'slots touched: 1',
    out: upto(6),
  },
  {
    title: '…then shift everything after it',
    caption:
      'To move 0 to the end, all 999 keys after it slide one slot left. A key near the end is the opposite case: a long search and a short shift. Either way the sum is 1000 slots, every time.',
    line: 31,
    row: ['1', '2', '3', '4', '…', '0'],
    pads: AP,
    request: 'touch(keys, 0)',
    evicted: [],
    focus: '0',
    shifted: ['1', '2', '3', '4', '…'],
    counter: 'slots touched: 1000',
    out: upto(7),
  },
  {
    title: 'O(1) against O(n) per hit',
    caption:
      'A cache is hit on every request, so the per-hit cost is the one that matters. Map: has, get, delete, set, all O(1). Array: n slots on every touch, and n is the cache size.',
    row: ['c', 'a', 'd'],
    pads: P3,
    evicted: ['b'],
    counter: 'map O(1) · array O(n)',
    out: upto(7),
  },
]
