import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-web.mjs network-waterfall.js` (or `node scripts/check-web-lesson.mjs
 * src/lessons/debug/network-waterfall`): the server listens on port 0, prints `open http://…`, and the checker opens
 * that page in headless Edge over HTTP/1.1. Three runs gave identical output. The page rounds each phase to the
 * nearest 100 ms; real values carry a few ms of overhead. The checker consumes the `open …` line; the server prints
 * nothing else. done() is defined by the checker and ends the run.
 */
export const code = `const http = require('node:http')
const wait = (ms) =>
  new Promise((ok) => setTimeout(ok, ms))

const page = \`<script>
const r = (n) => '~' + Math.round(n / 100) * 100
function show(url) {
  const [e] = performance.getEntriesByName(
    location.origin + url)
  const queued = e.requestStart - e.startTime
  const waiting = e.responseStart - e.requestStart
  const download = e.responseEnd - e.responseStart
  console.log(url + ': queued ' + r(queued) +
    ', wait ' + r(waiting) +
    ', download ' + r(download))
}
const get = (url) =>
  fetch(url).then((res) => res.text())

;(async () => {
  await get('/slow')
  await get('/big')
  const ids = [1, 2, 3, 4, 5, 6, 7, 8]
  const urls = ids.map((i) => '/item' + i)
  await Promise.all(urls.map(get))
  ;['/slow', '/big', urls[0], urls[6]].forEach(show)
  done()
})()
</script>\`

http.createServer(async (req, res) => {
  if (req.url === '/') return res.end(page)
  if (req.url === '/slow') await wait(300)
  if (req.url.startsWith('/item')) await wait(200)
  if (req.url === '/big') {
    for (let i = 0; i < 3; i++) {
      res.write('x'.repeat(100000))
      await wait(100)
    }
  }
  res.end('ok')
}).listen(0, function () {
  const { port } = this.address()
  console.log(\`open http://localhost:\${port}/\`)
})`

export interface Segment {
  id: string
  /** Row in the waterfall: 0 /slow, 1 /big, 2–9 /item1–/item8. */
  row: number
  /** Start and end in ms since the page started fetching (drawn to scale). */
  from: number
  to: number
  /** queued: waiting for a free connection · wait: request sent, no byte back yet · download: bytes arriving. */
  kind: 'queued' | 'wait' | 'download'
}

export interface Step extends BaseStep {
  segments: Segment[]
  /** Segment ids this step is about. */
  focus: string[]
}

export const ROW_NAMES = ['/slow', '/big', ...Array.from({ length: 8 }, (_, i) => `/item${i + 1}`)]

const s = (id: string, row: number, from: number, to: number, kind: Segment['kind']): Segment => ({
  id,
  row,
  from,
  to,
  kind,
})

const SLOW = s('slow', 0, 0, 300, 'wait')
const BIG = s('big', 1, 300, 600, 'download')
const FIRST_SIX = [1, 2, 3, 4, 5, 6].map((i) => s(`i${i}`, i + 1, 600, 800, 'wait'))
const QUEUED = [7, 8].map((i) => s(`q${i}`, i + 1, 600, 800, 'queued'))
const LAST_TWO = [7, 8].map((i) => s(`i${i}`, i + 1, 800, 1000, 'wait'))
const ALL = [SLOW, BIG, ...FIRST_SIX, ...QUEUED, ...LAST_TWO]

const OUT = [
  'browser · /slow: queued ~0, wait ~300, download ~0',
  'browser · /big: queued ~0, wait ~0, download ~300',
  'browser · /item1: queued ~0, wait ~200, download ~0',
  'browser · /item7: queued ~200, wait ~200, download ~0',
]

export const steps: Step[] = [
  {
    title: 'One row per request',
    caption:
      'A waterfall chart gives each request a row and draws it along a shared time axis. Where a bar starts is when the request began; its colours show where the time went.',
    line: 20,
    segments: [],
    focus: [],
    out: [],
  },
  {
    title: '/slow: the server takes 300 ms',
    caption:
      'The request goes out at once, and the first byte comes back 300 ms later. That gap is the wait, also called time to first byte: the server was busy. The fix is on the server.',
    line: 33,
    segments: [SLOW],
    focus: ['slow'],
    out: [],
  },
  {
    title: '/big: the bytes take 300 ms',
    caption:
      'Here the first byte arrives at once, then 300 KB trickle in over 300 ms. That is download time: too many bytes for the link. The fix is fewer bytes.',
    line: 37,
    segments: [SLOW, BIG],
    focus: ['big'],
    out: [],
  },
  {
    title: 'Eight requests, six connections',
    caption:
      'Promise.all starts all eight items together. Over HTTP/1.1 the browser opens at most six connections to one origin, so /item7 and /item8 wait in the queue.',
    line: 25,
    segments: [SLOW, BIG, ...FIRST_SIX, ...QUEUED],
    focus: ['q7', 'q8'],
    out: [],
  },
  {
    title: 'The queue costs 200 ms',
    caption:
      'When the first six answer, two connections free up and /item7 and /item8 go out. They finish 200 ms after the others, and their whole extra time is queueing.',
    line: 25,
    segments: ALL,
    focus: ['i7', 'i8'],
    out: [],
  },
  {
    title: 'The numbers come from Resource Timing',
    caption:
      'Every request leaves a timing entry. queued is requestStart − startTime, wait is responseStart − requestStart, download is responseEnd − responseStart. DevTools draws the same entries.',
    line: 26,
    segments: ALL,
    focus: ['slow', 'big', 'i1', 'q7', 'i7'],
    out: OUT,
  },
  {
    title: 'The staircase is in the code',
    caption:
      '/big starts only when /slow ends, and the items only when /big ends: the page awaited each one in turn. A staircase across rows means requests waited for each other.',
    line: 21,
    segments: ALL,
    focus: ['slow', 'big'],
    out: OUT,
  },
  {
    title: 'Read the colour, then fix that part',
    caption:
      'A long wait points at the server, a long download at the size, a long queue at too many requests to one origin. A staircase points at your own awaits.',
    segments: ALL,
    focus: [],
    out: OUT,
  },
]
