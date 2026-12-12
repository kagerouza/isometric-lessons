import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Proxy (formerly middleware). proxy.ts sits next to app/ in a small app with app/new, app/docs,
 * app/docs-v2 and public/logo.png; built with `next build`, served with `next start` (Next.js 16.5.1)
 * and requested with curl. The NextRequest type import is left out of the listing. Steps 11 to 13
 * rebuild the same app with the variant named in the caption. `<hash>` replaces a per-build chunk name.
 */
export const code = `// proxy.ts
import { NextResponse } from 'next/server'

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const runtime = process.env.NEXT_RUNTIME
  console.log('proxy', pathname, runtime)

  if (pathname === '/old') {
    const to = new URL('/new', req.url)
    return NextResponse.redirect(to)
  }
  if (pathname === '/docs') {
    const to = new URL('/docs-v2', req.url)
    return NextResponse.rewrite(to)
  }
  const res = NextResponse.next()
  res.headers.set('x-proxy', 'hit')
  return res
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|.*\\\\.png$).*)',
  ],
}`

export type RouteId = 'new' | 'docs' | 'docsV2' | 'logo' | 'static'
export type Where = 'browser' | 'matcher' | 'proxy'

export interface Step extends BaseStep {
  focus?: 'build' | 'browser' | 'matcher' | 'proxy' | 'routes'
  /** Proxy function: idle, or running for the current request. */
  running?: boolean
  /** The build-row plates. */
  build: { label: string; runtime?: 'nodejs' | 'edge' }
  /** The request in flight and where it is. */
  token?: { id: string; label: string; at: Where }
  /** The file that answered. */
  served?: RouteId
  arrow?: { from: Where; to: RouteId }
  /** What came back to the browser. */
  response?: string
  error?: boolean
}

const BUILD = 'build · ƒ Proxy (Middleware)'
const RUNTIME = 'build · functions-config-manifest: "/_middleware": { "runtime": "nodejs" }'
const S1 = 'server · proxy /old nodejs'
const H1 = 'http · 307 Temporary Redirect'
const H2 = 'http · location: /new'
const S2 = 'server · proxy /new nodejs'
const H3 = 'http · 200 OK · x-proxy: hit'
const S3 = 'server · proxy /docs nodejs'
const H4 = 'http · 200 OK · x-middleware-rewrite: /docs-v2'
const H5 = 'http · body <h1>docs v2</h1> · URL still /docs'
const H6 = 'http · GET /logo.png 200 image/png · no proxy log'
const H7 = 'http · GET /_next/static/chunks/<hash>.js 200 · no proxy log'

const P = { label: 'ƒ Proxy (Middleware)', runtime: 'nodejs' } as const
const BASE = [BUILD, RUNTIME]

