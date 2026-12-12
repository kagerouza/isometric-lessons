import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Verified with Next.js 16.5.1 (Turbopack): built with
 * `NEXT_PUBLIC_API_URL=https://build.example SECRET=build-secret next build`, then served with
 * `NEXT_PUBLIC_API_URL=https://start.example SECRET=start-secret next start` and requested with curl.
 * The listing leaves out `import { ApiUrl } from …` in the two pages. The last step rebuilt the same app
 * with `output: 'standalone'` and ran its server.js. Placeholders: `<hash>` for chunk names, `<n>` for
 * timings, `<app>` for the app folder relative to the tracing root.
 */
export const code = `// app/ApiUrl.tsx
'use client'
export function ApiUrl() {
  return <p>api: {process.env.NEXT_PUBLIC_API_URL}</p>
}

// app/page.tsx
export default function Home() {
  const key = process.env.SECRET
  console.log('render / key length', key?.length)
  return <ApiUrl />
}

// app/dash/page.tsx
import { connection } from 'next/server'
export default async function Dash() {
  await connection()
  console.log('dash', process.env.SECRET)
  console.log('dash', process.env.NEXT_PUBLIC_API_URL)
  return <ApiUrl />
}

// app/posts/[slug]/page.tsx
export function generateStaticParams() {
  return [{ slug: 'a' }, { slug: 'b' }]
}
export default async function Post(
  { params }: PageProps<'/posts/[slug]'>,
) {
  return <h1>{(await params).slug}</h1>
}

// build: NEXT_PUBLIC_API_URL=https://build.example
//        SECRET=build-secret
// start: NEXT_PUBLIC_API_URL=https://start.example
//        SECRET=start-secret`

export type RouteId = 'home' | 'notFound' | 'dash' | 'a' | 'b'

export interface Step extends BaseStep {
  /** Which values the environment holds right now. */
  env: 'build' | 'start'
  /** Route-table rows printed so far, and the ones the caption is about. */
  routes: boolean
  focus?: RouteId[]
  /** Prerendered index.html in .next/server. */
  html: 'none' | 'stored' | 'hit'
  /** The client chunk, and whether we have looked inside it. */
  chunk: 'none' | 'built' | 'inlined'
  /** grep found no SECRET in .next. */
  noSecret?: boolean
  dash: 'idle' | 'run'
  standalone?: boolean
  req?: { label: string; res: string; ok: boolean }
  arrow?: 'public-chunk' | 'req-html' | 'req-dash' | 'secret-dash' | 'secret-html'
}

const nb = (s: string) => s.replace(/ {2,}/g, (m) => ' '.repeat(m.length))

const RENDER = 'build · render / key length 12'
const TABLE = [
  'build · Route (app)',
  'build · ┌ ○ /',
  'build · ├ ○ /_not-found',
  'build · ├ ƒ /dash',
  nb('build · └   /posts/[slug]'),
  nb('build ·   ├ ● /posts/a'),
  nb('build ·   └ ● /posts/b'),
  nb('build · ○  (Static)   prerendered as static content'),
  nb('build · ●  (SSG)      prerendered as static HTML (uses generateStaticParams)'),
  nb('build · ƒ  (Dynamic)  server-rendered on demand'),
]
const BUILD = [RENDER, ...TABLE]
const GREP_PUBLIC = [
  'build · $ grep -rl "build.example" .next/static',
  'build · .next/static/chunks/<hash>.js',
  'build · …jsxs)("p",{children:["api: ","https://build.example"]})…',
]
const GREP_SECRET = ['build · $ grep -rl "build-secret" .next', 'build · (no match)']
const START = ['server · ✓ Ready in <n>ms']
const HOME = ['http · GET / → 200 OK · x-nextjs-cache: HIT', 'http · <p>api: <!-- -->https://build.example</p>']
const DASH = [
  'server · dash start-secret',
  'server · dash https://build.example',
  'http · GET /dash → 200 OK',
  'http · <p>api: <!-- -->https://build.example</p>',
]
const STANDALONE = [
  "build · output: 'standalone' → .next/standalone/<app>/server.js",
  'http · GET /_next/static/chunks/<hash>.js → 404',
]

const base = { env: 'build', routes: false, html: 'none', chunk: 'none', dash: 'idle' } as const

