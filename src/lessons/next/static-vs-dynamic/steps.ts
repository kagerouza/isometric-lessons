import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Four routes in one app (default config, no cacheComponents). Each `// app/…` part was saved as its own
 * file next to a plain root layout, then built with `next build` and served with `next start` (Next.js
 * 16.5.1). Requests were made with curl. Output copied verbatim except: timestamps are replaced by
 * {build-time}, {t1} and {t2}; only the headers the lesson is about are shown.
 */
export const code = `// app/page.tsx
export default function Home() {
  const t = new Date().toISOString()
  console.log('render /', t)
  return <p>built at {t}</p>
}

// app/cart/page.tsx
import { cookies } from 'next/headers'
export default async function Cart() {
  const theme = (await cookies()).get('theme')
  console.log('render /cart', theme?.value)
  return <p>theme: {theme?.value}</p>
}

// app/search/page.tsx
export default async function Search({
  searchParams,
}: PageProps<'/search'>) {
  const { q } = await searchParams
  console.log('render /search', q)
  return <p>results for {q}</p>
}

// app/now/page.tsx
import { connection } from 'next/server'
export default async function Now() {
  await connection()
  const t = new Date().toISOString()
  console.log('render /now', t)
  return <p>rendered at {t}</p>
}`

export type RouteId = 'home' | 'cart' | 'search' | 'now'
/** idle: not built yet · building: rendering at build time · static: ○ prerendered · dynamic: ƒ per request */
export type RouteState = 'idle' | 'building' | 'static' | 'dynamic'

export interface Req {
  /** Changes per request, so the blocks drop in fresh. */
  id: string
  label: string
  /** Response summary printed on the response block. */
  res: string
  /** Where the response came from: the prerendered file, or a render just now. */
  from: 'shelf' | 'render'
}

export interface Step extends BaseStep {
  phase: 'build' | 'request'
  routes: Record<RouteId, RouteState>
  /** The prerendered HTML of / on the shelf: absent, stored, or being handed out. */
  shelf: 'none' | 'stored' | 'hit'
  /** Label of the per-request render running now. */
  render?: string
  req?: Req
}

const IDLE: Step['routes'] = { home: 'idle', cart: 'idle', search: 'idle', now: 'idle' }
const BUILT: Step['routes'] = { home: 'static', cart: 'dynamic', search: 'dynamic', now: 'dynamic' }

const B1 = 'build · render / {build-time}'
const TABLE = [
  'build · Route (app)',
  'build · ┌ ○ /',
  'build · ├ ○ /_not-found',
  'build · ├ ƒ /cart',
  'build · ├ ƒ /now',
  'build · └ ƒ /search',
  'build · ○  (Static)   prerendered as static content',
  'build · ƒ  (Dynamic)  server-rendered on demand',
]
const BUILD = [B1, ...TABLE]
const R1 = [
  'http · GET / → 200',
  'http · x-nextjs-cache: HIT',
  'http · Cache-Control: s-maxage=31536000',
  'http · <p>built at <!-- -->{build-time}</p>',
]
const R2 = ['http · GET / → 200 · x-nextjs-cache: HIT', 'http · <p>built at <!-- -->{build-time}</p>']
const R3 = [
  'http · GET /cart (Cookie: theme=dark) → 200',
  'server · render /cart dark',
  'http · Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate',
  'http · <p>theme: <!-- -->dark</p>',
]
const R4 = ['http · GET /search?q=lamp → 200', 'server · render /search lamp', 'http · <p>results for <!-- -->lamp</p>']
const R5a = ['http · GET /now → 200', 'server · render /now {t1}']
const R5b = ['http · GET /now → 200', 'server · render /now {t2}']

