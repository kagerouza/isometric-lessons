import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/startup-time`), output
 * copied verbatim, identical over three runs. The checker keeps every window hidden, so the sample logs where it would
 * call win.show() instead of calling it, and main tells the page when that moment came so the export clicks happen
 * after it. pdf.js and csv.js stand in for heavy modules: they only log that they load. No timings are printed.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

// Eager: loads before the app is even ready.
const pdf = require('./pdf.js')
console.log('top level done')

// Lazy: loaded the first time someone exports.
let csv
ipcMain.handle('export', () => {
  csv ??= require('./csv.js')
  return csv.rows()
})
ipcMain.on('done', () => app.quit())

app.whenReady().then(() => {
  console.log('ready')
  const preload = path.join(__dirname, 'preload.js')
  const win = new BrowserWindow({
    show: false,
    webPreferences: { preload },
  })
  win.webContents.once('did-finish-load', () =>
    console.log('did-finish-load'))
  win.once('ready-to-show', () => {
    console.log('ready-to-show: win.show()')
    win.webContents.send('show')
  })
  win.loadFile('index.html')
})
// @file: pdf.js
console.log('loading pdf')
// @file: csv.js
console.log('loading csv')
exports.rows = () => 3
// @file: preload.js
const { contextBridge, ipcRenderer } =
  require('electron')
contextBridge.exposeInMainWorld('api', {
  shown: (f) => ipcRenderer.once('show', () => f()),
  export: () => ipcRenderer.invoke('export'),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script>
  console.log('page script runs')
  api.shown(async () => {
    console.log('rows:', await api.export())
    console.log('rows:', await api.export())
    api.done()
  })
</script>`

/** One plate in the scene: a module in main, the startup event this step, or the window's state. */
export interface Plate {
  id: string
  label: string
  /** run: happening now · held: loaded, at rest · ok: shown, cached, the fix · lost: work in the way · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · loading pdf",
  "main · top level done",
  "main · ready",
  "page · page script runs",
  "main · did-finish-load",
  "main · ready-to-show: win.show()",
  "main · loading csv",
  "page · rows: 3",
  "page · rows: 3",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const pdf = (state: Plate['state'] = 'lost') => p('m-pdf', 'pdf.js', state)
const ev = (label: string, state: Plate['state'] = 'run') => p('e-now', label, state)
const win = (label: string, state: Plate['state']) => p('w-state', label, state)

export const steps: Step[] = [
  {
    title: 'Required at the top',
    caption:
      'main.js requires pdf.js on its first lines. A require runs the whole module, and its own requires, right now, before anything else.',
    line: 6,
    left: [pdf('run')],
    mid: [ev('require pdf')],
    right: [],
    out: upTo(1),
  },
  {
    title: 'Before ready',
    caption:
      'Everything at the top level of main.js runs before Electron can report ready. Each heavy module here is time the user stares at nothing.',
    line: 7,
    left: [pdf()],
    mid: [ev('top level')],
    right: [],
    out: upTo(2),
  },
  {
    title: 'ready',
    caption:
      'Only now can the app create a window. A big bundle of eager requires is the most common reason an Electron app takes seconds to appear.',
    line: 18,
    left: [pdf()],
    mid: [ev('ready')],
    right: [],
    out: upTo(3),
  },
  {
    title: 'Create it hidden',
    caption:
      'The window starts with show: false. Shown at once, it would be an empty white rectangle until the page paints, the flash users notice.',
    line: 21,
    left: [pdf('held')],
    mid: [ev('new window')],
    right: [win('hidden', 'off')],
    out: upTo(3),
  },
  {
    title: 'The page loads',
    caption:
      'The page’s script runs while the window is still hidden. Loading and painting happen in the renderer, off screen.',
    line: 47,
    left: [pdf('held')],
    mid: [ev('page script')],
    right: [win('hidden', 'off'), p('w-page', 'page loading', 'run')],
    out: upTo(4),
  },
  {
    title: 'did-finish-load',
    caption:
      'The document and its resources have loaded. That still isn’t the moment to show: the first frame may not be painted yet.',
    line: 24,
    left: [pdf('held')],
    mid: [ev('did-finish-load')],
    right: [win('hidden', 'off'), p('w-page', 'page loaded', 'held')],
    out: upTo(5),
  },
  {
    title: 'ready-to-show',
    caption:
      'The renderer has painted its first frame. Show the window now and it appears with content, no white flash.',
    line: 27,
    left: [pdf('held')],
    mid: [ev('ready-to-show')],
    right: [win('shown', 'ok'), p('w-page', 'page painted', 'ok')],
    out: upTo(6),
  },
  {
    title: 'Loaded on first use',
    caption:
      'csv.js was never needed to start. It loads the first time the user exports, after the window is up, which is when a short wait is acceptable.',
    line: 12,
    left: [pdf('held'), p('m-csv', 'csv.js', 'run')],
    mid: [ev('export')],
    right: [win('shown', 'ok'), p('w-page', 'rows: 3', 'ok')],
    out: upTo(8),
  },
  {
    title: 'Cached after that',
    caption:
      'The second export doesn’t load anything: require caches the module. Lazy loading costs one wait, once, on the first use.',
    line: 50,
    left: [pdf('held'), p('m-csv', 'csv.js', 'ok')],
    mid: [ev('export again', 'ok')],
    right: [win('shown', 'ok'), p('w-page', 'rows: 3', 'ok')],
    out: upTo(9),
  },
]
