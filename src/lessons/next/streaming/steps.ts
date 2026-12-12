import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with `next build`, served with `next start` (Next.js 16.5.1), next to a root layout that renders
 * <html><body><nav>My app</nav>{children}</body></html>. The response was read chunk by chunk with a small
 * Node script (fetch + body.getReader(), logging the time each chunk arrived). HTML lines are copied
 * verbatim but abridged: script tags, the inline $RC helper and most of the RSC payload are left out.
 * Arrival times are rounded (~0 s was 50–60 ms warm, ~1 s and ~2 s within ~50 ms).
 */
export const code = `// app/feed/page.tsx
import { Suspense } from 'react'
import { connection } from 'next/server'

async function slow(ms: number) {
  await connection()
  await new Promise((r) => setTimeout(r, ms))
}

async function Weather() {
  await slow(1000)
  return <p>Sunny, 21°</p>
}

async function News() {
  await slow(2000)
  return <p>3 new stories</p>
}

export default function Feed() {
  return (
    <main>
      <h1>Feed</h1>
      <Suspense fallback={<p>Loading weather…</p>}>
        <Weather />
      </Suspense>
      <Suspense fallback={<p>Loading news…</p>}>
        <News />
      </Suspense>
    </main>
  )
}
// root layout: <nav>My app</nav>{children}`

/** idle · render: running now · wait: suspended on its await · done: finished and sent */
export type CompState = 'idle' | 'render' | 'wait' | 'done'
export type ChunkId = 'shell' | 'rsc' | 'w-row' | 'w-html' | 'n-row' | 'n-html' | 'end'
/** none · fallback: shows the fallback · hidden: content arrived in a hidden div · shown: swapped in */
export type SlotState = 'none' | 'fallback' | 'hidden' | 'shown'

export interface Step extends BaseStep {
  server: { feed: CompState; weather: CompState; news: CompState }
  /** Chunks received so far, in order. The last one is the newest. */
  chunks: ChunkId[]
  /** Chunks that arrived in this step. */
  fresh: ChunkId[]
  shell: boolean
  slots: [SlotState, SlotState]
  /** The stream is closed. */
  closed?: boolean
}

const HEAD = 'http · GET /feed → 200 · Transfer-Encoding: chunked'
const SHELL = [
  'http · ~0 s  <nav>My app</nav><main><h1>Feed</h1>',
  'http · ~0 s  <!--$?--><template id="B:0"></template>',
  'http · ~0 s  <p>Loading weather…</p><!--/$-->',
  'http · ~0 s  <!--$?--><template id="B:1"></template>',
  'http · ~0 s  <p>Loading news…</p><!--/$--></main>',
]
const RSC = 'http · ~0 s  RSC: …"fallback":[…"Loading weather…"}],"children":"$L9"…"children":"$La"…'
const B0 = 'browser · Feed | Loading weather… | Loading news…'
const W_ROW = 'http · ~1 s  9:["$","p",null,{"children":"Sunny, 21°"}]'
const W_HTML = ['http · ~1 s  <div hidden id="S:0"><p>Sunny, 21°</p></div>', 'http · ~1 s  <script>…$RC("B:0","S:0")</script>']
const B1 = 'browser · Feed | Sunny, 21° | Loading news…'
const N_ROW = 'http · ~2 s  a:["$","p",null,{"children":"3 new stories"}]'
const N_HTML = ['http · ~2 s  <div hidden id="S:1"><p>3 new stories</p></div>', 'http · ~2 s  <script>$RC("B:1","S:1")</script>']
const END = 'http · ~2 s  </body></html>'
const B2 = 'browser · Feed | Sunny, 21° | 3 new stories'

const T0 = [HEAD, ...SHELL]
const T0R = [...T0, RSC, B0]
const T1 = [...T0R, W_ROW, ...W_HTML]
const T2 = [...T1, B1, N_ROW, ...N_HTML, END, B2]

