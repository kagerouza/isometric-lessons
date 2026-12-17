import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/review-electron-app`), output
 * copied verbatim, identical over three runs. The "other site" is a local http server on 127.0.0.1 (the port is left
 * out of the printed URL), and every hole is proved with something harmless: typeof require, reading the sample's own
 * main.js, a path, a refused reply. The fixed version is the article's checklist and the quizzes.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const fs = require('fs')
const path = require('path')
const http = require('http')

// A notes viewer, as an AI wrote it.
const docs = path.join(__dirname, 'docs')
ipcMain.handle('doc', (e, name) =>
  fs.readFileSync(path.join(docs, name), 'utf8'))
ipcMain.handle('save', (e, settings) => {
  const file = path.join(__dirname, 'settings.json')
  fs.writeFileSync(file, JSON.stringify(settings))
  return file
})
ipcMain.handle('user', () => ({ id: 7, hi() {} }))
ipcMain.on('done', () => app.quit())

// Any site a link in a note could open.
const site = http.createServer((q, res) => res.end(
  '<script>console.log("site:",typeof require);' +
  'require("electron").ipcRenderer.send("done")' +
  '</script>'))

const open = () => {
  const preload = path.join(__dirname, 'preload.js')
  const win = new BrowserWindow({ webPreferences: {
    nodeIntegration: true, contextIsolation: false,
    preload } })
  win.webContents.on('did-navigate', (e, url) => {
    const at = url.replace(/:\\d+|\\?.*/g, '')
    console.log('now on:', at)
  })
  const { port } = site.address()
  const link = \`http://127.0.0.1:\${port}/\`
  win.loadFile('index.html', { query: { link } })
}
app.whenReady()
  .then(() => site.listen(0, '127.0.0.1', open))
// @file: preload.js
window.ipc = require('electron').ipcRenderer
// @file: index.html
<script type="module">
  console.log('require:', typeof require)
  const src = await ipc.invoke('doc', '../main.js')
  console.log('read:', src.split('\\n')[0])
  const f = await ipc.invoke('save', { dark: true })
  console.log('saved:', f)
  try { await ipc.invoke('user') } catch (e) {
    console.log('user:', e.message.slice(-30))
  }
  const q = new URLSearchParams(location.search)
  location.href = q.get('link') // a link in a note
</script>`

/** One plate in the scene: a handler in main, a setting on the bridge, or what the page could do. */
export interface Plate {
  id: string
  label: string
  /** run: under review now · held: not reviewed yet · ok: the fix · lost: a hole, with its evidence · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · now on: file:///<app>/index.html",
  "page · require: function",
  "page · read: const electron = require('electron')",
  "page · saved: <app>\\settings.json",
  "main · Error occurred in handler for 'user': [Error: An object could not be cloned.]",
  "page · user: An object could not be cloned.",
  "main · now on: http://127.0.0.1/",
  "page · site: function",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
type S = Plate['state']
const main = (doc: S = 'held', save: S = 'held', user: S = 'held', nav: S = 'held') => [
  p('m-doc', 'doc handler', doc),
  p('m-save', 'save handler', save),
  p('m-user', 'user handler', user),
  p('m-nav', 'no nav guard', nav),
]
const bridge = (node: S = 'held', iso: S = 'held', ipc: S = 'held') => [
  p('b-node', 'Node in page', node),
  p('b-iso', 'isolation off', iso),
  p('b-ipc', 'window.ipc', ipc),
]
const req = p('p-req', 'require: fn', 'lost')
const read = p('p-read', 'read main.js', 'lost')
const saved = p('p-save', '<app>\\settings', 'lost')
const fn = p('p-user', 'not cloned', 'lost')

export const steps: Step[] = [
  {
    title: 'A notes viewer',
    caption:
      'An AI wrote this app in one go: handlers to read a doc, save settings and get the user, a window, and a page. It runs, and every feature works.',
    line: 7,
    left: main(),
    mid: bridge(),
    right: [],
    out: [],
  },
  {
    title: 'Look at the window first',
    caption:
      'nodeIntegration: true and contextIsolation: false. These two lines decide how bad every other bug is, so review them before anything else.',
    line: 28,
    left: main(),
    mid: bridge('run', 'run'),
    right: [p('p-home', 'index.html', 'held')],
    out: upTo(1),
  },
  {
    title: 'The page has Node',
    caption:
      'typeof require is function in the page. Any script that ends up there, from a note’s HTML or a compromised library, can use Node: files, processes, the network.',
    line: 44,
    left: main(),
    mid: bridge('lost', 'lost'),
    right: [p('p-home', 'index.html', 'held'), req],
    out: upTo(2),
  },
  {
    title: 'The preload hands over IPC',
    caption:
      'window.ipc is the whole ipcRenderer, so the page can invoke any channel with any arguments. Even with Node off, that is everything main exposes.',
    line: 41,
    left: main(),
    mid: bridge('lost', 'lost', 'lost'),
    right: [p('p-home', 'index.html', 'held'), req],
    out: upTo(2),
  },
  {
    title: 'Any path',
    caption:
      'doc joins whatever name it gets onto the docs folder. ../main.js climbs out, and the page reads the app’s own source. It could read any file the user can.',
    line: 46,
    left: main('lost'),
    mid: bridge('lost', 'lost', 'lost'),
    right: [req, read],
    out: upTo(3),
  },
  {
    title: 'Saved beside the code',
    caption:
      'save writes settings.json next to main.js. It works here; installed, the app folder is read-only and every save fails.',
    line: 48,
    left: main('lost', 'lost'),
    mid: bridge('lost', 'lost', 'lost'),
    right: [req, read, saved],
    out: upTo(4),
  },
  {
    title: 'A function in a reply',
    caption:
      'user returns an object with a method. Functions can’t be cloned, so the whole reply fails and the page never gets the user.',
    line: 50,
    left: main('lost', 'lost', 'lost'),
    mid: bridge('lost', 'lost', 'lost'),
    right: [req, read, saved, fn],
    out: upTo(6),
  },
  {
    title: 'A link leaves the app',
    caption:
      'A link in a note sets location.href. Nothing stops it: the app’s own window, with all its settings, now shows another site.',
    line: 53,
    left: main('lost', 'lost', 'lost', 'lost'),
    mid: bridge('lost', 'lost', 'lost'),
    right: [req, read, saved, fn, p('p-site', 'other site', 'run')],
    out: upTo(7),
  },
  {
    title: 'The other site has Node too',
    caption:
      'The page it loaded also gets require, and uses it to send done. Any site a note links to can run code on the user’s machine. This is the worst hole, and the first to fix.',
    line: 21,
    left: main('lost', 'lost', 'lost', 'lost'),
    mid: bridge('lost', 'lost', 'lost'),
    right: [req, read, saved, fn, p('p-site', 'site: require', 'lost')],
    out: upTo(8),
  },
  {
    title: 'Fix in order of risk',
    caption:
      'Node off and isolation on, a narrow contextBridge API, a will-navigate guard, doc names checked against a list, settings in userData, plain-data replies.',
    line: 27,
    left: [
      p('m-doc', 'doc: listed', 'ok'),
      p('m-save', 'userData save', 'ok'),
      p('m-user', 'user: data', 'ok'),
      p('m-nav', 'nav guarded', 'ok'),
    ],
    mid: [p('b-node', 'Node off', 'ok'), p('b-iso', 'isolation on', 'ok'), p('b-ipc', 'api.doc only', 'ok')],
    right: [p('p-home', 'index.html', 'ok')],
    out: upTo(8),
  },
]
