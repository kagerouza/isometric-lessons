import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Six special files in two folders. Each `// app/…` part was saved as its own file (page.tsx also defines
 * `wait = (ms) => new Promise((r) => setTimeout(r, ms))`), built with `next build` and served with
 * `next start` (Next.js 16.5.1); requests with curl and headless Edge. The fiber chain in step 10 was read
 * from the same app under `next dev` (production builds minify component names) by walking
 * `__reactFiber…`.return from the <ul> up; it is shortened to the boundary components. Output copied
 * verbatim except: `…` marks trimmed markup, and the error digest differs per build.
 */
export const code = `// app/layout.tsx
export default function RootLayout({ children }) {
  console.log('render RootLayout')
  return <html><body>{children}</body></html>
}

// app/not-found.tsx
export default function NotFound() {
  console.log('render NotFound')
  return <h1>No such page</h1>
}

// app/shop/layout.tsx
export default function ShopLayout({ children }) {
  console.log('render ShopLayout')
  return <section><nav>Shop</nav>{children}</section>
}

// app/shop/loading.tsx
export default function Loading() {
  return <p>Loading…</p>
}

// app/shop/error.tsx
'use client'
export default function ShopError() {
  return <p>Shop is down</p>
}

// app/shop/page.tsx
export default async function Page({ searchParams }) {
  const { fail } = await searchParams
  console.log('render ShopPage')
  await wait(1000)
  if (fail) throw new Error('db down')
  return <ul><li>Lamp</li></ul>
}`

export type FileId = 'layout' | 'notFound' | 'shopLayout' | 'loading' | 'error' | 'page'
export type NodeId = 'root' | 'nfb' | 'notFound' | 'shop' | 'eb' | 'shopError' | 'suspense' | 'loading' | 'page'
/** idle: in the tree, not doing anything · render: running now · sent: output on its way / on screen · wait: dynamic, not ready yet · static: prerendered */
export type NodeState = 'idle' | 'render' | 'sent' | 'wait' | 'static'

export interface Step extends BaseStep {
  /** Files lit on the folder side. */
  files: FileId[]
  nodes: Partial<Record<NodeId, NodeState>>
  /** A node that threw (coral ring) or the boundary that caught it. */
  alert?: NodeId
  /** Which request this step belongs to, shown on the floor. */
  url?: string
}

const B = ['build · ┌ ○ /_not-found', 'build · └ ƒ /shop']
const R1 = [...B, 'http · GET /shop', 'server · render RootLayout']
const R2 = [...R1, 'server · render NotFound']
const R3 = [...R2, 'server · render ShopLayout']
const R6 = [...R3, 'server · render ShopPage']
const R7 = [
  ...R6,
  'http · 200 text/html; charset=utf-8',
  'http · <section><nav>Shop</nav><!--$?--><template id="B:0"></template><p>Loading…</p><!--/$--></section>',
]
const R8 = [...R7, 'http · <div hidden id="S:0">…<ul><li>Lamp</li></ul></div>', 'http · $RC("B:0","S:0")']
const R9 = [
  ...R8,
  'browser · (next dev) <ul> up to <html>, boundaries only:',
  'browser ·   <body> › ErrorBoundary › LoadingBoundary',
  'browser ·     › HTTPAccessFallbackBoundary › <section>',
  'browser ·   <section> › ErrorBoundary › ErrorBoundaryHandler',
  'browser ·     › LoadingBoundary › Suspense › <ul>',
]
const R10 = [
  ...R9,
  'http · GET /shop?fail=1',
  'server · render RootLayout',
  'server · render NotFound',
  'server · render ShopLayout',
  'server · render ShopPage',
  'server · ⨯ Error: db down',
]
const R11 = [...R10, 'http · 200 … $RX("B:0","564994416")', 'browser · <section><nav>Shop</nav><p>Shop is down</p></section>']
const R12 = [...R11, 'http · GET /nope', 'http · 404 (the prerendered /_not-found)', 'browser · <h1>No such page</h1>']

const TREE_WAIT = {
  root: 'sent',
  nfb: 'idle',
  notFound: 'idle',
  shop: 'sent',
  eb: 'idle',
  shopError: 'idle',
  suspense: 'idle',
} as const

