import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Verified with Next.js 16.5.1 (Turbopack): the page below was built with `next build`, served with
 * `next start` and requested with curl. Then `export const dynamicParams = false` was added and the
 * app was built and served again. Build logs, the route table, server logs and headers are copied
 * verbatim; `<n>` replaces a timing that changes per run.
 */
export const code = `// app/posts/[slug]/page.tsx
export async function generateStaticParams() {
  console.log('generateStaticParams')
  return [{ slug: 'hello' }, { slug: 'world' }]
}

export default async function Post({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  console.log('render', slug)
  return <h1>Post: {slug}</h1>
}

// second build: add this export
export const dynamicParams = false

// next start, then curl:
// GET /posts/hello · /posts/third · /posts/third`

/** cached: saved HTML on the shelf · rendering: Post is producing it now · hit: being sent out */
export type PlateState = 'cached' | 'rendering' | 'hit'

export interface Plate {
  slug: string
  state: PlateState
}

export interface Step extends BaseStep {
  gsp: 'idle' | 'run' | 'done'
  /** What Post is rendering right now, and where. */
  render: { label: string; at: 'build' | 'request' } | null
  plates: Plate[]
  req?: { path: string; result: 'HIT' | 'MISS' | '404' }
  arrow?: 'build' | 'hit' | 'miss'
  dynamicParams: boolean
  /** The server was stopped and started again. */
  restarted?: boolean
}

/** The console collapses runs of spaces; non-breaking spaces keep the route table's columns. */
const nb = (s: string) => s.replace(/ {2,}/g, (m) => ' '.repeat(m.length))

const B1 = 'build · generateStaticParams'
const B2 = 'build · render hello'
const B3 = 'build · render world'
const TABLE = [
  'build · Route (app)',
  'build · ┌ ○ /_not-found',
  nb('build · └   /posts/[slug]'),
  nb('build ·   ├ ● /posts/hello'),
  nb('build ·   └ ● /posts/world'),
  nb('build · ○  (Static)  prerendered as static content'),
  nb('build · ●  (SSG)     prerendered as static HTML (uses generateStaticParams)'),
]
const BUILD = [B1, B2, B3, ...TABLE]

const H200 = (p: string) => `http · GET ${p} → 200 OK`
const HIT = 'http · x-nextjs-cache: HIT'
const MISS = 'http · x-nextjs-cache: MISS'
const R3 = 'server · render third'
const READY = 'server · ✓ Ready in <n>ms'

const hello = (state: PlateState = 'cached'): Plate => ({ slug: 'hello', state })
const world = (state: PlateState = 'cached'): Plate => ({ slug: 'world', state })
const third = (state: PlateState = 'cached'): Plate => ({ slug: 'third', state })

const REQ1 = [H200('/posts/hello'), HIT]
const REQ2 = [R3, H200('/posts/third'), MISS]
const REQ3 = [H200('/posts/third'), HIT]

