import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-pg-lesson.mjs src/lessons/ship/feature-flags`). Output copied verbatim;
 * identical over three runs. The flag service is an in-memory object, the two servers are two functions, and the
 * orders table is an array. Buckets come from a real SHA-256 of the flag name and user id, so the counts are stable.
 */
export const code = `const crypto = require('crypto')
// The flag store: a flag service in production.
const flags = { newCheckout: false }
// Server A reads the flag once, at startup.
const atStart = flags.newCheckout
const pageA = () => (atStart ? 'new' : 'old')
// Server B reads it on every request.
const pageB = () =>
  flags.newCheckout ? 'new' : 'old'

flags.newCheckout = true // flipped on, no deploy
console.log('A:', pageA(), '/ B:', pageB())
// The new checkout stores a list of items.
const orders = []
const checkout = (user) => orders.push(
  flags.newCheckout
    ? { user, items: [{ sku: 'A1', qty: 2 }] }
    : { user, sku: 'A1', qty: 2 })
checkout('ana')
flags.newCheckout = false // kill switch: off again
checkout('ben')
const oldShow = (o) => \`\${o.qty} x \${o.sku}\`
for (const o of orders)
  console.log(o.user, oldShow(o))

// Read both shapes, whatever the flag says.
const items = (o) => o.items ?? [o]
const show = (o) => items(o)
  .map((i) => \`\${i.qty} x \${i.sku}\`).join(', ')
for (const o of orders)
  console.log(o.user, show(o))

// Rollout: hash the user id into 100 buckets.
const bucket = (id) => crypto.createHash('sha256')
  .update('newCheckout:' + id).digest()
  .readUInt32BE(0) % 100
const users = Array.from({ length: 1000 },
  (_, i) => 'user' + i)
const inAt = (pct) =>
  users.filter((u) => bucket(u) < pct)
const ten = inAt(10), twenty = inAt(20)
console.log('10%:', ten.length,
  '/ 20%:', twenty.length)
console.log('still in:',
  ten.every((u) => twenty.includes(u)))`

/** One plate in the scene: a server, a flag, an order or a count. */
export interface Plate {
  id: string
  label: string
  /** run: changing now · data: at rest · ok: right, compatible · bad: stale or broken · off: flag off, idle */
  state: 'run' | 'data' | 'ok' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  'A: old / B: new',
  'ana undefined x undefined',
  'ben 2 x A1',
  'ana 2 x A1',
  'ben 2 x A1',
  '10%: 95 / 20%: 208',
  'still in: true',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'data'): Plate => ({ id, label, state })
const flagOff = (state: Plate['state'] = 'off') => p('f-co', 'newCheckout off', state)
const flagOn = (state: Plate['state'] = 'data') => p('f-co', 'newCheckout on', state)
const ana = (state: Plate['state'] = 'data') => p('d-ana', 'ana: items[]', state)
const ben = (state: Plate['state'] = 'data') => p('d-ben', 'ben: sku, qty', state)

export const steps: Step[] = [
  {
    title: 'A flag in a store',
    caption:
      'A feature flag is a value the code asks for at run time. It lives outside the deploy, in a flag service, so you can change behaviour without shipping. Here the store is an object.',
    line: 3,
    left: [p('s-a', 'A: at startup'), p('s-b', 'B: each req')],
    mid: [flagOff()],
    right: [],
    out: [],
  },
  {
    title: 'Two ways to read it',
    caption:
      'Server A reads the flag once when it starts and keeps the value. Server B asks the store on every request. Both look the same in review.',
    line: 5,
    left: [p('s-a', 'A: copy = off', 'run'), p('s-b', 'B: each req')],
    mid: [flagOff()],
    right: [],
    out: [],
  },
  {
    title: 'Flip it on',
    caption:
      'Someone turns the new checkout on. B shows it on the very next request. A still shows the old one: it will keep doing so until it restarts, which may be the next deploy.',
    line: 12,
    left: [p('s-a', 'A: old', 'bad'), p('s-b', 'B: new', 'ok')],
    mid: [flagOn('run')],
    right: [],
    out: upTo(1),
  },
  {
    title: 'New code writes new data',
    caption:
      'The new checkout stores an order as a list of items. Ana checks out while the flag is on, so her order has the new shape.',
    line: 19,
    left: [p('s-b', 'B: new', 'run')],
    mid: [flagOn()],
    right: [ana('run')],
    out: upTo(1),
  },
  {
    title: 'The kill switch',
    caption:
      'Something is wrong, so the flag goes off again: no deploy, no rollback, seconds to act. That is what a kill switch is for. Ben checks out the old way.',
    line: 21,
    left: [p('s-b', 'B: old')],
    mid: [flagOff('run')],
    right: [ana(), ben('run')],
    out: upTo(1),
  },
  {
    title: 'The data stayed on',
    caption:
      'Turning the flag off changed the code path, not the data. The old code expects sku and qty, finds a list, and shows Ana “undefined x undefined”.',
    line: 24,
    left: [p('s-b', 'B: old', 'run')],
    mid: [flagOff()],
    right: [ana('bad'), ben('ok')],
    out: upTo(3),
  },
  {
    title: 'Read both shapes, always',
    caption:
      'The fix: the flag decides what gets written, and the reader understands both shapes no matter what the flag says. Then turning the flag off is safe for orders already written.',
    line: 31,
    left: [p('s-b', 'B: old', 'run')],
    mid: [flagOff()],
    right: [ana('ok'), ben('ok')],
    out: upTo(5),
  },
  {
    title: 'Roll out by hash',
    caption:
      'A rollout turns the flag on for some users. Hash the flag name and user id into one of 100 buckets: the same user always gets the same bucket, on every server, without storing anything.',
    line: 36,
    left: [],
    mid: [p('f-pct', 'rollout 10%', 'run')],
    right: [p('d-10', '10%: 95 users', 'ok')],
    out: upTo(5),
  },
  {
    title: 'Raise it to 20%',
    caption:
      'Buckets below 10 were on; now buckets below 20 are. The 1000 users split 95 and 208: close to the percentage, not exact.',
    line: 43,
    left: [],
    mid: [p('f-pct', 'rollout 20%', 'run')],
    right: [p('d-10', '10%: 95 users'), p('d-20', '20%: 208 users', 'ok')],
    out: upTo(6),
  },
  {
    title: 'Nobody flips back',
    caption:
      'Everyone who had the new checkout at 10% still has it at 20%. With Math.random() per request, users would see it come and go between page loads (quiz 1).',
    line: 45,
    left: [],
    mid: [p('f-pct', 'rollout 20%')],
    right: [p('d-10', '10%: 95 users'), p('d-20', '20%: 208 users'), p('d-in', 'still in: true', 'ok')],
    out: OUT,
  },
]
