import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/exposing-too-much`): two
 * hidden windows in turn, one per preload, output copied verbatim, identical over three runs. "read" prints the size
 * of the sample's own main.js; nothing else is read or deleted.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const { once } = require('events')
const fs = require('fs')
const path = require('path')

ipcMain.handle('orders', () => '#1, #2')
// Meant only for the admin screen.
ipcMain.handle('admin:reset', () => 'all deleted')
// Meant for files in templates/.
ipcMain.handle('read', (e, name) => fs.readFileSync(
  path.join(__dirname, 'templates', name)).length)

async function open(preload) {
  console.log(preload)
  const win = new BrowserWindow({ webPreferences: {
    preload: path.join(__dirname, preload) } })
  win.loadFile('index.html')
  await once(ipcMain, 'done')
}
app.whenReady().then(async () => {
  await open('wide.js')
  await open('narrow.js')
  app.quit()
})
// @file: wide.js
const electron = require('electron')
const { contextBridge, ipcRenderer } = electron
contextBridge.exposeInMainWorld('api', {
  orders: () => ipcRenderer.invoke('orders'),
  invoke: (...args) => ipcRenderer.invoke(...args),
  done: () => ipcRenderer.send('done'),
})
// @file: narrow.js
const electron = require('electron')
const { contextBridge, ipcRenderer } = electron
contextBridge.exposeInMainWorld('api', {
  orders: () => ipcRenderer.invoke('orders'),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  // Any script in the page, injected ones too.
  const run = async (what, f) => {
    try { console.log(what, await f()) }
    catch (e) { console.log(what, '→', e.message) }
  }
  await run('orders', () => api.orders())
  await run('reset', () =>
    api.invoke('admin:reset'))
  await run('read', () =>
    api.invoke('read', '../main.js'))
  api.done()
</script>`

/** One plate: a handler in main, a function the preload exposes, or what a script in the page got. */
export interface Plate {
  id: string
  label: string
  /** run: being called now · held: at rest · ok: allowed as meant, blocked · bad: reached what it shouldn't · off: idle */
  state: 'run' | 'held' | 'ok' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · wide.js",
  "page · orders #1, #2",
  "page · reset all deleted",
  "page · read 759",
  "main · narrow.js",
  "page · orders #1, #2",
  "page · reset → api.invoke is not a function",
  "page · read → api.invoke is not a function",
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const handlers = (orders: Plate['state'] = 'held', reset: Plate['state'] = 'held', read: Plate['state'] = 'held') => [
  p('h-orders', 'orders', orders),
  p('h-reset', 'admin:reset', reset),
  p('h-read', 'read(path)', read),
]
const wide = [p('x-orders', 'orders()', 'ok'), p('x-any', 'invoke(any)', 'bad')]
const narrow = [p('x-orders', 'orders()', 'ok')]
const gotOrders = p('r-orders', 'orders #1, #2', 'ok')

export const steps: Step[] = [
  {
    title: 'Three handlers in main',
    caption:
      'Main answers orders for the page, admin:reset for an admin screen, and read for files in templates/. Main trusts that only the right screens call each one.',
    line: 7,
    left: handlers(),
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'A preload that forwards anything',
    caption:
      'wide.js exposes orders() and a generic invoke(channel, ...args). It saves writing one function per call, and it hands the page every channel main has.',
    line: 31,
    left: handlers(),
    mid: wide,
    right: [],
    out: upTo(1),
  },
  {
    title: 'The intended call',
    caption: 'The page asks for orders and gets them. So far the wide preload looks the same as a careful one.',
    line: 48,
    left: handlers('run'),
    mid: wide,
    right: [gotOrders],
    out: upTo(2),
  },
  {
    title: 'Any channel',
    caption:
      'Any script in the page, injected ones included, calls invoke(\'admin:reset\'). Main can’t tell which screen asked, so it deletes all orders.',
    line: 49,
    left: handlers('held', 'bad'),
    mid: wide,
    right: [gotOrders, p('r-reset', 'all deleted', 'bad')],
    out: upTo(3),
  },
  {
    title: 'Any path',
    caption:
      'read joins the name onto templates/, so ../main.js walks out of the folder. The page just read the app’s own source. A real attack would ask for something else.',
    line: 52,
    left: handlers('held', 'bad', 'bad'),
    mid: wide,
    right: [gotOrders, p('r-reset', 'all deleted', 'bad'), p('r-read', 'main.js read', 'bad')],
    out: upTo(4),
  },
  {
    title: 'A narrow preload',
    caption:
      'narrow.js exposes exactly what this page needs: orders() and done(). Each function names its channel itself; the page can’t pick one.',
    line: 38,
    left: handlers(),
    mid: narrow,
    right: [],
    out: upTo(5),
  },
  {
    title: 'The page still works',
    caption: 'orders() behaves exactly as before. Nothing the page legitimately does needed the generic invoke.',
    line: 48,
    left: handlers('run'),
    mid: narrow,
    right: [gotOrders],
    out: upTo(6),
  },
  {
    title: 'Nothing else to call',
    caption:
      'api.invoke doesn’t exist, so the same script can’t reach admin:reset or read. The handlers are still in main; this window just has no way to them.',
    line: 51,
    left: handlers('held', 'ok', 'ok'),
    mid: narrow,
    right: [gotOrders, p('r-none', 'invoke: none', 'ok')],
    out: upTo(8),
  },
  {
    title: 'Check in main too',
    caption:
      'Another window may expose read later. Main should still check arguments itself: allow names like report.html, refuse ../ (quiz 2). The preload limits who calls; main limits what they get.',
    line: 11,
    left: [p('h-orders', 'orders', 'held'), p('h-reset', 'admin:reset', 'held'), p('h-check', 'name check', 'ok')],
    mid: narrow,
    right: [gotOrders, p('r-none', 'invoke: none', 'ok')],
    out: upTo(8),
  },
]