export const steps: Step[] = [
  {
    title: 'GET /feed starts a render',
    caption:
      'Feed is dynamic (its children call connection()), so it renders per request. Feed itself is not async: it returns at once, with two Suspense boundaries holding async children.',
    line: 20,
    server: { feed: 'render', weather: 'idle', news: 'idle' },
    chunks: [],
    fresh: [],
    shell: false,
    slots: ['none', 'none'],
    out: [],
  },
  {
    title: 'Both children suspend',
    caption:
      'Weather and News start together and both hit an await. Each one’s nearest Suspense boundary takes over and renders its fallback instead.',
    line: 24,
    server: { feed: 'done', weather: 'wait', news: 'wait' },
    chunks: [],
    fresh: [],
    shell: false,
    slots: ['none', 'none'],
    out: [],
  },
  {
    title: 'The shell flushes at once',
    caption:
      'Next does not wait for the slow parts. The layout, the heading and both fallbacks go out in the first chunk. Each fallback sits in a marked hole: <template id="B:0">.',
    line: 22,
    server: { feed: 'done', weather: 'wait', news: 'wait' },
    chunks: ['shell'],
    fresh: ['shell'],
    shell: true,
    slots: ['fallback', 'fallback'],
    out: T0,
  },
  {
    title: 'The RSC payload comes with it',
    caption:
      'Right behind the HTML, a script carries the RSC payload for hydration. Where Weather and News belong it says "$L9" and "$La": rows that will arrive later.',
    server: { feed: 'done', weather: 'wait', news: 'wait' },
    chunks: ['shell', 'rsc'],
    fresh: ['rsc'],
    shell: true,
    slots: ['fallback', 'fallback'],
    out: T0R,
  },
  {
    title: 'The response stays open',
    caption:
      'The browser paints the shell and fallbacks now. The HTTP response is still open (chunked, no Content-Length) and no </html> has been sent.',
    server: { feed: 'done', weather: 'wait', news: 'wait' },
    chunks: ['shell', 'rsc'],
    fresh: [],
    shell: true,
    slots: ['fallback', 'fallback'],
    out: T0R,
  },
  {
    title: '~1 s: Weather resolves',
    caption: 'Weather’s await finishes and it renders. First its RSC row 9 is written to the same open response.',
    line: 12,
    server: { feed: 'done', weather: 'render', news: 'wait' },
    chunks: ['shell', 'rsc', 'w-row'],
    fresh: ['w-row'],
    shell: true,
    slots: ['fallback', 'fallback'],
    out: [...T0R, W_ROW],
  },
  {
    title: 'Its HTML arrives hidden',
    caption:
      'Then the HTML: <div hidden id="S:0"> at the end of the body, out of place, plus a script calling $RC("B:0","S:0").',
    line: 25,
    server: { feed: 'done', weather: 'done', news: 'wait' },
    chunks: ['shell', 'rsc', 'w-row', 'w-html'],
    fresh: ['w-html'],
    shell: true,
    slots: ['hidden', 'fallback'],
    out: T1,
  },
  {
    title: '$RC swaps it in',
    caption:
      '$RC finds the hole B:0, removes the fallback and moves the content of S:0 into its place. No React on the client is needed for this; it is plain DOM work.',
    server: { feed: 'done', weather: 'done', news: 'wait' },
    chunks: ['shell', 'rsc', 'w-row', 'w-html'],
    fresh: [],
    shell: true,
    slots: ['shown', 'fallback'],
    out: [...T1, B1],
  },
  {
    title: '~2 s: News, the same way',
    caption: 'News resolves a second later: row a, then <div hidden id="S:1">, then $RC("B:1","S:1"). Each boundary streams on its own.',
    line: 28,
    server: { feed: 'done', weather: 'done', news: 'done' },
    chunks: ['shell', 'rsc', 'w-row', 'w-html', 'n-row', 'n-html'],
    fresh: ['n-row', 'n-html'],
    shell: true,
    slots: ['shown', 'hidden'],
    out: [...T1, B1, N_ROW, ...N_HTML],
  },
  {
    title: 'The stream closes',
    caption: 'Nothing is pending, so Next writes </body></html> and ends the response, about 2 s after it started.',
    server: { feed: 'done', weather: 'done', news: 'done' },
    chunks: ['shell', 'rsc', 'w-row', 'w-html', 'n-row', 'n-html', 'end'],
    fresh: ['end'],
    shell: true,
    slots: ['shown', 'shown'],
    closed: true,
    out: T2,
  },
  {
    title: 'loading.tsx is the same thing',
    caption:
      'A loading.tsx next to page.tsx wraps the whole page in one Suspense. It only shows if page itself awaits; here Feed returns at once, so these two inner boundaries do the work.',
    server: { feed: 'done', weather: 'done', news: 'done' },
    chunks: ['shell', 'rsc', 'w-row', 'w-html', 'n-row', 'n-html', 'end'],
    fresh: [],
    shell: true,
    slots: ['shown', 'shown'],
    closed: true,
    out: T2,
  },
]
