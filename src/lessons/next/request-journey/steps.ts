import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * One request end to end. Each `// …` part was saved as its own file (plus the imports it needs), built
 * with `next build` and served with `next start` (Next.js 16.5.1). The browser side was driven with
 * headless Edge (playwright-core), recording console messages and request headers. Output copied
 * verbatim except: `…` marks a trimmed value (the per-build `_rsc` query, chunk hashes, long payload
 * rows), and module ids such as 62836 differ from build to build.
 */
export const code = `// proxy.ts
export function proxy(r: NextRequest) {
  console.log('proxy', r.method, r.nextUrl.pathname)
  return NextResponse.next()
}
export const config = {
  matcher: '/((?!_next/static|favicon.ico).*)',
}

// app/layout.tsx
export default function RootLayout({ children }) {
  console.log('render RootLayout')
  return <html><body>{children}</body></html>
}

// app/page.tsx
export default async function Home() {
  await connection()
  console.log('render Home')
  return <><Like /><Link href="/about">About</Link></>
}

// app/like.tsx
'use client'
export function Like() {
  useEffect(() => console.log('hydrated Like'), [])
  return <button onClick={() => alert('♥')}>♥</button>
}

// app/about/page.tsx
export default async function About() {
  await connection()
  console.log('render About')
  return <h1>About</h1>
}`

export type Zone = 'browser' | 'proxy' | 'server'
export type RouteId = 'home' | 'about' | 'notFound'
export type NodeId = 'layout' | 'home' | 'like' | 'about'
/** idle: not rendered in this pass · render: running now · sent: output on its way to the browser · ref: a client reference, not called here */
export type NodeState = 'idle' | 'render' | 'sent' | 'ref'
/** html: markup only, not interactive yet · live: hydrated · fresh: just arrived from a payload */
export type DomState = 'html' | 'live' | 'fresh'

export interface Dom {
  id: string
  label: string
  state: DomState
}

export interface Packet {
  /** Stays the same while one exchange travels, so the block slides between zones. */
  id: string
  label: string
  at: Zone
  /** webapi: a request on the network · micro: a response carrying output to the browser */
  tone: 'webapi' | 'micro'
}

export interface Step extends BaseStep {
  focus: Zone
  packet?: Packet
  proxy: boolean
  /** Route-table row that matched this request. */
  match?: RouteId
  server: Partial<Record<NodeId, NodeState>>
  url: string
  payload: boolean
  chunks: 'none' | 'loading' | 'done'
  dom: Dom[]
}

const B = [
  'build · ┌ ƒ /',
  'build · ├ ○ /_not-found',
  'build · └ ƒ /about',
  'build · ƒ Proxy (Middleware)',
]
const O_GET = 'http · GET /  (a document request: no RSC header)'
const O_PROXY = 'server · proxy GET /'
const O_LAYOUT = 'server · render RootLayout'
const O_HOME = 'server · render Home'
const O_HTML = [
  'http · 200 text/html; charset=utf-8',
  'http · <body>…<button>♥</button><a href="/about">About</a>',
]
const O_PAYLOAD = [
  'http · <script>self.__next_f.push([1,"…',
  'http ·   12:I[62836,["$2","$11"],"Like"]',
  'http ·   6:[["$","$L12",null,{}],["$","$L13",null,{"href":"/about",…}]]',
]
const O_CHUNKS = 'http · GET /_next/static/chunks/….js  ×7'
const O_HYDRATED = 'browser · hydrated Like'
const O_PREFETCH = [
  'http · GET /about?_rsc=…  next-router-prefetch: 1  ×2',
  'server · proxy GET /about',
  'server · proxy GET /about',
]
const O_NAV = ['http · GET /about?_rsc=…  rsc: 1, next-router-state-tree: …', 'server · proxy GET /about']
const O_ABOUT = 'server · render About'
const O_RSC = ['http · 200 text/x-component', 'http · 8:["$","h1",null,{"children":"About"}]']