export const steps: Step[] = [
  {
    title: 'next build visits every route',
    caption:
      'At build time there is no visitor. Next tries to render each route anyway, so it can save the HTML and skip the work later. Four pages, four attempts.',
    phase: 'build',
    routes: IDLE,
    shelf: 'none',
    out: [],
  },
  {
    title: '/ renders during the build',
    caption:
      'Home reads nothing from the request, so it renders fine with no visitor. Its console.log prints in the build output, and the time it captures is the build time.',
    line: 4,
    phase: 'build',
    routes: { ...IDLE, home: 'building' },
    shelf: 'none',
    out: [B1],
  },
  {
    title: 'The HTML goes on the shelf',
    caption: 'The finished HTML (and its RSC payload) is written to disk. From now on / is a file, not a function: ○ Static.',
    line: 5,
    phase: 'build',
    routes: { ...IDLE, home: 'static' },
    shelf: 'stored',
    out: [B1],
  },
  {
    title: 'cookies() needs a request',
    caption:
      'Cart awaits cookies(). There are no cookies at build time, so Next stops this render and marks the route ƒ Dynamic. Its console.log never runs during the build.',
    line: 11,
    phase: 'build',
    routes: { ...IDLE, home: 'static', cart: 'dynamic' },
    shelf: 'stored',
    out: [B1],
  },
  {
    title: 'So does searchParams',
    caption: 'The query string only exists on a real request. Awaiting searchParams makes /search dynamic in the same way.',
    line: 20,
    phase: 'build',
    routes: { ...IDLE, home: 'static', cart: 'dynamic', search: 'dynamic' },
    shelf: 'stored',
    out: [B1],
  },
  {
    title: 'connection(): "wait for a visitor"',
    caption:
      'connection() reads nothing. It only says "render me per request". Use it when the page is dynamic for a reason Next cannot see, like a fresh timestamp or a random number.',
    line: 28,
    phase: 'build',
    routes: BUILT,
    shelf: 'stored',
    out: [B1],
  },
  {
    title: 'The route table',
    caption:
      'The build ends with a table: ○ for prerendered, ƒ for on demand. Only the first render log appeared; the three dynamic pages printed nothing.',
    phase: 'build',
    routes: BUILT,
    shelf: 'stored',
    out: BUILD,
  },
  {
    title: 'GET /: served from the file',
    caption:
      'next start answers / with the saved HTML. x-nextjs-cache: HIT says it came from the prerender, and Home did not run: no server log.',
    phase: 'request',
    routes: BUILT,
    shelf: 'hit',
    req: { id: 'r1', label: 'GET /', res: '200 HIT', from: 'shelf' },
    out: [...BUILD, ...R1],
  },
  {
    title: 'GET / again: same timestamp',
    caption:
      'Every visitor gets the same bytes, frozen at build time. The timestamp is the one from the build log, however often you reload.',
    phase: 'request',
    routes: BUILT,
    shelf: 'hit',
    req: { id: 'r2', label: 'GET /', res: '200 HIT', from: 'shelf' },
    out: [...BUILD, ...R1, ...R2],
  },
  {
    title: 'GET /cart renders now',
    caption:
      'A dynamic route runs on every request. The log appears in the server terminal, the cookie value is real, and Cache-Control tells browsers and CDNs not to store it.',
    line: 12,
    phase: 'request',
    routes: BUILT,
    shelf: 'stored',
    render: 'render /cart',
    req: { id: 'r3', label: 'GET /cart', res: '200 no-store', from: 'render' },
    out: [...BUILD, ...R1, ...R2, ...R3],
  },
  {
    title: 'GET /search?q=lamp',
    caption: 'Same story: the page runs with this request’s query string. No x-nextjs-cache header on dynamic responses.',
    line: 21,
    phase: 'request',
    routes: BUILT,
    shelf: 'stored',
    render: 'render /search',
    req: { id: 'r4', label: 'GET /search', res: '200 no-store', from: 'render' },
    out: [...BUILD, ...R1, ...R2, ...R3, ...R4],
  },
  {
    title: 'GET /now, twice',
    caption: 'Two requests, two renders, two log lines and two different timestamps. Compare with /, which never changed.',
    line: 30,
    phase: 'request',
    routes: BUILT,
    shelf: 'stored',
    render: 'render /now',
    req: { id: 'r5', label: 'GET /now ×2', res: '200 no-store', from: 'render' },
    out: [...BUILD, ...R1, ...R2, ...R3, ...R4, ...R5a, ...R5b],
  },
  {
    title: 'What decided it',
    caption:
      'Not async, not the file name: the call. A route stays static until something in its render needs the request. Then it renders per request, forever.',
    phase: 'request',
    routes: BUILT,
    shelf: 'stored',
    out: [...BUILD, ...R1, ...R2, ...R3, ...R4, ...R5a, ...R5b],
  },
]