export const steps: Step[] = [
  {
    title: 'proxy.ts, next to app/',
    caption:
      'In Next 16 the file is proxy.ts (or .js) at the project root, next to app/, and it exports a function named proxy (or a default export). The build lists it under the routes.',
    line: 4,
    focus: 'build',
    build: { label: P.label },
    out: [BUILD],
  },
  {
    title: 'It runs on Node.js',
    caption:
      'proxy runs in the Node.js runtime: the build registers it as a Node function, and NEXT_RUNTIME reads nodejs at request time. Full Node APIs are available.',
    line: 6,
    focus: 'build',
    build: P,
    out: BASE,
  },
  {
    title: 'GET /old: the matcher lets it in',
    caption:
      'Before proxy is called, the path is tested against config.matcher. /old is not a static asset or a .png, so the proxy will run.',
    line: 24,
    focus: 'matcher',
    build: P,
    token: { id: 'old', label: '/old', at: 'matcher' },
    out: BASE,
  },
  {
    title: 'proxy runs before any route',
    caption: 'No page has rendered yet. proxy sees the path the browser asked for and logs it.',
    line: 7,
    focus: 'proxy',
    running: true,
    build: P,
    token: { id: 'old', label: '/old', at: 'proxy' },
    out: [...BASE, S1],
  },
  {
    title: 'redirect: 307 and a Location',
    caption:
      'NextResponse.redirect answers right away with 307 Temporary Redirect. No route renders. The Location header is sent as the path /new, even though you built a full URL.',
    line: 11,
    focus: 'browser',
    build: P,
    token: { id: 'old-307', label: '307', at: 'browser' },
    response: '307 → /new',
    out: [...BASE, S1, H1, H2],
  },
  {
    title: 'The browser follows: a second pass',
    caption:
      'GET /new is a new request, so proxy runs again. Nothing matches, so NextResponse.next() lets the route answer and the header set here rides on its response.',
    line: 18,
    focus: 'routes',
    running: true,
    build: P,
    token: { id: 'new', label: '/new', at: 'proxy' },
    served: 'new',
    arrow: { from: 'proxy', to: 'new' },
    response: '200 x-proxy',
    out: [...BASE, S1, H1, H2, S2, H3],
  },
  {
    title: 'GET /docs: rewrite',
    caption:
      'A rewrite swaps the route that answers without telling the browser. app/docs exists, but it never runs: /docs-v2 renders instead.',
    line: 15,
    focus: 'proxy',
    running: true,
    build: P,
    token: { id: 'docs', label: '/docs', at: 'proxy' },
    served: 'docsV2',
    arrow: { from: 'proxy', to: 'docsV2' },
    out: [...BASE, S1, H1, H2, S2, H3, S3],
  },
  {
    title: 'Same URL, other content',
    caption:
      'The status is 200 and the address bar keeps /docs. Only an internal x-middleware-rewrite header gives it away. The x-proxy header is missing: that return came first.',
    line: 15,
    focus: 'browser',
    build: P,
    token: { id: 'docs-200', label: '200', at: 'browser' },
    served: 'docsV2',
    response: '/docs = v2',
    out: [...BASE, S1, H1, H2, S2, H3, S3, H4, H5],
  },
  {
    title: 'The matcher skips images',
    caption:
      'The negative lookahead excludes any path ending in .png. The file in public/ is served without calling proxy, so nothing is logged.',
    line: 24,
    focus: 'matcher',
    build: P,
    token: { id: 'logo', label: '/logo.png', at: 'matcher' },
    served: 'logo',
    arrow: { from: 'matcher', to: 'logo' },
    response: '200 png',
    out: [...BASE, S1, H1, H2, S2, H3, S3, H4, H5, H6],
  },
  {
    title: 'And the build’s own files',
    caption:
      'JS chunks under /_next/static are excluded too. Without that, every script on every page would pay for a proxy call.',
    line: 24,
    focus: 'matcher',
    build: P,
    token: { id: 'chunk', label: 'chunk.js', at: 'matcher' },
    served: 'static',
    arrow: { from: 'matcher', to: 'static' },
    response: '200 js',
    out: [...BASE, S1, H1, H2, S2, H3, S3, H4, H5, H6, H7],
  },
  {
    title: 'The old name still works, on edge',
    caption:
      'Rename the file middleware.ts and the export middleware: the build warns but still works. The old convention keeps its old default, though: the log now says edge.',
    line: 4,
    focus: 'build',
    build: { label: 'middleware.ts ⚠', runtime: 'edge' },
    token: { id: 'old-mw', label: '/old', at: 'proxy' },
    running: true,
    out: [
      'build · ⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.',
      'build · npx @next/codemod@canary middleware-to-proxy .',
      'server · proxy /old edge',
    ],
  },
  {
    title: 'Edge has no full Node',
    caption:
      'Add process.versions.node to the log line. proxy.ts builds and logs 20.11.0; middleware.ts fails the build, because edge code cannot use Node APIs.',
    line: 7,
    focus: 'build',
    build: { label: 'middleware.ts ⚠', runtime: 'edge' },
    error: true,
    out: [
      'build · Error: A Node.js API is used (process.versions at line: 5) which is not supported in the Edge Runtime.',
    ],
  },
  {
    title: 'proxy cannot switch to edge',
    caption:
      'Back in proxy.ts, add runtime: \'edge\' to config. The build refuses: proxy is Node.js only. Code that needs edge keeps the deprecated middleware.ts for now.',
    line: 22,
    focus: 'build',
    build: { label: P.label, runtime: 'edge' },
    error: true,
    out: [
      "build · Error: Next.js can't recognize the exported `config` field in route. Proxy does not support Edge runtime.",
    ],
  },
]
