import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/main-and-renderer`): one
 * hidden window, output copied verbatim, identical over three runs. The listing is three files: main.js, then
 * preload.js and index.html after their `// @file:` lines. The app folder prints as <app>.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

globalThis.secret = 'only in main'
console.log('type:', process.type)
console.log('require:', typeof require)
console.log('window:', typeof window)
console.log('dir:', __dirname)

ipcMain.handle('chrome', () =>
  process.versions.chrome.split('.')[0])
ipcMain.on('done', (e) => {
  const pid = e.sender.getOSProcessId()
  console.log('same pid:', pid === process.pid)
  app.quit()
})

app.whenReady().then(() => {
  const preload = path.join(__dirname, 'preload.js')
  const win = new BrowserWindow({
    webPreferences: { preload },
  })
  win.loadFile('index.html')
})
// @file: preload.js
const { contextBridge, ipcRenderer } =
  require('electron')
contextBridge.exposeInMainWorld('api', {
  chrome: () => ipcRenderer.invoke('chrome'),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  console.log('require:', typeof require)
  console.log('process:', typeof process)
  console.log('document:', typeof document)
  console.log('secret:', typeof secret)
  console.log('url:', location.protocol)
  const mine = navigator.userAgent
    .match(/Chrome\\/(\\d+)/)[1]
  const main = await api.chrome()
  console.log('same Chromium:', mine === main)
  api.done()
</script>`

/** One plate: something a process has, the window being made, or a message between them. */
export interface Plate {
  id: string
  label: string
  /** run: happening now · held: main has it · ok: the page has it · lost: missing in the page · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · type: browser",
  "main · require: function",
  "main · window: undefined",
  "main · dir: <app>",
  "page · require: undefined",
  "page · process: undefined",
  "page · document: object",
  "page · secret: undefined",
  "page · url: file:",
  "page · same Chromium: true",
  "main · same pid: false",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const type = p('m-type', 'type: browser', 'held')
const req = p('m-req', 'require, fs', 'held')
const dir = p('m-dir', '__dirname', 'held')
const secret = p('m-secret', 'secret', 'held')
const main = [type, req, dir, secret]
const noReq = p('p-req', 'no require', 'lost')
const noProc = p('p-proc', 'no process', 'lost')
const doc = p('p-doc', 'document', 'ok')
const noSecret = p('p-secret', 'secret: none', 'lost')
const file = p('p-file', 'url: file:', 'ok')

export const steps: Step[] = [
  {
    title: 'Main is a Node program',
    caption:
      'Electron starts main.js first, in the main process. process.type says browser: this is the process that owns the app, its windows and the operating system.',
    line: 6,
    left: [type],
    mid: [],
    right: [],
    out: upTo(1),
  },
  {
    title: 'Node, but no page',
    caption:
      'Main has require and the whole of Node: files, network, child processes. It has no window object and no DOM. It draws nothing itself.',
    line: 8,
    left: [type, req],
    mid: [],
    right: [],
    out: upTo(3),
  },
  {
    title: 'Main knows where the app is',
    caption:
      '__dirname is the app folder, so main can find preload.js and index.html next to it. It also holds a global, secret, set at the top of main.js.',
    line: 9,
    left: main,
    mid: [],
    right: [],
    out: upTo(4),
  },
  {
    title: 'A window is a new process',
    caption:
      'new BrowserWindow starts a renderer process, a separate Chromium process like a browser tab, and loadFile loads index.html into it.',
    line: 24,
    left: main,
    mid: [p('c-win', 'new renderer', 'run')],
    right: [],
    out: upTo(4),
  },
  {
    title: 'No Node in the page',
    caption:
      'In the page, require and process are undefined. Since Electron 5, nodeIntegration is off by default, so page code is ordinary browser code.',
    line: 36,
    left: main,
    mid: [],
    right: [noReq, noProc],
    out: upTo(6),
  },
  {
    title: 'The page has the DOM',
    caption: 'What the page does have is everything a browser tab has: document, fetch, localStorage, the DOM.',
    line: 37,
    left: main,
    mid: [],
    right: [noReq, noProc, doc],
    out: upTo(7),
  },
  {
    title: 'Globals stay home',
    caption:
      'secret is a global in main, and the page cannot see it. Two processes share no variables: anything the page needs must be sent to it.',
    line: 38,
    left: main,
    mid: [],
    right: [noReq, noProc, doc, noSecret],
    out: upTo(8),
  },
  {
    title: 'Loaded from disk, still a web page',
    caption:
      'The page came from a file: URL, not a server. Where it was loaded from does not give it Node; the page is still sandboxed web content.',
    line: 39,
    left: main,
    mid: [],
    right: [noReq, noProc, doc, noSecret, file],
    out: upTo(9),
  },
  {
    title: 'Asking main',
    caption:
      'To learn anything from main, the page asks through the bridge the preload set up. Main answers with its Chromium version: the same as the page’s, because both run one Electron build.',
    line: 43,
    left: main,
    mid: [p('c-ask', 'invoke chrome', 'run')],
    right: [noReq, noProc, doc, noSecret, file],
    out: upTo(10),
  },
  {
    title: 'Two pids',
    caption:
      'When the page says done, main compares the sender’s process id with its own: different. A crash or a busy loop in the page cannot corrupt main’s memory.',
    line: 15,
    left: main,
    mid: [p('c-pid', 'two processes', 'ok')],
    right: [noReq, noProc, doc, noSecret, file],
    out: upTo(11),
  },
]
