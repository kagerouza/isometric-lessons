import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 on Windows (`node scripts/check-electron-lesson.mjs src/lessons/electron/windows-and-lifecycle`):
 * two hidden windows, output copied verbatim, identical over three runs. The user's actions (closing windows,
 * saving) are calls in the sample. On macOS the window-all-closed handler would not quit, so the last three lines
 * would not appear.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow } = electron
const { MessageChannelMain } = electron
const path = require('path')

const log = (...a) => console.log(...a)
const preload = path.join(__dirname, 'preload.js')
const open = (name) => {
  const w = new BrowserWindow({
    webPreferences: { preload } })
  w.on('closed', () => log('closed', name))
  return w
}
let dirty = true
app.on('window-all-closed', () => {
  log('window-all-closed')
  if (process.platform !== 'darwin') app.quit()
})
app.on('before-quit', () => log('before-quit'))
app.on('will-quit', () => log('will-quit'))
app.on('quit', () => log('quit'))

app.whenReady().then(async () => {
  const editor = open('editor')
  const tools = open('tools')
  editor.on('close', (e) => {
    if (!dirty) return
    e.preventDefault()
    log('close blocked: unsaved')
  })
  const load = (w, hash) =>
    w.loadFile('index.html', { hash })
  await load(editor, 'ed')
  await load(tools, 'tools')
  const { port1, port2 } = new MessageChannelMain()
  editor.webContents.postMessage('port', 0, [port1])
  tools.webContents.postMessage('port', 0, [port2])
  await new Promise((r) => setTimeout(r, 200))
  tools.close()
  editor.close()
  dirty = false // the user saved
  editor.close()
})
// @file: preload.js
const { ipcRenderer } = require('electron')
ipcRenderer.on('port', (e) => {
  const [port] = e.ports
  if (location.hash === '#tools') {
    port.postMessage('bold')
  } else port.onmessage = (m) =>
    console.log('editor got', m.data)
})
// @file: index.html
<p>window</p>`

/** One plate: an app event main listens to, a message port, or a window. */
export interface Plate {
  id: string
  label: string
  /** run: firing or sending now · held: listening, open · ok: delivered, closed cleanly · lost: blocked · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "page · editor got bold",
  "main · close blocked: unsaved",
  "main · closed tools",
  "main · closed editor",
  "main · window-all-closed",
  "main · before-quit",
  "main · will-quit",
  "main · quit",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const ev = (id: string, label: string, s: Plate['state'] = 'held') => p('l-' + id, label, s)
const events = (all: Plate['state'] = 'held', quit: Plate['state'] = 'held') => [
  ev('all', 'all-closed', all),
  ev('before', 'before-quit', quit),
  ev('will', 'will-quit', quit),
  ev('quit', 'quit', quit),
]
const editor = (s: Plate['state'] = 'held', label = 'editor: dirty') => p('r-ed', label, s)
const tools = (s: Plate['state'] = 'held', label = 'tools') => p('r-tools', label, s)

export const steps: Step[] = [
  {
    title: 'What to do when windows close',
    caption:
      'Main listens for window-all-closed. Listening replaces the default, so the handler decides: quit, except on macOS, where apps stay in the dock.',
    line: 17,
    left: [ev('all', 'all-closed')],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'The quit events',
    caption:
      'Quitting has its own events: before-quit, then will-quit once every window has closed, then quit. Main logs each one.',
    line: 21,
    left: events(),
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Two windows, one with unsaved work',
    caption:
      'Main opens an editor and a tools window. The editor’s close handler calls preventDefault while there are unsaved changes, which cancels the close.',
    line: 28,
    left: events(),
    mid: [],
    right: [editor(), tools()],
    out: [],
  },
  {
    title: 'A direct line between windows',
    caption:
      'MessageChannelMain makes a pair of connected ports. Main sends one to each window; from now on they can talk without going through main.',
    line: 37,
    left: events(),
    mid: [p('m-p1', 'port1 → editor', 'run'), p('m-p2', 'port2 → tools', 'run')],
    right: [editor(), tools()],
    out: [],
  },
  {
    title: 'Tools talks to the editor',
    caption:
      'The tools window posts bold on its port and the editor’s port receives it. Main never sees the message, so it costs main nothing.',
    line: 49,
    left: events(),
    mid: [p('m-bold', 'bold', 'run')],
    right: [editor('held', 'editor got bold'), tools()],
    out: upTo(1),
  },
  {
    title: 'Close is a request',
    caption:
      'Both windows are asked to close. The editor’s handler blocks it, because the work isn’t saved; that is where an app asks “Save changes?”.',
    line: 40,
    left: events(),
    mid: [],
    right: [editor('lost', 'close blocked'), tools('run', 'tools: closing')],
    out: upTo(2),
  },
  {
    title: 'One window gone',
    caption:
      'closed fires when a window is really gone. Tools closed; the editor is still open, so window-all-closed hasn’t fired.',
    line: 39,
    left: events(),
    mid: [],
    right: [editor('lost', 'close blocked')],
    out: upTo(3),
  },
  {
    title: 'Saved, then closed',
    caption: 'The user saves, dirty becomes false, and the second close goes through. The editor is closed.',
    line: 42,
    left: events(),
    mid: [],
    right: [editor('ok', 'editor: closed')],
    out: upTo(4),
  },
  {
    title: 'No windows left',
    caption:
      'With the last window closed, window-all-closed fires and the handler calls app.quit(), because this isn’t macOS.',
    line: 17,
    left: events('run'),
    mid: [],
    right: [],
    out: upTo(5),
  },
  {
    title: 'Quitting, in order',
    caption:
      'app.quit() fires before-quit, then will-quit, then quit, and the process exits. Save state in before-quit; a window can still cancel the quit until will-quit.',
    line: 21,
    left: events('ok', 'ok'),
    mid: [],
    right: [],
    out: upTo(8),
  },
]
