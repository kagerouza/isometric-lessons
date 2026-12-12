import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node hash-maps.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/hash-maps`).
 * Output copied verbatim. Hashes: cat 98262, dog 99644, bee 97410, ant 96743.
 * Mod 4: cat 2, dog 0, bee 2, ant 3. Mod 8: cat 6, dog 4, bee 2, ant 7.
 */
export const code = `let buckets = [[], [], [], []]
let size = 0

function hash(key) {
  let h = 0
  for (const c of key) h = h * 31 + c.charCodeAt(0)
  return h
}
function set(key, value) {
  const i = hash(key) % buckets.length
  buckets[i].push([key, value])
  size++
  console.log(\`\${key} → bucket \${i}\`)
  if (size > buckets.length * 0.75) grow()
}
function get(key) {
  const b = buckets[hash(key) % buckets.length]
  const checks = b.findIndex(([k]) => k === key) + 1
  console.log(\`get \${key}: \${checks} check(s)\`)
}
function grow() {
  const old = buckets.flat()
  const n = buckets.length * 2
  buckets = Array.from({ length: n }, () => [])
  size = 0
  console.log(\`resize to \${n}\`)
  for (const [k, v] of old) set(k, v)
}

set('cat', 1)
set('dog', 2)
set('bee', 3)
get('bee')
set('ant', 4)
get('bee')`

export interface Step extends BaseStep {
  /** How many buckets the array has (4, then 8). */
  n: 4 | 8
  /** Keys stored in each bucket, in push order (bottom of the stack first). */
  buckets: string[][]
  /** Keys waiting on the back row: the key being hashed, or the old entries during a resize. */
  waiting: string[]
  /** What the hash plate shows. */
  calc?: string
  /** The bucket the modulo picked. */
  target?: number
  /** The key this step is about. */
  focus?: string
  /** The entry get() is comparing against right now (a miss). */
  probe?: string
  /** The entry get() found. */
  hit?: string
  /** A bucket that now holds more than one entry. */
  collision?: number
  /** The bucket array is being rebuilt. */
  resizing?: boolean
  /** The load-factor plate: entries / buckets. */
  load: string
}

const E4 = [[], [], [], []] as string[][]
const L = [
  'cat → bucket 2',
  'dog → bucket 0',
  'bee → bucket 2',
  'get bee: 2 check(s)',
  'ant → bucket 3',
  'resize to 8',
  'dog → bucket 4',
  'cat → bucket 6',
  'bee → bucket 2',
  'ant → bucket 7',
  'get bee: 1 check(s)',
]
const upto = (n: number) => L.slice(0, n)
const FULL4 = [['dog'], [], ['cat', 'bee'], []]
const AFTER = [[], [], ['bee'], [], ['dog'], [], ['cat'], ['ant']]

export const steps: Step[] = [
  {
    title: 'Four empty buckets',
    caption:
      'A hash map is an array of buckets. Each bucket is a short list of [key, value] entries. This one starts with four, and none of them hold anything yet.',
    line: 1,
    n: 4,
    buckets: E4,
    waiting: [],
    load: 'size 0 / 4 buckets',
    out: [],
  },
  {
    title: 'Hash the key into a number',
    caption:
      'set("cat") first turns the string into a number. The same key always gives the same number: 98262. That is the whole job of a hash function.',
    line: 6,
    n: 4,
    buckets: E4,
    waiting: ['cat'],
    focus: 'cat',
    calc: 'hash("cat") = 98262',
    load: 'size 0 / 4 buckets',
    out: [],
  },
  {
    title: 'Modulo picks the bucket',
    caption:
      '98262 % 4 is 2. The remainder is always 0 to 3, so any number lands on a real bucket. No searching: the index is computed.',
    line: 10,
    n: 4,
    buckets: E4,
    waiting: ['cat'],
    focus: 'cat',
    calc: '98262 % 4 = 2',
    target: 2,
    load: 'size 0 / 4 buckets',
    out: [],
  },
  {
    title: 'cat goes into bucket 2',
    caption: 'The entry is pushed onto bucket 2. One hash, one modulo, one push: the cost does not depend on how many keys the map holds.',
    line: 13,
    n: 4,
    buckets: [[], [], ['cat'], []],
    waiting: [],
    focus: 'cat',
    target: 2,
    load: 'size 1 / 4 buckets',
    out: upto(1),
  },
  {
    title: 'dog goes into bucket 0',
    caption: 'hash("dog") is 99644, and 99644 % 4 is 0. A different key, usually a different bucket.',
    line: 31,
    n: 4,
    buckets: [['dog'], [], ['cat'], []],
    waiting: [],
    focus: 'dog',
    calc: '99644 % 4 = 0',
    target: 0,
    load: 'size 2 / 4 buckets',
    out: upto(2),
  },
  {
    title: 'bee collides with cat',
    caption:
      '97410 % 4 is also 2. Two keys, one bucket: a collision. Nothing breaks. bee is pushed on top of cat, and bucket 2 is now a list of two.',
    line: 32,
    n: 4,
    buckets: FULL4,
    waiting: [],
    focus: 'bee',
    calc: '97410 % 4 = 2',
    target: 2,
    collision: 2,
    load: 'size 3 / 4 buckets',
    out: upto(3),
  },
  {
    title: 'get hashes to the same bucket',
    caption:
      'get("bee") repeats the hash and the modulo, so it lands on bucket 2 without looking anywhere else. Then it has to compare keys, one entry at a time.',
    line: 17,
    n: 4,
    buckets: FULL4,
    waiting: [],
    focus: 'bee',
    calc: '97410 % 4 = 2',
    target: 2,
    load: 'size 3 / 4 buckets',
    out: upto(3),
  },
  {
    title: 'First check: cat, a miss',
    caption: 'The first entry in bucket 2 is cat. "cat" === "bee" is false, so get moves on to the next entry.',
    line: 18,
    n: 4,
    buckets: FULL4,
    waiting: [],
    focus: 'bee',
    target: 2,
    probe: 'cat',
    load: 'size 3 / 4 buckets',
    out: upto(3),
  },
  {
    title: 'Second check: bee, found',
    caption:
      'Two checks instead of one. That is the price of a collision. If every key landed in one bucket, get would compare against all of them: O(n).',
    line: 19,
    n: 4,
    buckets: FULL4,
    waiting: [],
    target: 2,
    hit: 'bee',
    load: 'size 3 / 4 buckets',
    out: upto(4),
  },
  {
    title: 'ant pushes the load past 0.75',
    caption:
      'ant lands in bucket 3. Now 4 entries share 4 buckets: a load factor of 1.00, above the 0.75 limit. More entries per bucket means longer lists, so the map grows.',
    line: 14,
    n: 4,
    buckets: [['dog'], [], ['cat', 'bee'], ['ant']],
    waiting: [],
    focus: 'ant',
    calc: '96743 % 4 = 3',
    target: 3,
    load: '4 / 4 = 1.00 > 0.75',
    out: upto(5),
  },
  {
    title: 'grow() doubles the array',
    caption:
      'grow() takes every entry out and builds 8 empty buckets. The old bucket numbers are now useless: they were remainders of division by 4.',
    line: 26,
    n: 8,
    buckets: [[], [], [], [], [], [], [], []],
    waiting: ['dog', 'cat', 'bee', 'ant'],
    resizing: true,
    load: 'size 0 / 8 buckets',
    out: upto(6),
  },
  {
    title: 'Rehash: dog moves to 4',
    caption: 'Each entry goes through set() again. The hash stays 99644, but 99644 % 8 is 4, not 0.',
    line: 27,
    n: 8,
    buckets: [[], [], [], [], ['dog'], [], [], []],
    waiting: ['cat', 'bee', 'ant'],
    focus: 'dog',
    calc: '99644 % 8 = 4',
    target: 4,
    resizing: true,
    load: 'size 1 / 8 buckets',
    out: upto(7),
  },
  {
    title: 'cat moves to 6',
    caption: '98262 % 8 is 6. cat leaves bee behind: the collision in bucket 2 came from dividing by 4.',
    line: 27,
    n: 8,
    buckets: [[], [], [], [], ['dog'], [], ['cat'], []],
    waiting: ['bee', 'ant'],
    focus: 'cat',
    calc: '98262 % 8 = 6',
    target: 6,
    resizing: true,
    load: 'size 2 / 8 buckets',
    out: upto(8),
  },
  {
    title: 'bee stays in 2, ant moves to 7',
    caption:
      'bee stays in bucket 2 and ant moves to 7. Each bucket now holds at most one entry. Rehashing touched all n entries, which is why a resize is O(n).',
    line: 27,
    n: 8,
    buckets: AFTER,
    waiting: [],
    focus: 'ant',
    calc: '96743 % 8 = 7',
    target: 7,
    load: '4 / 8 = 0.50',
    out: upto(10),
  },
  {
    title: 'get bee: one check',
    caption: 'Same key, same hash, new modulo: bucket 2 now holds only bee, and get finds it on the first comparison.',
    line: 35,
    n: 8,
    buckets: AFTER,
    waiting: [],
    calc: '97410 % 8 = 2',
    target: 2,
    hit: 'bee',
    load: '4 / 8 = 0.50',
    out: upto(11),
  },
  {
    title: 'Why this is O(1) on average',
    caption:
      'Doubling keeps the load factor low, so buckets stay short. A resize costs O(n), but it happens after n inserts, so each insert pays O(1) on average. Map and Set work the same way.',
    n: 8,
    buckets: AFTER,
    waiting: [],
    load: '4 / 8 = 0.50',
    out: upto(11),
  },
]
