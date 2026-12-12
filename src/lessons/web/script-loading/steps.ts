import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-web.mjs script-loading.js`: a Node server plus the page it serves, opened in headless
 * Edge. Output copied verbatim; four runs gave identical output. The server answers a.js after a fixed 200 ms and the
 * others at once, so the order does not depend on network timing.
 */
export const code = `const http = require('node:http')
const delay = { a: 200, b: 0, c: 0, m: 0 }
const log = (name) => \`console.log('\${name} ran,',
  document.readyState)\`
const page = \`<script>\${log('inline 1')}</script>
<script src="/a.js"></script>
<script async src="/b.js"></script>
<script defer src="/c.js"></script>
<script type="module" src="/m.js"></script>
<script>
  \${log('inline 2')}
  addEventListener('DOMContentLoaded',
    () => console.log('DOMContentLoaded'))
  addEventListener('load', () => {
    console.log('load')
    done()
  })
</script>
<p>end of HTML</p>\`
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end(page)
  const name = req.url.slice(1, 2)
  res.setHeader('content-type', 'text/javascript')
  setTimeout(() => res.end(log(name)), delay[name])
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`

export type TagId = 'inline1' | 'a' | 'b' | 'c' | 'm' | 'inline2' | 'p'
/**
 * idle: not reached by the parser yet; blocked: the parser is stuck on it; fetching: downloading while the parser
 * moves on; queued: downloaded, waiting for its turn; ran: executed (or, for <p>, parsed).
 */
export type TagState = 'idle' | 'blocked' | 'fetching' | 'queued' | 'ran'

export interface Step extends BaseStep {
  tags: Record<TagId, TagState>
  /** The tag the parser is at, or 'end' once the whole document is parsed. */
  parser: TagId | 'end'
  readyState: 'loading' | 'interactive' | 'complete'
  /** The event that just fired, if any. */
  event?: 'DOMContentLoaded' | 'load'
  /** The tag this step is about. */
  focus?: TagId
}

const L = [
  'browser · inline 1 ran, loading',
  'browser · a ran, loading',
  'browser · inline 2 ran, loading',
  'browser · b ran, loading',
  'browser · c ran, interactive',
  'browser · m ran, interactive',
  'browser · DOMContentLoaded',
  'browser · load',
]
const upto = (n: number) => L.slice(0, n)
const T = (o: Partial<Record<TagId, TagState>>): Record<TagId, TagState> => ({
  inline1: 'idle',
  a: 'idle',
  b: 'idle',
  c: 'idle',
  m: 'idle',
  inline2: 'idle',
  p: 'idle',
  ...o,
})
const AFTER_B = { inline1: 'ran', a: 'ran', b: 'ran', inline2: 'ran', p: 'ran' } as const

export const steps: Step[] = [
  {
    title: 'An inline script runs on the spot',
    caption:
      'The parser reads the HTML top to bottom. An inline <script> has its code right there, so the parser stops, runs it, and carries on. document.readyState is "loading".',
    line: 5,
    tags: T({ inline1: 'ran' }),
    parser: 'inline1',
    readyState: 'loading',
    focus: 'inline1',
    out: upto(1),
  },
  {
    title: 'A plain script blocks the parser',
    caption:
      '<script src="/a.js"> has no async or defer. The parser must download it and run it before reading another tag, and the server takes 200 ms. Nothing below it exists yet.',
    line: 6,
    tags: T({ inline1: 'ran', a: 'blocked' }),
    parser: 'a',
    readyState: 'loading',
    focus: 'a',
    out: upto(1),
  },
  {
    title: 'a.js arrives and runs',
    caption: 'Only now does a.js run, still in the "loading" state. A slow script at the top of <body> is the classic blank page.',
    line: 24,
    tags: T({ inline1: 'ran', a: 'ran' }),
    parser: 'a',
    readyState: 'loading',
    focus: 'a',
    out: upto(2),
  },
  {
    title: 'async, defer and module do not wait',
    caption:
      'The parser reaches the next three tags and starts all three downloads, but does not stop for any of them. It goes straight on to the next tag.',
    line: 7,
    tags: T({ inline1: 'ran', a: 'ran', b: 'fetching', c: 'fetching', m: 'fetching' }),
    parser: 'm',
    readyState: 'loading',
    focus: 'b',
    out: upto(2),
  },
  {
    title: 'inline 2 runs before b',
    caption:
      'b.js comes back at once, but an async script runs in a task of its own, after the parser’s current stretch of work. The parser gets to inline 2 first.',
    line: 11,
    tags: T({ inline1: 'ran', a: 'ran', b: 'queued', c: 'queued', m: 'queued', inline2: 'ran' }),
    parser: 'inline2',
    readyState: 'loading',
    focus: 'inline2',
    out: upto(3),
  },
  {
    title: 'async runs as soon as it can',
    caption:
      'b runs while the page is still loading, in the middle of parsing. async scripts run in whatever order they finish downloading, so use them only for code that depends on nothing.',
    line: 7,
    tags: T({ inline1: 'ran', a: 'ran', b: 'ran', c: 'queued', m: 'queued', inline2: 'ran' }),
    parser: 'inline2',
    readyState: 'loading',
    focus: 'b',
    out: upto(4),
  },
  {
    title: 'Parsing ends: interactive',
    caption:
      'The parser reaches the end of the HTML. readyState becomes "interactive": the whole DOM exists. c and m have been downloaded and are still waiting.',
    line: 19,
    tags: T({ ...AFTER_B, c: 'queued', m: 'queued' }),
    parser: 'end',
    readyState: 'interactive',
    focus: 'p',
    out: upto(4),
  },
  {
    title: 'defer runs after parsing',
    caption: 'Deferred scripts run now, in document order, with the full DOM available. c sees "interactive".',
    line: 8,
    tags: T({ ...AFTER_B, c: 'ran', m: 'queued' }),
    parser: 'end',
    readyState: 'interactive',
    focus: 'c',
    out: upto(5),
  },
  {
    title: 'Modules are deferred by default',
    caption:
      'type="module" behaves like defer without saying so: it waits for parsing and keeps its place in order after c. Add async to a module to make it run as soon as it loads.',
    line: 9,
    tags: T({ ...AFTER_B, c: 'ran', m: 'ran' }),
    parser: 'end',
    readyState: 'interactive',
    focus: 'm',
    out: upto(6),
  },
  {
    title: 'DOMContentLoaded',
    caption: 'Once the deferred scripts have run, DOMContentLoaded fires. It waits for defer and module scripts, but not for async ones.',
    line: 13,
    tags: T({ ...AFTER_B, c: 'ran', m: 'ran' }),
    parser: 'end',
    readyState: 'interactive',
    event: 'DOMContentLoaded',
    out: upto(7),
  },
  {
    title: 'load',
    caption: 'load waits for everything, images and async scripts included. readyState is now "complete".',
    line: 15,
    tags: T({ ...AFTER_B, c: 'ran', m: 'ran' }),
    parser: 'end',
    readyState: 'complete',
    event: 'load',
    out: upto(8),
  },
  {
    title: 'Which one to use',
    caption:
      'defer for app code that needs the DOM and an order; async for independent scripts like analytics; plain scripts only when later HTML truly depends on them.',
    tags: T({ ...AFTER_B, c: 'ran', m: 'ran' }),
    parser: 'end',
    readyState: 'complete',
    out: upto(8),
  },
]
