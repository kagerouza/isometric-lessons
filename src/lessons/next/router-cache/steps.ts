import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * The client router cache. Built with Next.js 16.5.1 (`next build`, `next start`) and driven with
 * headless Edge (playwright-core), recording every request's RSC / Next-Router-* headers and the browser
 * console. Imports and the Props type are left out of the listing. Placeholders: `_rsc=…` stands for the
 * per-request cache-busting hash, <T1>…<T4> for the ISO timestamps the live page printed.
 */
export const code = `// app/shop/layout.tsx
export default function Layout({ children }: Props) {
  return <section>
    <nav>
      <Link href="/shop/a">A</Link>
      <Link href="/shop/b">B</Link>
      <Link href="/shop/live">live</Link>
    </nav>
    <Counter />
    {children}
  </section>
}

// app/shop/Counter.tsx
'use client'
export function Counter() {
  const [n, setN] = useState(0)
  const r = useRouter()
  useEffect(() => console.log('Counter mounted'), [])
  return <>
    <button onClick={() => setN(n + 1)}>{n}</button>
    <button onClick={() => r.refresh()}>↻</button>
  </>
}

// app/shop/live/page.tsx
export default async function Live() {
  await connection()
  const t = new Date().toISOString()
  console.log('render live', t)
  return <p>live {t}</p>
}

// app/shop/a/page.tsx (b/page.tsx says "page b")
export default function A() { return <p>page a</p> }`

export type RouteId = 'a' | 'b' | 'live'
/** tree: route tree and head only, nothing to render · full: every segment, ready to show · fresh: just fetched for a navigation */
export type CacheState = 'tree' | 'full' | 'fresh'

export interface CacheEntry {
  state: CacheState
  label: string
  /** Bumps when the entry is fetched again, so the plate drops in fresh. */
  v: number
}

export type ArrowEnd = `srv-${RouteId}` | `cache-${RouteId}` | 'page'

export interface Arrow {
  from: ArrowEnd
  to: ArrowEnd
  /** net: over the network · use: served from the router cache */
  kind: 'net' | 'use'
}

export interface Step extends BaseStep {
  /** A route is rendering on the server right now. */
  rendering?: RouteId
  cache: Partial<Record<RouteId, CacheEntry>>
  /** What the browser shows; null before the first load. */
  screen: { page: RouteId; label: string; counter: number; /** Bumps when Counter mounts again. */ mount: number } | null
  /** What to highlight in the browser. */
  focus?: 'counter' | 'page'
  arrows: Arrow[]
}

const BUILD = ['build · ○ /shop/a', 'build · ○ /shop/b', 'build · ƒ /shop/live']
const DOC_A = 'http · GET /shop/a 200 text/html; charset=utf-8'
const MOUNT = 'browser · Counter mounted'
const PRE_STATIC = [
  'http · GET /shop/b?_rsc=… next-router-segment-prefetch: /_tree',
  'http · GET /shop/b?_rsc=… next-router-segment-prefetch: /shop/b/__PAGE__',
  'http · 200 text/x-component, cache-control: s-maxage=31536000',
]
const PRE_DYN = [
  'http · GET /shop/live?_rsc=… next-router-segment-prefetch: /_tree',
  'http · GET /shop/live?_rsc=… next-router-prefetch: 1, next-router-state-tree: …',
  'http · 200 text/x-component, cache-control: private, no-cache, no-store, max-age=0, must-revalidate',
]
const NAV = 'http · GET /shop/live?_rsc=… rsc: 1, next-router-state-tree: …'
const render = (t: string) => `server · render live <${t}>`

const LOADED = [...BUILD, DOC_A, MOUNT]
const PREFETCHED = [...LOADED, ...PRE_STATIC, ...PRE_DYN]
const LIVE1 = [...PREFETCHED, NAV, render('T1')]
const LIVE2 = [...LIVE1, NAV, render('T2')]
const LIVE3 = [...LIVE2, NAV, render('T3')]

const full = (id: 'a' | 'b', v = 1): CacheEntry => ({ state: 'full', label: `${id} · full`, v })
const tree: CacheEntry = { state: 'tree', label: 'live · tree', v: 1 }
const fresh = (t: string, v: number): CacheEntry => ({ state: 'fresh', label: `live · ${t}`, v })
const scr = (page: RouteId, label: string, counter: number, mount = 1) => ({ page, label, counter, mount })

const STATIC_CACHE = { a: full('a'), b: full('b') }

