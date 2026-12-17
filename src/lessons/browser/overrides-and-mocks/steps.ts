import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/overrides-and-mocks`). page.override() turns on
 * Fetch.enable and answers matching requests with Fetch.fulfillRequest (what Local Overrides and “Override content”
 * do), page.block() is Network.setBlockedURLs (Network request blocking), served() is the server's own log, which
 * shows what really reached it. Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<ul id="list"></ul>
<p id="msg"></p>
<script src="/format.js"></script>
<script src="/app.js"></script>

// @file: format.js
const label = (todo) => todo.name.trim()

// @file: app.js
const msg = document.querySelector('#msg')
const show = (text) => (msg.textContent = text)
async function load() {
  const res = await fetch('/api/todos')
  if (!res.ok) return show('Could not load')
  const todos = await res.json()
  if (!todos.length) return show('Nothing to do')
  for (const todo of todos) {
    const li = document.createElement('li')
    li.textContent = label(todo)
    document.querySelector('#list').append(li)
  }
}
load()

// @file: api/todos.json
[{ "title": "Tea" }, { "title": "Milk" }]

// @file: run.js
const page = await open('/')
async function seen() {
  const t = (await page.text('body')) || '(blank)'
  console.log('page:', t.replaceAll('\\n', ' | '))
}
await seen()
await page.override('/format.js',
  'const label = (todo) => todo.title.trim()')
served()
await page.reload()
await seen()
console.log(served().join(', '))
await page.override('/api/todos', '[]')
await page.reload()
await seen()
await page.override('/api/todos',
  { status: 500, body: 'oops' })
await page.reload()
await seen()
await page.block('/api/todos')
await page.reload()
console.log(page.requests().at(-1))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file at rest · ok: the fix, what the page shows · cost: broken,
 * failed, blocked · idle: on the server but never asked for.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** What the server has: the deployed files. */
  sent: Plate[]
  /** What DevTools answers with instead: overrides, mocks, blocks. */
  panel: Plate[]
  /** The page as the user sees it. */
  live: Plate[]
}

const OUT = [
  "browser · error · Uncaught (in promise) TypeError: Cannot read properties of undefined (reading 'trim')",
  'page: (blank)',
  'page: Tea | Milk',
  'GET / 304, GET /app.js 304, GET /api/todos 304',
  'page: Nothing to do',
  'page: Could not load',
  'browser · error · Uncaught (in promise) TypeError: Failed to fetch',
  'GET /api/todos · blocked: inspector · fetch · app.js:4',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const server = (fmt: S = 'held', api: S = 'held', fmtAlert = false) => [
  p('s-app', 'app.js'),
  p('s-fmt', 'format.js .name', fmt, fmtAlert),
  p('s-api', 'todos.json 2', api),
]
const shown = (label: string, s: S = 'ok', alert = false) => [p('l-page', label, s, alert)]

export const steps: Step[] = [
  {
    title: 'The live site is broken',
    caption: 'The API sends title, but format.js reads name, so .trim() throws and the list stays empty. The fix is one word. Deploying it to find out whether it works is slow.',
    line: at('const label = (todo) => todo.name.trim()'),
    sent: server('cost', 'held', true),
    panel: [],
    live: shown('(blank)', 'cost', true),
    out: upTo(2),
  },
  {
    title: 'Override the file',
    caption: 'In Sources → Overrides, pick a local folder once. Then edit format.js in the editor and save: DevTools keeps your copy in that folder and serves it instead of the server’s.',
    line: at("await page.override('/format.js',"),
    sent: server('idle'),
    panel: [p('d-fmt', 'format.js fixed', 'focus')],
    live: shown('(blank)', 'cost'),
    out: upTo(2),
  },
  {
    title: 'Reload: the fix works',
    caption: 'After a reload the page runs your format.js and lists both todos. You tested the fix against the real API and the real data, without a build or a deploy.',
    line: at('await page.reload()'),
    sent: server('idle'),
    panel: [p('d-fmt', 'format.js fixed', 'ok')],
    live: shown('Tea | Milk'),
    out: upTo(3),
  },
  {
    title: 'The server never saw it',
    caption: 'The server’s log for that reload has /, app.js and the API, but no format.js. The override answered inside your browser. Nobody else gets your copy.',
    line: at("console.log(served().join(', '))"),
    sent: server('idle', 'focus'),
    panel: [p('d-fmt', 'format.js fixed', 'ok')],
    live: shown('Tea | Milk'),
    out: upTo(4),
  },
  {
    title: 'Mock an empty response',
    caption: 'Right-click the API row in Network → Override content, and replace the body with []. Now you can see the empty state, which the real data never triggers.',
    line: at("await page.override('/api/todos', '[]')"),
    sent: server('idle', 'idle'),
    panel: [p('d-fmt', 'format.js fixed', 'held'), p('d-api', 'todos: []', 'focus')],
    live: shown('Nothing to do'),
    out: upTo(5),
  },
  {
    title: 'Mock a 500',
    caption: 'Overrides can change the status and headers too (Response Headers tab → edit). With a 500 the page shows its error message, a path you could otherwise test only by breaking the server.',
    line: at("{ status: 500, body: 'oops' })"),
    sent: server('idle', 'idle'),
    panel: [p('d-fmt', 'format.js fixed', 'held'), p('d-api', 'todos: 500', 'focus')],
    live: shown('Could not load'),
    out: upTo(6),
  },
  {
    title: 'Block the request',
    caption: 'Right-click → Block request URL, and fetch fails with no response at all. load() has no catch, so the page throws “Failed to fetch” and shows nothing. Blocking found a bug that overrides didn’t.',
    line: at("await page.block('/api/todos')"),
    sent: server('idle', 'idle'),
    panel: [p('d-fmt', 'format.js fixed', 'held'), p('d-blk', 'block todos', 'cost', true)],
    live: shown('(blank)', 'cost', true),
    out: upTo(7),
  },
  {
    title: 'Network says who blocked it',
    caption: 'The row shows blocked: inspector, DevTools’ own name for itself. Overridden rows get a purple dot in the Name column, so a mock left on yesterday is easy to spot.',
    line: at('console.log(page.requests().at(-1))'),
    sent: server('idle', 'idle'),
    panel: [p('d-fmt', 'format.js fixed', 'held'), p('d-row', 'todos: blocked', 'cost')],
    live: shown('(blank)', 'cost'),
    out: OUT,
  },
]
