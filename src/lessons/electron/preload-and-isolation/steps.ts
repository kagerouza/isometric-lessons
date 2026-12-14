import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/preload-and-isolation`):
 * two hidden windows, one after the other (contextIsolation on, then off), output copied verbatim, identical over
 * three runs. The preload's console.log goes to the window's console, so its lines print as `page · `.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

const open = (contextIsolation) => {
  const preload = path.join(__dirname, 'preload.js')
  const win = new BrowserWindow({
    webPreferences: { preload, contextIsolation },
  })
  win.loadFile('index.html')
}
let runs = 0
ipcMain.on('done', () => {
  if (++runs === 1) open(false)
  else app.quit()
})
app.whenReady().then(() => open(true))
// @file: preload.js
const { contextBridge, ipcRenderer } =
  require('electron')
try { require('fs') }
catch (e) { console.log('preload:', e.message) }
window.token = 'tok_42'
const tag = (s) => ['[', s, ']'].join('')
const api = {
  tag,
  done: () => ipcRenderer.send('done'),
}
if (process.contextIsolated) {
  contextBridge.exposeInMainWorld('api', api)
} else window.api = api
addEventListener('DOMContentLoaded', () => {
  const h1 = document.querySelector('h1')
  console.log('preload reads:', h1.textContent)
})
// @file: index.html
<h1>Orders</h1>
<script>
  console.log('token:', typeof token)
  Array.prototype.join = () => 'HACKED'
  console.log('tag:', api.tag('ok'))
  api.tag = () => 'replaced'
  console.log('again:', api.tag('ok'))
  addEventListener('DOMContentLoaded', api.done)
</script>`

/** One plate: something in the preload's world, on the bridge, or in the page's world. */
export interface Plate {
  id: string
  label: string
  /** run: happening now · held: the preload's own · ok: kept apart, safe · lost: reached across or tampered · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "page · preload: module not found: fs",
  "page · token: undefined",
  "page · tag: [ok]",
  "page · again: [ok]",
  "page · preload reads: Orders",
  "page · preload: module not found: fs",
  "page · token: string",
  "page · tag: HACKED",
  "page · again: replaced",
  "page · preload reads: Orders",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const req = p('l-req', 'require: few', 'held')
const fs = p('l-fs', 'fs: not found', 'lost')
const token = p('l-token', 'token', 'held')
const tagL = p('l-tag', 'tag uses join', 'held')
const on = p('m-iso', 'isolation on', 'ok')
const off = p('m-iso', 'isolation off', 'lost')
const api = p('r-api', 'api.tag (copy)', 'ok')
const noToken = p('r-token', 'token: none', 'ok')
const join = p('r-join', 'join hacked', 'run')
const same = p('r-again', 'tag still [ok]', 'ok')
const preload = [req, fs, token, tagL]

export const steps: Step[] = [
  {
    title: 'A window with a preload',
    caption:
      'Main opens a window with a preload script and contextIsolation on, the default. The preload runs in the renderer before any of the page’s own code.',
    line: 17,
    left: [],
    mid: [on],
    right: [],
    out: [],
  },
  {
    title: 'A small require',
    caption:
      'The preload has require, but windows are sandboxed by default since Electron 20, so it gets only electron and a few modules. require("fs") fails here.',
    line: 22,
    left: [req, fs],
    mid: [on],
    right: [],
    out: upTo(1),
  },
  {
    title: 'The preload’s own world',
    caption:
      'The preload sets window.token and writes tag(), which uses Array.prototype.join. With isolation on, its window and its built-ins are its own copy.',
    line: 24,
    left: preload,
    mid: [on],
    right: [],
    out: upTo(1),
  },
  {
    title: 'Crossing the bridge',
    caption:
      'exposeInMainWorld puts a copy of api into the page’s world. Functions become proxies that call back into the preload; the object the page gets is frozen.',
    line: 30,
    left: preload,
    mid: [on, p('m-expose', 'expose api', 'run')],
    right: [api],
    out: upTo(1),
  },
  {
    title: 'The page can’t see token',
    caption:
      'The page and the preload share the DOM but not JavaScript. window.token, set in the preload’s world, is undefined in the page’s.',
    line: 39,
    left: preload,
    mid: [on],
    right: [api, noToken],
    out: upTo(2),
  },
  {
    title: 'Breaking a built-in',
    caption:
      'The page replaces Array.prototype.join, as a hostile script might. Its own arrays are broken, but tag() still runs on the preload’s join and returns [ok].',
    line: 41,
    left: preload,
    mid: [on],
    right: [api, noToken, join],
    out: upTo(3),
  },
  {
    title: 'Replacing the function',
    caption:
      'The page tries to swap api.tag for its own function. The exposed object is frozen, so the assignment is ignored and the real tag() still answers.',
    line: 43,
    left: preload,
    mid: [on],
    right: [api, noToken, join, same],
    out: upTo(4),
  },
  {
    title: 'One DOM, two worlds',
    caption:
      'The preload can still read the page: on DOMContentLoaded it finds the h1. Isolation separates JavaScript objects, not the document.',
    line: 34,
    left: preload,
    mid: [on, p('m-dom', 'shared DOM', 'held')],
    right: [api, noToken, join, same],
    out: upTo(5),
  },
  {
    title: 'Isolation off',
    caption:
      'Main opens a second window with contextIsolation: false. Now the preload and the page run in one world, and the preload puts api straight on window.',
    line: 12,
    left: preload,
    mid: [off],
    right: [],
    out: upTo(6),
  },
  {
    title: 'Everything reaches across',
    caption:
      'The same page now reads token, breaks the preload’s tag() through the shared join, and replaces api.tag. Anything the preload holds, the page’s scripts hold too.',
    line: 43,
    left: [req, fs, p('l-token', 'token', 'lost'), p('l-tag', 'tag uses join', 'lost')],
    mid: [off],
    right: [p('r-token', 'token: tok_42', 'lost'), p('r-tag', 'tag: HACKED', 'lost'), p('r-again', 'api replaced', 'lost')],
    out: upTo(10),
  },
]
