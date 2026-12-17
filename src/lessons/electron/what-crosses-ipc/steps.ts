import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/what-crosses-ipc`): one
 * hidden window, output copied verbatim, identical over three runs. The listing is three files: main.js, then
 * preload.js and index.html after their `// @file:` lines. Stack frames under main's error lines are left out.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

class Order {
  constructor(id, cents) {
    this.id = id
    this.cents = cents
  }
  total() { return (this.cents / 100).toFixed(2) }
}
const sent = {
  order: new Order(7, 450),
  placed: new Date(Date.UTC(2026, 0, 2)),
  tags: new Map([['gift', true]]),
  bytes: Buffer.from('hi'),
}
ipcMain.handle('get', () => sent)
ipcMain.handle('watch', () => ({ onDone() {} }))
ipcMain.handle('buy', () => {
  throw new RangeError('stock is 0')
})
ipcMain.on('done', () => app.quit())

app.whenReady().then(() => {
  const preload = path.join(__dirname, 'preload.js')
  const win = new BrowserWindow({
    webPreferences: { preload },
  })
  win.loadFile('index.html')
})
// @file: preload.js
const electron = require('electron')
const { contextBridge, ipcRenderer } = electron
const call = (n) => () => ipcRenderer.invoke(n)
contextBridge.exposeInMainWorld('api', {
  get: call('get'), watch: call('watch'),
  buy: call('buy'),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  const s = await api.get()
  console.log(JSON.stringify(s.order))
  console.log(typeof s.order.total)
  console.log(s.placed instanceof Date)
  console.log(s.tags.get('gift'))
  console.log(s.bytes.constructor.name)
  try { await api.watch() }
  catch (e) { console.log(e.message) }
  try { await api.buy() }
  catch (e) { console.log(e.name, e.message) }
  api.done()
</script>`

/** One plate in the scene: a value in main, in the clone, or as the page received it. */
export interface Plate {
  id: string
  label: string
  /** run: in transit now · held: at rest in main · ok: arrived intact · lost: lost, changed or refused · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  main: Plate[]
  clone: Plate[]
  page: Plate[]
}

const OUT = [
  "page · {\"id\":7,\"cents\":450}",
  "page · undefined",
  "page · true",
  "page · true",
  "page · Uint8Array",
  "main · Error occurred in handler for 'watch': [Error: An object could not be cloned.]",
  "page · Error invoking remote method 'watch': Error: An object could not be cloned.",
  "main · Error occurred in handler for 'buy': RangeError: stock is 0",
  "page · Error Error invoking remote method 'buy': RangeError: stock is 0",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const values = (state: Plate['state'] = 'held') => [
  p('m-order', 'Order {7,450}', state),
  p('m-date', 'Date', state),
  p('m-map', 'Map gift', state),
  p('m-buf', 'Buffer "hi"', state),
]
const sentOrder = p('m-order', 'Order {7,450}', 'held')
const plain = p('p-order', '{id, cents}', 'ok')
const total = p('p-total', 'total: gone', 'lost')
const date = p('p-date', 'Date', 'ok')
const map = p('p-map', 'Map gift:true', 'ok')
const u8 = p('p-buf', 'Uint8Array', 'ok')
const arrived = [plain, total, date, map, u8]

export const steps: Step[] = [
  {
    title: 'A class in main',
    caption:
      'Main defines an Order class with data and a total() method. To main, an order is both: fields and behaviour on its prototype.',
    line: 5,
    main: [sentOrder],
    clone: [],
    page: [],
    out: [],
  },
  {
    title: 'Four values to send',
    caption:
      'The handler for get returns an order, a Date, a Map and a Buffer. In main they are ordinary Node values.',
    line: 18,
    main: values(),
    clone: [],
    page: [],
    out: [],
  },
  {
    title: 'The page asks',
    caption:
      'The page calls api.get(), which the preload turned into ipcRenderer.invoke. The page is another process: nothing it gets back can be the same object.',
    line: 43,
    main: values(),
    clone: [p('c-ask', "invoke('get')", 'run')],
    page: [],
    out: [],
  },
  {
    title: 'Copied, not shared',
    caption:
      'The reply goes through structured clone, the algorithm postMessage uses. It copies own data fields. Classes, prototypes and methods are not data.',
    line: 44,
    main: values(),
    clone: [p('c-order', 'copy fields', 'run')],
    page: [plain],
    out: upTo(1),
  },
  {
    title: 'The method is gone',
    caption:
      'typeof s.order.total is undefined. The page got a plain object with id and cents. Code that calls order.total() throws in the page, not in main.',
    line: 45,
    main: values(),
    clone: [],
    page: [plain, total],
    out: upTo(2),
  },
  {
    title: 'Some types survive',
    caption:
      'Date and Map are on the clone list, so they arrive as a real Date and a real Map. JSON would have turned both into something else.',
    line: 47,
    main: values(),
    clone: [],
    page: [plain, total, date, map],
    out: upTo(4),
  },
  {
    title: 'Buffer becomes Uint8Array',
    caption:
      'A Buffer is a Node class on top of Uint8Array. The page has no Buffer, so the bytes arrive as the plain typed array underneath.',
    line: 48,
    main: values(),
    clone: [],
    page: arrived,
    out: upTo(5),
  },
  {
    title: 'A function stops the whole reply',
    caption:
      'watch returns an object with a method. Functions cannot be cloned, so the whole reply fails: main logs an error and the page gets a rejection.',
    line: 49,
    main: [p('m-fn', 'onDone()', 'lost')],
    clone: [p('c-fn', 'not cloned', 'lost')],
    page: arrived,
    out: upTo(7),
  },
  {
    title: 'Errors lose their type',
    caption:
      'buy throws a RangeError. The page catches a plain Error whose message has the original inside a sentence. instanceof RangeError and custom fields are lost.',
    line: 52,
    main: [p('m-err', 'RangeError', 'held')],
    clone: [p('c-err', 'message only', 'run')],
    page: [p('p-err', 'Error "…stock"', 'lost')],
    out: upTo(9),
  },
  {
    title: 'Send plain data',
    caption:
      'Design IPC like a network API: plain objects in, plain objects out, and failures as values such as { ok: false, code }. Rebuild classes on the other side if you need them.',
    line: 53,
    main: [p('m-data', '{ ok, code }', 'held')],
    clone: [p('c-data', 'plain data', 'ok')],
    page: [p('p-data', '{ ok, code }', 'ok')],
    out: upTo(9),
  },
]