const S1 = [...B, O_GET]
const S2 = [...S1, O_PROXY]
const S4 = [...S2, O_LAYOUT]
const S5 = [...S4, O_HOME]
const S6 = [...S5, ...O_HTML]
const S7 = [...S6, ...O_PAYLOAD]
const S8 = [...S7, O_CHUNKS]
const S9 = [...S8, O_HYDRATED]
const S10 = [...S9, ...O_PREFETCH]
const S11 = [...S10, ...O_NAV]
const S12 = [...S11, O_ABOUT]
const S13 = [...S12, ...O_RSC]

const htmlDom: Dom[] = [
  { id: 'button', label: '<button>♥', state: 'html' },
  { id: 'a', label: '<a>About', state: 'html' },
]
const liveDom: Dom[] = [
  { id: 'button', label: '<button>♥', state: 'live' },
  { id: 'a', label: '<a>About', state: 'live' },
]
const HOME_DONE = { layout: 'sent', home: 'sent', like: 'ref' } as const

export const steps: Step[] = [
  {
    title: 'The build left a route table',
    caption:
      'next build compiled proxy.ts and marked both pages ƒ: dynamic, rendered on demand, because they await connection(). Only the built-in /_not-found was prerendered (○). Nothing has run for a visitor yet.',
    focus: 'server',
    proxy: false,
    server: {},
    url: '',
    payload: false,
    chunks: 'none',
    dom: [],
    out: B,
  },
  {
    title: 'The browser asks for /',
    caption:
      'Typing the URL sends a plain document request. It carries no RSC header, so whatever answers must be a whole HTML page the browser can show on its own.',
    focus: 'browser',
    packet: { id: 'doc', label: 'GET /', at: 'browser', tone: 'webapi' },
    proxy: false,
    server: {},
    url: '/',
    payload: false,
    chunks: 'none',
    dom: [],
    out: S1,
  },
  {
    title: 'proxy.ts runs first',
    caption:
      'Before any route is chosen, the request passes through proxy. The path matches its matcher, so it logs and NextResponse.next() lets the request continue unchanged.',
    line: 3,
    focus: 'proxy',
    packet: { id: 'doc', label: 'GET /', at: 'proxy', tone: 'webapi' },
    proxy: true,
    server: {},
    url: '/',
    payload: false,
    chunks: 'none',
    dom: [],
    out: S2,
  },
  {
    title: 'The route matches',
    caption:
      '/ matches app/page.tsx, marked ƒ in the table, so there is no file from the build to send: it renders now. The files on its path, app/layout.tsx then app/page.tsx, become one tree.',
    line: 17,
    focus: 'server',
    packet: { id: 'doc', label: 'GET /', at: 'server', tone: 'webapi' },
    proxy: false,
    match: 'home',
    server: { layout: 'idle', home: 'idle' },
    url: '/',
    payload: false,
    chunks: 'none',
    dom: [],
    out: S2,
  },
  {
    title: 'RootLayout renders',
    caption: 'The root layout is a Server Component. It runs on the server and returns <html> and <body> with a hole where its children go.',
    line: 12,
    focus: 'server',
    packet: { id: 'doc', label: 'GET /', at: 'server', tone: 'webapi' },
    proxy: false,
    match: 'home',
    server: { layout: 'render', home: 'idle' },
    url: '/',
    payload: false,
    chunks: 'none',
    dom: [],
    out: S4,
  },
  {
    title: 'Home renders, Like is a reference',
    caption:
      'Home awaits connection() and logs. <Like /> comes from a \'use client\' file, so the Server Component render does not call it: it leaves a pointer to Like’s JS chunk, plus its props.',
    line: 19,
    focus: 'server',
    packet: { id: 'doc', label: 'GET /', at: 'server', tone: 'webapi' },
    proxy: false,
    match: 'home',
    server: { layout: 'sent', home: 'render', like: 'ref' },
    url: '/',
    payload: false,
    chunks: 'none',
    dom: [],
    out: S5,
  },
  {
    title: 'One response: HTML first',
    caption:
      'In the same pass Next turns that output into HTML. Like’s button is in the markup too: client components are rendered to HTML on the server. Its effect has not run, so the button does nothing yet.',
    line: 27,
    focus: 'browser',
    packet: { id: 'doc', label: 'HTML + RSC', at: 'browser', tone: 'micro' },
    proxy: false,
    match: 'home',
    server: HOME_DONE,
    url: '/',
    payload: false,
    chunks: 'none',
    dom: htmlDom,
    out: S6,
  },
  {
    title: 'The RSC payload rides along',
    caption:
      'Further down the same HTML, a <script> pushes the payload onto self.__next_f. Row 12 points at Like’s chunk and export name; row 6 is Home’s output, with $L12 where Like goes.',
    line: 20,
    focus: 'browser',
    packet: { id: 'doc', label: 'HTML + RSC', at: 'browser', tone: 'micro' },
    proxy: false,
    match: 'home',
    server: HOME_DONE,
    url: '/',
    payload: true,
    chunks: 'none',
    dom: htmlDom,
    out: S7,
  },
  {
    title: 'JS chunks skip the proxy',
    caption:
      'The HTML’s script tags fetch seven chunks from /_next/static: React, the router, and the small chunk holding Like. The matcher excludes that path, so proxy logs nothing for them.',
    line: 7,
    focus: 'browser',
    proxy: false,
    server: HOME_DONE,
    url: '/',
    payload: true,
    chunks: 'loading',
    dom: htmlDom,
    out: S8,
  },
  {
    title: 'Hydration',
    caption:
      'React builds the tree from the payload rows, not by re-running Home, and attaches it to the HTML already on screen. Like is the only component code it runs; its effect logs in the browser.',
    line: 26,
    focus: 'browser',
    proxy: false,
    server: HOME_DONE,
    url: '/',
    payload: true,
    chunks: 'done',
    dom: liveDom,
    out: S9,
  },
  {
    title: '<Link> prefetches /about',
    caption:
      'The link is on screen, so the router prefetches /about: two RSC requests marked Next-Router-Prefetch. Both pass the proxy, but About is dynamic, so they bring back the route’s shape, not a render.',
    line: 20,
    focus: 'proxy',
    packet: { id: 'prefetch', label: 'prefetch ×2', at: 'proxy', tone: 'webapi' },
    proxy: true,
    server: HOME_DONE,
    url: '/',
    payload: true,
    chunks: 'done',
    dom: liveDom,
    out: S10,
  },
  {
    title: 'Click: a soft navigation',
    caption:
      'No document request this time. The router fetches /about?_rsc=… with RSC: 1 and a Next-Router-State-Tree header listing the segments the browser already holds. The proxy runs again.',
    line: 20,
    focus: 'proxy',
    packet: { id: 'nav', label: 'RSC: 1', at: 'proxy', tone: 'webapi' },
    proxy: true,
    server: HOME_DONE,
    url: '/',
    payload: true,
    chunks: 'done',
    dom: liveDom,
    out: S11,
  },
  {
    title: 'Only About renders',
    caption:
      'No “render RootLayout” this time. The state tree says the browser already has the root layout, so the server renders only the segment that changed: About.',
    line: 33,
    focus: 'server',
    packet: { id: 'nav', label: 'RSC: 1', at: 'server', tone: 'webapi' },
    proxy: false,
    match: 'about',
    server: { layout: 'idle', about: 'render' },
    url: '/',
    payload: true,
    chunks: 'done',
    dom: liveDom,
    out: S12,
  },
  {
    title: 'Payload only, no HTML',
    caption:
      'The answer is text/x-component: rows, no HTML page. React swaps the page segment in place. <html> and <body> stay, Home’s Like unmounts, and the URL changes without a reload.',
    line: 34,
    focus: 'browser',
    packet: { id: 'nav', label: 'x-component', at: 'browser', tone: 'micro' },
    proxy: false,
    match: 'about',
    server: { layout: 'idle', about: 'sent' },
    url: '/about',
    payload: true,
    chunks: 'done',
    dom: [{ id: 'h1', label: '<h1>About', state: 'fresh' }],
    out: S13,
  },
]
