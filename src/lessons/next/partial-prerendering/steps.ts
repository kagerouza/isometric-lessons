import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with `next build` and served with `next start` (Next.js 16.5.1) next to a plain root layout. The
 * response was read chunk by chunk with fetch + getReader() and a `cart=3` cookie. Build and server lines
 * are verbatim except that the long warning 16.5 prints about the missing partialPrefetching option (at
 * build and at start) is left out. HTML chunks are abridged
 * (script tags left out) and arrival times are rounded (~0 s was ~50 ms warm). The last step is a variant
 * built separately: lines 28–30 replaced by a bare <Cart />.
 */
export const code = `// next.config.ts
export default { cacheComponents: true }

// app/product/page.tsx
import { Suspense } from 'react'
import { cookies } from 'next/headers'

async function Price() {
  'use cache'
  console.log('Price computed')
  return <p>Price: $49</p>
}

async function Cart() {
  const jar = await cookies()
  const n = jar.get('cart')?.value ?? '0'
  await new Promise((r) => setTimeout(r, 1000))
  console.log('Cart rendered', n)
  return <p>Cart: {n} items</p>
}

export default function Product() {
  console.log('Product rendered')
  return (
    <main>
      <h1>Desk lamp</h1>
      <Price />
      <Suspense fallback={<p>Loading cart…</p>}>
        <Cart />
      </Suspense>
    </main>
  )
}`

/** idle · render: running now · cached: result from the 'use cache' entry · static: part of the shell · hole: postponed to request time */
export type BuildState = 'idle' | 'render' | 'cached' | 'static' | 'hole'
/** At request time: render: running now · wait: suspended on its await · done: sent */
export type ReqState = 'render' | 'wait' | 'done'

export interface Step extends BaseStep {
  build: { product: BuildState; price: BuildState; cart: BuildState }
  /** The 'use cache' entry for Price: absent, stored, or read right now. */
  cache: 'none' | 'stored' | 'hit'
  /** The prerendered shell (product.html): absent, stored, or being sent right now. */
  shell: 'none' | 'stored' | 'hit'
  /** The per-request render (resume). */
  req?: { product: ReqState; cart?: ReqState }
  /** What the browser shows in the cart slot. */
  slot?: 'fallback' | 'shown'
  /** The build failed (variant). */
  error?: boolean
}

const CC = 'build · - Cache Components enabled'
const P = 'build · Product rendered'
const PC = 'build · Price computed'
const TABLE = [
  'build · Route (app)      Revalidate  Expire',
  'build · ┌ ○ /_not-found',
  'build · └ ◐ /product            15m      1y',
  'build · ○  (Static)             prerendered as static content',
  'build · ◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content',
]
const BUILD = [CC, P, PC, P, ...TABLE]
const HEAD = [
  'http · GET /product (Cookie: cart=3) → 200',
  'http · x-nextjs-prerender: 1 · x-nextjs-postponed: 1',
  'http · Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate',
]
const SHELL =
  'http · ~0 s  <main><h1>Desk lamp</h1><p>Price: $49</p><!--$?--><template id="B:0"></template><p>Loading cart…</p><!--/$--></main>'
const SERVER_P = 'server · Product rendered'
const SERVER_C = 'server · Cart rendered 3'
const HOLE = ['http · ~1 s  <div hidden id="S:0"><p>Cart: <!-- -->3<!-- --> items</p></div>', 'http · ~1 s  <script>…$RC("B:0","S:0")</script>']
const SHOWN = 'browser · Desk lamp | Price: $49 | Cart: 3 items'
const REQ = [...HEAD, SHELL, SERVER_P, SERVER_C, ...HOLE, SHOWN]
const ERR = [
  'build · (variant: <Cart /> outside <Suspense>)',
  'build · Error: Route "/product": Next.js encountered uncached or runtime data during prerendering.',
  'build · `fetch(...)`, `cookies()`, `headers()`, `params`, `searchParams`, or `connection()` accessed outside of `<Suspense>` prevents the route from being prerendered, blocking the page load and leading to a slower user experience.',
  'build · Export encountered an error on /product/page: /product, exiting the build.',
]

const IDLE: Step['build'] = { product: 'idle', price: 'idle', cart: 'idle' }
const BUILT: Step['build'] = { product: 'static', price: 'cached', cart: 'hole' }