export const steps: Step[] = [
  {
    title: 'One file, any slug',
    caption:
      'The folder name [slug] makes one page answer /posts/hello, /posts/world and /posts/anything. Before the build Next knows the pattern, but not a single real URL.',
    gsp: 'idle',
    render: null,
    plates: [],
    dynamicParams: true,
    out: [],
  },
  {
    title: 'The build asks for params',
    caption:
      'next build calls generateStaticParams once, while it collects page data. Each object it returns is one URL to prerender: here, two.',
    line: 3,
    gsp: 'run',
    render: null,
    plates: [],
    dynamicParams: true,
    out: [B1],
  },
  {
    title: 'Two renders at build time',
    caption:
      'Post runs once per object, inside next build. Both pages become HTML plus an RSC payload in .next, before anyone has asked for them.',
    line: 13,
    gsp: 'done',
    render: { label: 'Post ×2', at: 'build' },
    plates: [hello('rendering'), world('rendering')],
    arrow: 'build',
    dynamicParams: true,
    out: [B1, B2, B3],
  },
  {
    title: 'params is a Promise',
    caption:
      'Since Next 15, params arrives as a Promise. Await it before you read slug. Reading params.slug directly gives undefined, with no error.',
    line: 12,
    gsp: 'done',
    render: null,
    plates: [hello(), world()],
    dynamicParams: true,
    out: [B1, B2, B3],
  },
  {
    title: 'The route table',
    caption:
      'Each prerendered path gets ● (SSG). The /posts/[slug] row has no symbol: it only groups the paths under the pattern. Next 16.5 prints no size or First Load JS columns.',
    gsp: 'done',
    render: null,
    plates: [hello(), world()],
    dynamicParams: true,
    out: BUILD,
  },
  {
    title: 'GET /posts/hello: a cache hit',
    caption:
      'next start serves the HTML the build wrote. The header says x-nextjs-cache: HIT and the server log stays empty: Post does not run.',
    line: 21,
    gsp: 'done',
    render: null,
    plates: [hello('hit'), world()],
    req: { path: '/posts/hello', result: 'HIT' },
    arrow: 'hit',
    dynamicParams: true,
    out: [...BUILD, ...REQ1],
  },
  {
    title: 'GET /posts/third: not in the list',
    caption:
      'dynamicParams defaults to true, so an unknown slug is not a 404. Post renders on this request (render third) and the response says MISS.',
    line: 13,
    gsp: 'done',
    render: { label: 'Post(third)', at: 'request' },
    plates: [hello(), world(), third('rendering')],
    req: { path: '/posts/third', result: 'MISS' },
    arrow: 'miss',
    dynamicParams: true,
    out: [...BUILD, ...REQ1, ...REQ2],
  },
  {
    title: 'third joins the shelf',
    caption:
      'The result is saved like a build page, as files under .next/server/route-cache. From now on /posts/third is no different from /posts/hello.',
    gsp: 'done',
    render: null,
    plates: [hello(), world(), third()],
    dynamicParams: true,
    out: [...BUILD, ...REQ1, ...REQ2],
  },
  {
    title: 'Second request: HIT',
    caption: 'The same URL again: x-nextjs-cache: HIT and no render line. Only the first visitor paid for the render.',
    line: 21,
    gsp: 'done',
    render: null,
    plates: [hello(), world(), third('hit')],
    req: { path: '/posts/third', result: 'HIT' },
    arrow: 'hit',
    dynamicParams: true,
    out: [...BUILD, ...REQ1, ...REQ2, ...REQ3],
  },
  {
    title: 'It survives a restart',
    caption:
      'Stop next start and run it again: /posts/third still answers HIT without rendering, because the entry is on disk. A new next build starts the shelf over.',
    line: 21,
    gsp: 'done',
    render: null,
    plates: [hello(), world(), third('hit')],
    req: { path: '/posts/third', result: 'HIT' },
    arrow: 'hit',
    dynamicParams: true,
    restarted: true,
    out: [...BUILD, ...REQ1, ...REQ2, ...REQ3, READY, ...REQ3],
  },
  {
    title: 'dynamicParams = false',
    caption:
      'Add the export and build again. The build log and route table come out exactly the same: the flag changes nothing at build, only what an unlisted slug gets later.',
    line: 18,
    gsp: 'done',
    render: null,
    plates: [hello(), world()],
    dynamicParams: false,
    out: BUILD,
  },
  {
    title: 'GET /posts/third: 404',
    caption:
      'Now the list is the whole set. Post never runs for third, so no render line: Next answers 404 with the not-found page and a no-store Cache-Control.',
    line: 18,
    gsp: 'done',
    render: null,
    plates: [hello(), world()],
    req: { path: '/posts/third', result: '404' },
    dynamicParams: false,
    out: [
      ...BUILD,
      'http · GET /posts/third → 404 Not Found',
      'http · Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate',
    ],
  },
]
