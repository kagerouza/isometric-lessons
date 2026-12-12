import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * One route handler with two cached functions. Both `// …` parts were saved as files of one app (plus a plain
 * root layout), built with `next build` and served with `next start` (Next.js 16.5.1). A Node script sent the
 * GET requests 400 ms apart and slept 3 s before the last two. Output copied verbatim; `server ·` lines were
 * printed while the request they sit above was being served. The build also prints a warning about the
 * `partialPrefetching` option that this lesson leaves out.
 */
export const code = `// next.config.ts
export default {
  cacheComponents: true,
  cacheLife: {
    blink: { stale: 30, revalidate: 2, expire: 60 },
  },
}

// app/price/route.ts
import { cacheLife } from 'next/cache'
let runs = 0

async function getPrice(id: string) {
  'use cache'
  cacheLife('blink')
  console.log('run getPrice', id, ++runs)
  return { id, run: runs }
}

function priceIn(cur: string) {
  return async (id: string) => {
    'use cache'
    console.log('run priceIn', id, cur)
    return \`\${id} in \${cur}\`
  }
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams
  const id = q.get('id')!, cur = q.get('cur')
  const data = cur ? priceIn(cur)(id) : getPrice(id)
  return Response.json(await data)
}`

export type FnId = 'getPrice' | 'priceIn'

/** new: just written by a body that ran · fresh: cached · hit: being handed out now · stale: past revalidate */
export type PlateState = 'new' | 'fresh' | 'hit' | 'stale'

export interface Plate {
  /** Shelf slot, stable across steps. */
  id: 'a' | 'b' | 'eur' | 'usd'
  fn: FnId
  /** The cache key, printed on the plate's key block. */
  key: string
  /** The stored return value. */
  value: string
  state: PlateState
  /** Changes when the entry is recomputed, so the value plate drops in fresh. */
  gen: number
}

export interface Req {
  /** Changes per request, so the blocks drop in fresh. */
  id: string
  query: string
  res: string
  /** Where the response came from: a shelf plate (hit) or the body that just ran (miss). */
  from: 'shelf' | 'body'
}

export interface Step extends BaseStep {
  handler: boolean
  /** The cached function whose body is running now. */
  running?: FnId
  plates: Plate[]
  /** Slot whose lookup missed just now. */
  miss?: Plate['id']
  req?: Req
  clock: string
  /** The blink profile is in focus. */
  life?: boolean
}

const B1 = 'build · └ ƒ /price'
const S1 = 'server · run getPrice a 1'
const H1 = 'http · GET /price?id=a → {"id":"a","run":1}'
const S2 = 'server · run getPrice b 2'
const H2 = 'http · GET /price?id=b → {"id":"b","run":2}'
const S3 = 'server · run priceIn a EUR'
const H3 = 'http · GET /price?id=a&cur=EUR → "a in EUR"'
const S4 = 'server · run priceIn a USD'
const H4 = 'http · GET /price?id=a&cur=USD → "a in USD"'
const S5 = 'server · run getPrice a 3'
const H5 = 'http · GET /price?id=a → {"id":"a","run":3}'

const p = (id: Plate['id'], state: PlateState, gen = 1): Plate => {
  const table: Record<Plate['id'], Omit<Plate, 'id' | 'state' | 'gen'>> = {
    a: { fn: 'getPrice', key: "getPrice · 'a'", value: gen === 1 ? 'run: 1' : 'run: 3' },
    b: { fn: 'getPrice', key: "getPrice · 'b'", value: 'run: 2' },
    eur: { fn: 'priceIn', key: "priceIn·'a'·EUR", value: 'a in EUR' },
    usd: { fn: 'priceIn', key: "priceIn·'a'·USD", value: 'a in USD' },
  }
  return { id, ...table[id], state, gen }
}

const t0 = 't = 0 s'
const t3 = 't = 3 s'

