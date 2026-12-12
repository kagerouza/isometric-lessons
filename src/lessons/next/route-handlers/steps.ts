import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Verified with Next.js 16.5.1 (Turbopack), default next.config: the four files were built with
 * `next build`, served with `next start` and requested with `curl -i` (POST with
 * `-H 'content-type: application/json' -d '{"n":1}'`). Output copied verbatim; Date, Vary,
 * Transfer-Encoding and Connection headers are left out, and `<t1>`, `<t2>`, `<build time>`
 * replace the Date.now() numbers.
 */
export const code = `// app/api/time/route.ts
export function GET() {
  console.log('GET /api/time')
  return Response.json({ at: Date.now() })
}

// app/api/stamp/route.ts
export const dynamic = 'force-static'

export function GET() {
  console.log('GET /api/stamp')
  return Response.json({ at: Date.now() })
}

// app/api/hello/route.ts
export function GET(req: Request) {
  const q = new URL(req.url).searchParams
  return Response.json({ hi: q.get('name') })
}

// app/api/echo/route.ts
export async function POST(req: Request) {
  const body = await req.json()
  console.log('POST /api/echo', body)
  return Response.json({ got: body }, { status: 201 })
}`

export type HandlerId = 'time' | 'stamp' | 'hello' | 'echo'
/** idle: not built yet · static: ○, body saved at build · dynamic: ƒ · run: the function is running now */
export type HandlerState = 'idle' | 'static' | 'dynamic' | 'run'

export interface Step extends BaseStep {
  handlers: Record<HandlerId, HandlerState>
  /** The stamp body saved by the build: absent, on the shelf, or being served. */
  body: 'none' | 'stored' | 'hit'
  req?: { label: string; res: string; ok: boolean }
  arrow?: { from: HandlerId | 'body' | 'req'; to: HandlerId | 'body' | 'res' }
  /** Which handlers the caption is about (their blocks pulse). */
  focus?: HandlerId[]
}

const nb = (s: string) => s.replace(/ {2,}/g, (m) => ' '.repeat(m.length))

const BUILD = [
  'build · GET /api/stamp',
  'build · Route (app)',
  'build · ┌ ○ /_not-found',
  'build · ├ ƒ /api/echo',
  'build · ├ ƒ /api/hello',
  'build · ├ ○ /api/stamp',
  'build · └ ƒ /api/time',
  nb('build · ○  (Static)   prerendered as static content'),
  nb('build · ƒ  (Dynamic)  server-rendered on demand'),
]
const TIME1 = ['server · GET /api/time', 'http · 200 OK · content-type: application/json', 'http · {"at":<t1>}']
const TIME2 = ['server · GET /api/time', 'http · 200 OK', 'http · {"at":<t2>}']
const STAMP = [
  'http · 200 OK · x-nextjs-cache: HIT',
  'http · cache-control: s-maxage=31536000',
  'http · {"at":<build time>}',
]
const HELLO = ['http · 200 OK', 'http · {"hi":"Ada"}']
const ECHO = ['server · POST /api/echo { n: 1 }', 'http · 201 Created', 'http · {"got":{"n":1}}']
const E405 = ['http · 405 Method Not Allowed']
const OPT = ['http · 204 No Content', 'http · allow: OPTIONS, POST']

const IDLE: Step['handlers'] = { time: 'idle', stamp: 'idle', hello: 'idle', echo: 'idle' }
const BUILT: Step['handlers'] = { time: 'dynamic', stamp: 'static', hello: 'dynamic', echo: 'dynamic' }
const with_ = (id: HandlerId, s: HandlerState): Step['handlers'] => ({ ...BUILT, [id]: s })