export const steps: Step[] = [
  {
    title: 'Six files, two folders',
    caption:
      'Folders give the URL: app/shop is /shop. The file names are reserved roles. The build only lists routes: /shop is ƒ because the page reads searchParams, and not-found.tsx became the prerendered /_not-found.',
    files: [],
    nodes: {},
    out: B,
  },
  {
    title: 'The root layout is outermost',
    caption:
      'A request for /shop walks the folders from app/ down. app/layout.tsx is the top of the tree: everything for every URL renders inside its {children}.',
    line: 2,
    files: ['layout'],
    nodes: { root: 'render' },
    url: '/shop',
    out: R1,
  },
  {
    title: 'not-found.tsx wraps what is below',
    caption:
      'The root folder’s not-found.tsx becomes a boundary inside RootLayout, around app/shop. Its element is built up front and passed in as the fallback, which is why “render NotFound” prints on a request that found its page.',
    line: 9,
    files: ['notFound'],
    nodes: { root: 'sent', nfb: 'idle', notFound: 'render' },
    url: '/shop',
    out: R2,
  },
  {
    title: 'ShopLayout nests inside',
    caption:
      'app/shop/layout.tsx is the next level. Its <section> and <nav> wrap everything under /shop, and its {children} is where the shop folder’s own boundaries go.',
    line: 14,
    files: ['shopLayout'],
    nodes: { root: 'sent', nfb: 'idle', notFound: 'idle', shop: 'render' },
    url: '/shop',
    out: R3,
  },
  {
    title: 'error.tsx sits inside the layout',
    caption:
      'error.tsx becomes an error boundary placed in ShopLayout’s children, not around ShopLayout. It must be a client component: catching happens in the browser. Nothing has failed, so ShopError stays a reference.',
    line: 25,
    files: ['error'],
    nodes: { root: 'sent', nfb: 'idle', notFound: 'idle', shop: 'sent', eb: 'idle', shopError: 'idle' },
    url: '/shop',
    out: R3,
  },
  {
    title: 'loading.tsx becomes Suspense',
    caption: 'Inside the error boundary, loading.tsx is the fallback of a Suspense boundary that wraps the page. Loading is a sibling of the page: one or the other is on screen.',
    line: 20,
    files: ['loading'],
    nodes: { ...TREE_WAIT, loading: 'idle' },
    url: '/shop',
    out: R3,
  },
  {
    title: 'The page renders and waits',
    caption: 'page.tsx is the innermost node. It logs, then waits a second for its data. Everything above it is already done.',
    line: 34,
    files: ['page'],
    nodes: { ...TREE_WAIT, loading: 'idle', page: 'wait' },
    url: '/shop',
    out: R6,
  },
  {
    title: 'First flush: the fallback',
    caption:
      'Next does not wait. The HTML goes out with ShopLayout’s <section> and, inside it, the Suspense markers <!--$?--> around <p>Loading…</p>. The markup itself shows the nesting.',
    line: 21,
    files: ['shopLayout', 'loading'],
    nodes: { ...TREE_WAIT, loading: 'sent', page: 'wait' },
    url: '/shop',
    out: R7,
  },
  {
    title: 'The page streams in',
    caption: 'A second later the page’s <ul> arrives in a hidden <div id="S:0"> later in the same response, and $RC swaps it into the B:0 slot. The fallback is gone; the <nav> never moved.',
    line: 36,
    files: ['page'],
    nodes: { ...TREE_WAIT, loading: 'idle', page: 'sent' },
    url: '/shop',
    out: R8,
  },
  {
    title: 'What React actually mounted',
    caption:
      'Walking the fibers up from <ul> under next dev gives the same order. Under <body>: the root’s boundaries, with only not-found active. Under <section>: the error handler, then Suspense. Server components leave no fiber, only their HTML.',
    files: ['layout', 'notFound', 'shopLayout', 'error', 'loading', 'page'],
    nodes: { ...TREE_WAIT, loading: 'idle', page: 'sent' },
    url: '/shop',
    out: R9,
  },
  {
    title: '?fail=1: the page throws',
    caption:
      'Same tree, but the page throws after its wait. The server logs the error. The loading HTML has already gone out with status 200, so the status cannot change now.',
    line: 35,
    files: ['page'],
    nodes: { ...TREE_WAIT, loading: 'sent', page: 'wait' },
    alert: 'page',
    url: '/shop?fail=1',
    out: R10,
  },
  {
    title: 'The nearest error boundary catches',
    caption:
      '$RX marks the B:0 slot as failed, and the payload row for the page is an error. React renders the slot in the browser, hits that error, and the closest boundary above, error.tsx, shows ShopError. The <nav> stays.',
    line: 27,
    files: ['error'],
    nodes: { ...TREE_WAIT, eb: 'render', shopError: 'sent', suspense: 'idle' },
    alert: 'eb',
    url: '/shop?fail=1',
    out: R11,
  },
  {
    title: '/nope: the not-found boundary',
    caption:
      'No folder matches /nope. Next serves the prerendered /_not-found with status 404 and logs nothing: NotFound inside RootLayout, with no shop files anywhere in the tree.',
    line: 10,
    files: ['layout', 'notFound'],
    nodes: { root: 'static', nfb: 'idle', notFound: 'static' },
    url: '/nope',
    out: R12,
  },
]
