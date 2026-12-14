import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/node-in-the-page`): two
 * hidden windows in turn, output copied verbatim, identical over three runs. The "attack" is a comment string in the
 * sample itself; the worst it does is read the length of the sample's own main.js.
 */
export const code = `const { app, BrowserWindow } = require('electron')
const { once } = require('events')

// A comment another user wrote, shown in the app.
const comment = \`<img src=x onerror="
  const fs = require('fs')
  const me = new window.URL('main.js', location)
  console.log('read main.js:',
    fs.readFileSync(me).length, 'bytes')">\`

async function show(name, webPreferences) {
  console.log(name)
  const win = new BrowserWindow({ webPreferences })
  const wc = win.webContents
  const logged = once(wc, 'console-message')
  await win.loadFile('index.html', {
    query: { c: comment },
  })
  await logged
}

app.whenReady().then(async () => {
  await show('old settings', {
    nodeIntegration: true,
    contextIsolation: false,
  })
  await show('defaults', {})
  app.quit()
})
// @file: index.html
<p id="comment"></p>
<script>
  const q = new URLSearchParams(location.search)
  const el = document.getElementById('comment')
  // The bug: the comment is parsed as HTML.
  el.innerHTML = q.get('c')
</script>`

/** One plate: a window setting, a piece of the comment, or what the page could reach. */
export interface Plate {
  id: string
  label: string
  /** run: in focus now · held: a setting at rest · ok: safe, blocked, the fix · bad: a hole, Node reached · off: idle */
  state: 'run' | 'held' | 'ok' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · old settings",
  "page · read main.js: 777 bytes",
  "main · defaults",
  "page · Uncaught ReferenceError: require is not defined",
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const old = [p('s-node', 'Node in page', 'bad'), p('s-iso', 'no isolation', 'bad')]
const defaults = [p('s-sand', 'sandbox', 'ok'), p('s-iso2', 'isolation', 'ok'), p('s-none', 'no Node', 'ok')]
const img = (s: Plate['state'] = 'held') => p('c-img', '<img src=x>', s)
const handler = (s: Plate['state'] = 'held') => p('c-on', 'onerror="…"', s)

export const steps: Step[] = [
  {
    title: 'A comment from someone else',
    caption:
      'The app shows comments other users wrote. This one is not text: it is an image tag with an onerror handler that holds code.',
    line: 5,
    left: [],
    mid: [img('run'), handler('run')],
    right: [],
    out: [],
  },
  {
    title: 'Parsed as HTML',
    caption:
      'The page puts the comment into innerHTML. That is the bug from any web app: the browser builds an img element and attaches the handler.',
    line: 36,
    left: [],
    mid: [img(), handler()],
    right: [p('r-html', 'innerHTML', 'bad')],
    out: [],
  },
  {
    title: 'Old settings',
    caption:
      'The first window uses settings from old tutorials: nodeIntegration on, contextIsolation off. The page gets require, and the sandbox is off.',
    line: 23,
    left: old,
    mid: [img(), handler()],
    right: [p('r-html', 'innerHTML', 'bad')],
    out: upTo(1),
  },
  {
    title: 'The handler runs',
    caption:
      'src=x fails to load, so onerror runs. In this window, its code can call require: the injected string now has Node.',
    line: 6,
    left: old,
    mid: [img(), handler('run')],
    right: [p('r-html', 'innerHTML', 'bad'), p('r-req', 'require()', 'bad')],
    out: upTo(1),
  },
  {
    title: 'It reads a file',
    caption:
      'The comment read main.js from the disk. Here it only prints the size, but the same line could read the user’s files or start programs.',
    line: 9,
    left: old,
    mid: [img(), handler()],
    right: [p('r-html', 'innerHTML', 'bad'), p('r-req', 'require()', 'bad'), p('r-fs', 'main.js 777 B', 'bad')],
    out: upTo(2),
  },
  {
    title: 'The defaults',
    caption:
      'The second window passes no settings. Since Electron 12 and 20 the defaults are contextIsolation on, nodeIntegration off and the sandbox on.',
    line: 27,
    left: defaults,
    mid: [img(), handler()],
    right: [p('r-html', 'innerHTML', 'bad')],
    out: upTo(3),
  },
  {
    title: 'Same bug, no Node',
    caption:
      'The same comment runs again, and require is not defined. The page is an ordinary web page, so the injected code can’t reach the disk.',
    line: 6,
    left: defaults,
    mid: [img(), handler('run')],
    right: [p('r-html', 'innerHTML', 'bad'), p('r-no', 'require: none', 'ok')],
    out: upTo(4),
  },
  {
    title: 'Still a bug',
    caption:
      'The handler still ran. It can read the page, call anything the preload exposed, and send IPC. The defaults limit the damage; they don’t fix the XSS.',
    line: 36,
    left: defaults,
    mid: [img(), handler()],
    right: [p('r-html', 'innerHTML', 'bad'), p('r-no', 'require: none', 'ok')],
    out: upTo(4),
  },
  {
    title: 'Fix both',
    caption:
      'Keep the defaults, and show untrusted text with textContent so it stays text (quiz 3). Add a CSP so inline handlers can’t run even if one slips in.',
    line: 36,
    left: defaults,
    mid: [p('c-text', 'plain text', 'ok')],
    right: [p('r-text', 'textContent', 'ok'), p('r-no', 'require: none', 'ok')],
    out: upTo(4),
  },
]