export const steps: Step[] = [
  {
    title: 'Turn on Cache Components',
    caption:
      'cacheComponents: true changes the rules from the last lesson. A route is no longer all static or all dynamic: each part of the page decides for itself.',
    line: 2,
    build: IDLE,
    cache: 'none',
    shell: 'none',
    out: [CC],
  },
  {
    title: 'The build renders Product',
    caption: 'next build renders the page with no visitor, as before. Product is a plain component, so it runs and logs in the build output.',
    line: 23,
    build: { ...IDLE, product: 'render' },
    cache: 'none',
    shell: 'none',
    out: [CC, P],
  },
  {
    title: "'use cache': computed once, stored",
    caption:
      "Price is marked 'use cache'. It runs at build time and its output goes into the cache, so it becomes part of the static result.",
    line: 9,
    build: { product: 'render', price: 'render', cart: 'idle' },
    cache: 'stored',
    shell: 'none',
    out: [CC, P, PC],
  },
  {
    title: 'cookies() inside Suspense: a hole',
    caption:
      'Cart awaits cookies(). There are none at build time. Instead of failing the whole route, Next postpones just this boundary and keeps its fallback.',
    line: 15,
    build: { product: 'render', price: 'cached', cart: 'hole' },
    cache: 'stored',
    shell: 'none',
    out: [CC, P, PC],
  },
  {
    title: 'A second pass, Price from cache',
    caption:
      'Product logs again: the build renders the page twice. Price does not: the second pass reads its cached output, so "Price computed" appears only once.',
    line: 23,
    build: { product: 'render', price: 'cached', cart: 'hole' },
    cache: 'hit',
    shell: 'none',
    out: [CC, P, PC, P],
  },
  {
    title: 'The shell is saved',
    caption:
      'The result is written to disk as product.html: the heading, the price and the fallback inside <template id="B:0">. The hole is a marker, not a blank.',
    line: 28,
    build: BUILT,
    cache: 'stored',
    shell: 'stored',
    out: [CC, P, PC, P],
  },
  {
    title: '◐ Partial Prerender',
    caption:
      'The route table gets a third symbol. Revalidate 15m and Expire 1y come from Price’s default cache life: that is how long the shell may be reused.',
    build: BUILT,
    cache: 'stored',
    shell: 'stored',
    out: BUILD,
  },
  {
    title: 'GET /product: the shell goes first',
    caption:
      'A request arrives with cart=3. Next sends the prerendered shell straight from disk. x-nextjs-postponed: 1 says a hole is still to come in this same response.',
    build: BUILT,
    cache: 'stored',
    shell: 'hit',
    req: { product: 'render' },
    slot: 'fallback',
    out: [...BUILD, ...HEAD, SHELL],
  },
  {
    title: 'The render resumes',
    caption:
      'At the same time the server resumes the postponed render. Product runs again (its log shows up per request), but Price is a cache hit: no "Price computed".',
    line: 23,
    build: BUILT,
    cache: 'hit',
    shell: 'stored',
    req: { product: 'render', cart: 'wait' },
    slot: 'fallback',
    out: [...BUILD, ...HEAD, SHELL, SERVER_P],
  },
  {
    title: '~1 s: the hole streams in',
    caption:
      'Cart reads the real cookie, waits its second and renders. Its HTML arrives as a hidden div plus $RC, exactly like streaming without PPR.',
    line: 18,
    build: BUILT,
    cache: 'stored',
    shell: 'stored',
    req: { product: 'done', cart: 'done' },
    slot: 'fallback',
    out: [...BUILD, ...HEAD, SHELL, SERVER_P, SERVER_C, ...HOLE],
  },
  {
    title: 'The browser shows the cart',
    caption:
      'The fallback is swapped for "Cart: 3 items". The response as a whole is private and no-store, because it carries this visitor’s cookie.',
    build: BUILT,
    cache: 'stored',
    shell: 'stored',
    req: { product: 'done', cart: 'done' },
    slot: 'shown',
    out: [...BUILD, ...REQ],
  },
  {
    title: 'Compare: static and dynamic in one route',
    caption:
      'Without Cache Components the cookies() call made the whole route ƒ. Here only the Suspense boundary around Cart is per request; the heading and price are build output.',
    build: BUILT,
    cache: 'stored',
    shell: 'stored',
    req: { product: 'done', cart: 'done' },
    slot: 'shown',
    out: [...BUILD, ...REQ],
  },
  {
    title: 'Variant: no Suspense, no build',
    caption:
      'Move <Cart /> out of its Suspense boundary and rebuild. With nowhere to put a hole, Next refuses to ship a page that would block on cookies(): the build fails.',
    line: 29,
    build: { product: 'render', price: 'cached', cart: 'hole' },
    cache: 'stored',
    shell: 'none',
    error: true,
    out: [...BUILD, ...REQ, ...ERR],
  },
]