export const steps: Step[] = [
  {
    ...base,
    title: 'Two values in the build environment',
    caption:
      'Both variables are set when next build runs. One name starts with NEXT_PUBLIC_, the other doesn’t. That prefix decides where the value can end up.',
    line: 33,
    out: [],
  },
  {
    ...base,
    title: 'Static pages render inside the build',
    caption:
      'Home uses nothing per-request, so the build renders it and logs the key’s length: SECRET is read now, at build time, not when someone visits.',
    line: 10,
    html: 'stored',
    arrow: 'secret-html',
    out: [RENDER],
  },
  {
    ...base,
    title: 'Reading the table: ○',
    caption:
      '○ (Static) means the HTML exists in .next after the build. / and the built-in /_not-found are both files the server can send as they are.',
    routes: true,
    focus: ['home', 'notFound'],
    html: 'stored',
    out: BUILD,
  },
  {
    ...base,
    title: 'ƒ: rendered on demand',
    caption: 'await connection() tells Next this page needs a real request, so /dash is ƒ (Dynamic): no HTML at build, a render per visit.',
    line: 17,
    routes: true,
    focus: ['dash'],
    html: 'stored',
    out: BUILD,
  },
  {
    ...base,
    title: '● and the legend',
    caption:
      '● (SSG) marks paths from generateStaticParams. The legend lists only the symbols this build used. Next 16.5 prints no Size or First Load JS columns.',
    line: 24,
    routes: true,
    focus: ['a', 'b'],
    html: 'stored',
    out: BUILD,
  },
  {
    ...base,
    title: 'NEXT_PUBLIC_ is pasted into the chunk',
    caption:
      'ApiUrl is a client component, so it ships as a chunk in .next/static. The bundler replaced process.env.NEXT_PUBLIC_API_URL with the string itself: the chunk holds "https://build.example".',
    line: 4,
    routes: true,
    html: 'stored',
    chunk: 'inlined',
    arrow: 'public-chunk',
    out: [...BUILD, ...GREP_PUBLIC],
  },
  {
    ...base,
    title: 'SECRET is nowhere in .next',
    caption:
      'Server component code never ships as a chunk, and Home only logged the key’s length. grep finds the secret in no file under .next, not even in the server output.',
    line: 9,
    routes: true,
    html: 'stored',
    chunk: 'inlined',
    noSecret: true,
    out: [...BUILD, ...GREP_PUBLIC, ...GREP_SECRET],
  },
  {
    ...base,
    title: 'next start with new values',
    caption: 'Same .next folder, new environment: NEXT_PUBLIC_API_URL=https://start.example and SECRET=start-secret.',
    line: 35,
    env: 'start',
    routes: true,
    html: 'stored',
    chunk: 'inlined',
    out: [...BUILD, ...GREP_PUBLIC, ...GREP_SECRET, ...START],
  },
  {
    ...base,
    title: 'GET /: the build’s value',
    caption:
      '/ is the HTML from the build, served with x-nextjs-cache: HIT. It still says build.example, and the chunk the browser loads to hydrate it says the same.',
    env: 'start',
    routes: true,
    html: 'hit',
    chunk: 'inlined',
    req: { label: 'GET /', res: 'build.example', ok: true },
    arrow: 'req-html',
    out: [...BUILD, ...GREP_PUBLIC, ...GREP_SECRET, ...START, ...HOME],
  },
  {
    ...base,
    title: 'GET /dash: SECRET is read now',
    caption:
      '/dash renders per request, so process.env.SECRET is read from the running server: start-secret. Server env is a runtime value only in code that runs at request time.',
    line: 18,
    env: 'start',
    routes: true,
    html: 'stored',
    chunk: 'inlined',
    dash: 'run',
    req: { label: 'GET /dash', res: 'build.example', ok: true },
    arrow: 'secret-dash',
    out: [...BUILD, ...GREP_PUBLIC, ...GREP_SECRET, ...START, ...HOME, ...DASH],
  },
  {
    ...base,
    title: 'NEXT_PUBLIC_ is fixed in server code too',
    caption:
      'The same request logged https://build.example. NEXT_PUBLIC_ values are replaced at build in every bundle, server code included: changing them needs a new build.',
    line: 19,
    env: 'start',
    routes: true,
    html: 'stored',
    chunk: 'inlined',
    dash: 'run',
    req: { label: 'GET /dash', res: 'build.example', ok: true },
    arrow: 'req-dash',
    out: [...BUILD, ...GREP_PUBLIC, ...GREP_SECRET, ...START, ...HOME, ...DASH],
  },
  {
    ...base,
    title: "output: 'standalone'",
    caption:
      'With this next.config option the build also writes a server.js plus only the node_modules it traced. It does not copy .next/static or public: run it bare and every chunk is a 404.',
    env: 'start',
    routes: true,
    html: 'stored',
    chunk: 'inlined',
    standalone: true,
    req: { label: 'GET /_next/static/…', res: '404', ok: false },
    out: [...BUILD, ...GREP_PUBLIC, ...GREP_SECRET, ...START, ...HOME, ...DASH, ...STANDALONE],
  },
]