export const steps: Step[] = [
  {
    title: 'Turn on Cache Components',
    caption:
      "'use cache' is a Cache Components feature, switched on by cacheComponents: true. The route reads req.url, so the build marks it ƒ: it runs on every request, and the cache lives inside it.",
    line: 3,
    handler: false,
    plates: [],
    clock: t0,
    out: [B1],
  },
  {
    title: "'use cache' makes a lookup",
    caption:
      'The directive turns getPrice into a cache lookup. Each call builds a key from the function’s identity and its serialized arguments, checks the shelf, and runs the body only on a miss.',
    line: 14,
    handler: false,
    plates: [],
    clock: t0,
    out: [B1],
  },
  {
    title: "First call with 'a': miss",
    caption:
      "GET ?id=a calls getPrice('a'). No plate has that key, so the body runs, logs, and its return value is stored on a new plate before the response goes out.",
    line: 16,
    handler: true,
    running: 'getPrice',
    plates: [p('a', 'new')],
    miss: 'a',
    req: { id: 'r1', query: '?id=a', res: 'run: 1', from: 'body' },
    clock: t0,
    out: [B1, S1, H1],
  },
  {
    title: 'Same argument: hit',
    caption:
      'Another request with id=a builds the same key and finds the plate. The body does not run, so nothing is logged, and the response still says run 1.',
    line: 13,
    handler: true,
    plates: [p('a', 'hit')],
    req: { id: 'r2', query: '?id=a', res: 'run: 1', from: 'shelf' },
    clock: t0,
    out: [B1, S1, H1, H1],
  },
  {
    title: 'New argument, new plate',
    caption: "id=b is a different key. It misses, the body runs (runs is now 2), and a second plate goes on the shelf. The 'a' plate is untouched.",
    line: 16,
    handler: true,
    running: 'getPrice',
    plates: [p('a', 'fresh'), p('b', 'new')],
    miss: 'b',
    req: { id: 'r3', query: '?id=b', res: 'run: 2', from: 'body' },
    clock: t0,
    out: [B1, S1, H1, H1, S2, H2],
  },
  {
    title: 'A closed-over value joins the key',
    caption:
      "priceIn('EUR') returns a cached function that reads cur from its closure. Next binds captured variables as extra arguments, so this key is the function, 'a' and 'EUR'.",
    line: 23,
    handler: true,
    running: 'priceIn',
    plates: [p('a', 'fresh'), p('b', 'fresh'), p('eur', 'new')],
    miss: 'eur',
    req: { id: 'r4', query: '?id=a&cur=EUR', res: '"a in EUR"', from: 'body' },
    clock: t0,
    out: [B1, S1, H1, H1, S2, H2, S3, H3],
  },
  {
    title: 'Different closure, different entry',
    caption: "Same id, but cur is 'USD'. The captured value is part of the key, so this misses too and gets its own plate.",
    line: 23,
    handler: true,
    running: 'priceIn',
    plates: [p('a', 'fresh'), p('b', 'fresh'), p('eur', 'fresh'), p('usd', 'new')],
    miss: 'usd',
    req: { id: 'r5', query: '?id=a&cur=USD', res: '"a in USD"', from: 'body' },
    clock: t0,
    out: [B1, S1, H1, H1, S2, H2, S3, H3, S4, H4],
  },
  {
    title: 'EUR again: hit',
    caption:
      'priceIn(cur) creates a new function object on every request, yet this is a hit. The function part of the key is its place in the source, not the object.',
    line: 31,
    handler: true,
    plates: [p('a', 'fresh'), p('b', 'fresh'), p('eur', 'hit'), p('usd', 'fresh')],
    req: { id: 'r6', query: '?id=a&cur=EUR', res: '"a in EUR"', from: 'shelf' },
    clock: t0,
    out: [B1, S1, H1, H1, S2, H2, S3, H3, S4, H4, H3],
  },
  {
    title: 'Keys must serialize',
    caption:
      'Arguments are serialized into the key: equal plain objects share a plate, and property order counts. A class instance or function can’t serialize, so it is left out of the key and throws if the body reads it.',
    line: 13,
    handler: false,
    plates: [p('a', 'fresh'), p('b', 'fresh'), p('eur', 'fresh'), p('usd', 'fresh')],
    clock: t0,
    out: [B1, S1, H1, H1, S2, H2, S3, H3, S4, H4, H3],
  },
  {
    title: 'cacheLife sets the clock',
    caption:
      "cacheLife('blink') picks the custom profile from next.config.ts: revalidate 2 s, expire 60 s, stale 30 s. priceIn calls no cacheLife, so it gets the default profile: 15 minutes.",
    line: 15,
    handler: false,
    plates: [p('a', 'fresh'), p('b', 'fresh'), p('eur', 'fresh'), p('usd', 'fresh')],
    clock: t0,
    life: true,
    out: [B1, S1, H1, H1, S2, H2, S3, H3, S4, H4, H3],
  },
  {
    title: 'Three seconds pass',
    caption:
      'The script sleeps 3 s. Both getPrice plates are now older than revalidate (2 s): no longer fresh. The priceIn plates are well inside their 15 minutes. Nothing runs until a request asks.',
    line: 5,
    handler: false,
    plates: [p('a', 'stale'), p('b', 'stale'), p('eur', 'fresh'), p('usd', 'fresh')],
    clock: t3,
    life: true,
    out: [B1, S1, H1, H1, S2, H2, S3, H3, S4, H4, H3],
  },
  {
    title: 'Past revalidate: the body runs again',
    caption:
      'GET ?id=a. Under next start the default in-memory cache drops an entry once it is past revalidate, so this is a miss: the body runs and the request waits for it. run is 3.',
    line: 16,
    handler: true,
    running: 'getPrice',
    plates: [p('a', 'new', 3), p('b', 'stale'), p('eur', 'fresh'), p('usd', 'fresh')],
    miss: 'a',
    req: { id: 'r7', query: '?id=a', res: 'run: 3', from: 'body' },
    clock: t3,
    out: [B1, S1, H1, H1, S2, H2, S3, H3, S4, H4, H3, S5, H5],
  },
  {
    title: 'Fresh for two more seconds',
    caption:
      "The next id=a request hits the new plate. The 'b' plate stays stale: entries only refresh when someone asks for them.",
    line: 31,
    handler: true,
    plates: [p('a', 'hit', 3), p('b', 'stale'), p('eur', 'fresh'), p('usd', 'fresh')],
    req: { id: 'r8', query: '?id=a', res: 'run: 3', from: 'shelf' },
    clock: t3,
    out: [B1, S1, H1, H1, S2, H2, S3, H3, S4, H4, H3, S5, H5, H5],
  },
  {
    title: 'What the three numbers mean',
    caption:
      'revalidate: how long the server treats an entry as fresh. expire: the hard limit; under 5 minutes keeps it out of prerendered pages. stale: how long the browser’s router may reuse it, sent as x-nextjs-stale-time.',
    line: 5,
    handler: false,
    plates: [p('a', 'fresh', 3), p('b', 'stale'), p('eur', 'fresh'), p('usd', 'fresh')],
    clock: t3,
    life: true,
    out: [B1, S1, H1, H1, S2, H2, S3, H3, S4, H4, H3, S5, H5, H5],
  },
]