export const steps: Step[] = [
  {
    title: 'Folders are URLs, exports are methods',
    caption:
      'A route.ts file answers the URL of its folder. Each exported function name is an HTTP method: three files export GET, echo exports only POST. No React, no HTML: you return a Response.',
    line: 2,
    handlers: IDLE,
    body: 'none',
    out: [],
  },
  {
    title: 'next build: time is ƒ',
    caption:
      'time reads nothing from the request, yet the table marks it ƒ, rendered on demand. Since Next 15 a GET handler is not prerendered unless you opt in.',
    line: 2,
    handlers: BUILT,
    body: 'stored',
    focus: ['time'],
    out: BUILD,
  },
  {
    title: 'force-static: GET runs at build',
    caption:
      "dynamic = 'force-static' is the opt-in. The build calls stamp's GET once (that is the GET /api/stamp log line), saves the body, and marks the route ○.",
    line: 8,
    handlers: with_('stamp', 'static'),
    body: 'stored',
    arrow: { from: 'stamp', to: 'body' },
    focus: ['stamp'],
    out: BUILD,
  },
  {
    title: 'hello and echo: ƒ as well',
    caption:
      'hello needs the query string of each request. echo exports only POST, and a POST is never prerendered: it has to run for every request body.',
    line: 22,
    handlers: BUILT,
    body: 'stored',
    focus: ['hello', 'echo'],
    out: BUILD,
  },
  {
    title: 'GET /api/time runs',
    caption:
      'The server calls GET for this request and logs it. Response.json sets content-type: application/json; the status defaults to 200.',
    line: 4,
    handlers: with_('time', 'run'),
    body: 'stored',
    req: { label: 'GET /api/time', res: '200 OK', ok: true },
    arrow: { from: 'req', to: 'time' },
    out: [...BUILD, ...TIME1],
  },
  {
    title: 'Again: a new value',
    caption: 'A second request runs GET again and logs again. Nothing caches a ƒ handler’s response for you.',
    line: 4,
    handlers: with_('time', 'run'),
    body: 'stored',
    req: { label: 'GET /api/time', res: '200 OK', ok: true },
    arrow: { from: 'req', to: 'time' },
    out: [...BUILD, ...TIME1, ...TIME2],
  },
  {
    title: 'GET /api/stamp: the build’s body',
    caption:
      'No log line: stamp’s GET doesn’t run. The server returns the body saved at build with x-nextjs-cache: HIT, so at is the build’s timestamp, older than both time responses.',
    line: 12,
    handlers: BUILT,
    body: 'hit',
    req: { label: 'GET /api/stamp', res: '200 · HIT', ok: true },
    arrow: { from: 'body', to: 'res' },
    out: [...BUILD, ...TIME1, ...TIME2, ...STAMP],
  },
  {
    title: 'Reading the query string',
    caption: 'GET /api/hello?name=Ada. The handler gets a standard Request; new URL(req.url) gives it the query string.',
    line: 17,
    handlers: with_('hello', 'run'),
    body: 'stored',
    req: { label: 'GET /api/hello?name=Ada', res: '200 OK', ok: true },
    arrow: { from: 'req', to: 'hello' },
    out: [...BUILD, ...TIME1, ...TIME2, ...STAMP, ...HELLO],
  },
  {
    title: 'POST with a JSON body',
    caption:
      'curl -X POST with {"n":1}. await req.json() parses the body, the server log shows it, and the second argument to Response.json sets status 201.',
    line: 25,
    handlers: with_('echo', 'run'),
    body: 'stored',
    req: { label: 'POST /api/echo', res: '201 Created', ok: true },
    arrow: { from: 'req', to: 'echo' },
    out: [...BUILD, ...TIME1, ...TIME2, ...STAMP, ...HELLO, ...ECHO],
  },
  {
    title: 'GET /api/echo: 405',
    caption: 'echo has no GET export. Next answers 405 Method Not Allowed itself; none of your code runs.',
    line: 22,
    handlers: BUILT,
    body: 'stored',
    req: { label: 'GET /api/echo', res: '405', ok: false },
    out: [...BUILD, ...TIME1, ...TIME2, ...STAMP, ...HELLO, ...ECHO, ...E405],
  },
  {
    title: 'OPTIONS comes for free',
    caption:
      'Without an OPTIONS export, Next answers 204 and lists the methods the file does export in the allow header.',
    line: 22,
    handlers: BUILT,
    body: 'stored',
    req: { label: 'OPTIONS /api/echo', res: '204 No Content', ok: true },
    out: [...BUILD, ...TIME1, ...TIME2, ...STAMP, ...HELLO, ...ECHO, ...E405, ...OPT],
  },
  {
    title: 'Two kinds of handler',
    caption:
      '○ means GET ran once at build and its body is a file. ƒ means the function runs on every request. In Next 16 a handler is ƒ unless you opt in.',
    handlers: BUILT,
    body: 'stored',
    focus: ['time', 'stamp', 'hello', 'echo'],
    out: [...BUILD, ...TIME1, ...TIME2, ...STAMP, ...HELLO, ...ECHO, ...E405, ...OPT],
  },
]