export const steps: Step[] = [
  {
    title: 'Two static pages, one dynamic',
    caption:
      'The build prerenders /shop/a and /shop/b (○). /shop/live awaits connection(), so it is ƒ: rendered on the server for every request. All three share the shop layout.',
    line: 2,
    cache: {},
    screen: null,
    arrows: [],
    out: BUILD,
  },
  {
    title: 'The first load is a document',
    caption:
      'Opening /shop/a is a normal HTML request. The browser renders the layout, the Counter and page a, and the Counter mounts. From here on, the router takes over.',
    line: 19,
    cache: {},
    screen: scr('a', 'page a', 0),
    focus: 'page',
    arrows: [{ from: 'srv-a', to: 'page', kind: 'net' }],
    out: LOADED,
  },
  {
    title: 'Visible links prefetch',
    caption:
      'As soon as each Link is in the viewport, the router prefetches its route: first the route tree (/_tree), then the segments. For static pages that is everything needed to show them.',
    line: 6,
    cache: STATIC_CACHE,
    screen: scr('a', 'page a', 0),
    arrows: [
      { from: 'srv-a', to: 'cache-a', kind: 'net' },
      { from: 'srv-b', to: 'cache-b', kind: 'net' },
    ],
    out: [...LOADED, ...PRE_STATIC],
  },
  {
    title: 'A dynamic link prefetches less',
    caption:
      'The live link is prefetched too, but only its route tree and head come back, marked no-store. The page itself depends on the request, so it is not rendered ahead.',
    line: 7,
    cache: { ...STATIC_CACHE, live: tree },
    screen: scr('a', 'page a', 0),
    arrows: [{ from: 'srv-live', to: 'cache-live', kind: 'net' }],
    out: PREFETCHED,
  },
  {
    title: 'Some client state',
    caption: 'Click the counter three times. This state lives in the browser, inside the shared layout.',
    line: 21,
    cache: { ...STATIC_CACHE, live: tree },
    screen: scr('a', 'page a', 3),
    focus: 'counter',
    arrows: [],
    out: PREFETCHED,
  },
  {
    title: 'Navigating to B: no request',
    caption:
      'Clicking B makes no network request at all: page b is already in the router cache. Only the page segment is swapped; the layout and Counter stay mounted, still at 3.',
    line: 6,
    cache: { ...STATIC_CACHE, live: tree },
    screen: scr('b', 'page b', 3),
    focus: 'page',
    arrows: [{ from: 'cache-b', to: 'page', kind: 'use' }],
    out: PREFETCHED,
  },
  {
    title: 'Navigating to live: RSC only',
    caption:
      'The cache has nothing to render for live, so the router fetches it: one request with rsc: 1 and the current route tree, no prefetch header. The server renders; the answer is RSC, not HTML.',
    line: 30,
    rendering: 'live',
    cache: { ...STATIC_CACHE, live: fresh('T1', 2) },
    screen: scr('live', 'live T1', 3),
    focus: 'page',
    arrows: [
      { from: 'srv-live', to: 'cache-live', kind: 'net' },
      { from: 'cache-live', to: 'page', kind: 'use' },
    ],
    out: LIVE1,
  },
  {
    title: 'The layout survived',
    caption:
      "Still 3, and no second 'Counter mounted'. A soft navigation replaces only the segments below the shared layout. Back to A: served from the cache again, no request.",
    line: 9,
    cache: { ...STATIC_CACHE, live: fresh('T1', 2) },
    screen: scr('a', 'page a', 3),
    focus: 'counter',
    arrows: [{ from: 'cache-a', to: 'page', kind: 'use' }],
    out: LIVE1,
  },
  {
    title: 'Back: straight from the cache',
    caption:
      'The browser back button shows live again with the same T1 timestamp. No request was made and the server logged nothing: back and forward reuse what the router kept.',
    cache: { ...STATIC_CACHE, live: fresh('T1', 2) },
    screen: scr('live', 'live T1', 3),
    focus: 'page',
    arrows: [{ from: 'cache-live', to: 'page', kind: 'use' }],
    out: LIVE1,
  },
  {
    title: 'A new Link click refetches dynamic',
    caption:
      'Go to A, then click live again. Unlike back, a fresh navigation does not reuse dynamic data by default: another RSC request, another server render, timestamp T2.',
    line: 7,
    rendering: 'live',
    cache: { ...STATIC_CACHE, live: fresh('T2', 3) },
    screen: scr('live', 'live T2', 3),
    focus: 'page',
    arrows: [
      { from: 'srv-live', to: 'cache-live', kind: 'net' },
      { from: 'cache-live', to: 'page', kind: 'use' },
    ],
    out: LIVE2,
  },
  {
    title: 'router.refresh() refetches',
    caption:
      'The refresh button asks the server for the current route again (T3) and throws away the prefetched entries, which are fetched again. The Counter keeps 3: refresh merges new server output into the live tree.',
    line: 22,
    rendering: 'live',
    cache: { a: full('a', 2), b: full('b', 2), live: fresh('T3', 4) },
    screen: scr('live', 'live T3', 3),
    focus: 'counter',
    arrows: [
      { from: 'srv-live', to: 'cache-live', kind: 'net' },
      { from: 'cache-live', to: 'page', kind: 'use' },
    ],
    out: LIVE3,
  },
  {
    title: 'A reload starts over',
    caption:
      'A browser reload is a new document: HTML from the server, an empty router cache, a fresh prefetch of the links, and a new Counter that mounts at 0.',
    line: 17,
    rendering: 'live',
    cache: { a: full('a', 3), b: full('b', 3) },
    screen: scr('live', 'live T4', 0, 2),
    focus: 'counter',
    arrows: [{ from: 'srv-live', to: 'page', kind: 'net' }],
    out: [...LIVE3, 'http · GET /shop/live 200 text/html; charset=utf-8', render('T4'), MOUNT],
  },
]
