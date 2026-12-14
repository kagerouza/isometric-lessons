import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/freezing-main`): two hidden
 * windows, output copied verbatim, identical over three runs. The report is 300 ms of busy work; the sample proves the
 * freeze by the order of the lines (when window b's ping is answered), not by timings. Clicking a's button is
 * simulated with executeJavaScript.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const { utilityProcess } = electron
const path = require('path')

const work = path.join(__dirname, 'work.js')
const busy = (ms) => {
  const end = Date.now() + ms
  while (Date.now() < end) {} // a big report
}
let b
let inWorker = false
ipcMain.handle('report', () => {
  console.log('report starts')
  b.webContents.send('go') // window b pings now
  if (!inWorker) {
    busy(300)
    return console.log('report done')
  }
  const w = utilityProcess.fork(work)
  return new Promise((done) => w.once('message',
    (m) => done(console.log(m))))
})
ipcMain.handle('ping', () => console.log('ping'))

app.whenReady().then(async () => {
  const preload = path.join(__dirname, 'preload.js')
  const open = () => new BrowserWindow({
    webPreferences: { preload } })
  const a = open()
  b = open()
  await b.loadFile('index.html')
  await a.loadFile('index.html')
  const click = () => a.webContents
    .executeJavaScript('api.report()')
  await click()
  await new Promise((r) => setTimeout(r, 100))
  console.log('--- now in a utility process')
  inWorker = true
  await click()
  app.quit()
})
// @file: work.js
const end = Date.now() + 300
while (Date.now() < end) {}
process.parentPort.postMessage('report done')
// @file: preload.js
const { contextBridge, ipcRenderer } =
  require('electron')
ipcRenderer.on('go', () =>
  ipcRenderer.invoke('ping'))
contextBridge.exposeInMainWorld('api', {
  report: () => ipcRenderer.invoke('report'),
})
// @file: index.html
<p>orders</p>`

/** One plate: work in main or in a utility process, a message waiting, or a window. */
export interface Plate {
  id: string
  label: string
  /** run: running now · held: waiting · ok: answered in time · lost: stuck or answered late · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · report starts",
  "main · report done",
  "main · ping",
  "main · --- now in a utility process",
  "main · report starts",
  "main · ping",
  "main · report done",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const winA = (s: Plate['state'] = 'off', label = 'a: report') => p('r-a', label, s)
const winB = (s: Plate['state'] = 'off', label = 'b: idle') => p('r-b', label, s)

export const steps: Step[] = [
  {
    title: 'Synchronous work',
    caption:
      'busy() stands in for a big report: a loop that never yields, like parsing a large file or resizing images with synchronous calls.',
    line: 9,
    left: [p('l-busy', 'busy(300)', 'held')],
    mid: [],
    right: [winA(), winB()],
    out: [],
  },
  {
    title: 'Window a asks for the report',
    caption:
      'Window a invokes report. The handler logs, then tells window b to ping main, as if the user clicked in the other window at that moment.',
    line: 15,
    left: [p('l-report', 'report', 'run')],
    mid: [p('m-go', 'go → b', 'run')],
    right: [winA('run', 'a: waiting'), winB('run', 'b: ping')],
    out: upTo(1),
  },
  {
    title: 'Main is stuck',
    caption:
      'busy(300) runs on main’s only thread. b’s ping has arrived, but main can’t run its handler, or anything else, until the loop ends.',
    line: 17,
    left: [p('l-report', 'busy loop', 'run')],
    mid: [p('m-ping', 'ping waits', 'lost')],
    right: [winA('held', 'a: waiting'), winB('lost', 'b: no answer')],
    out: upTo(1),
  },
  {
    title: 'Done, finally',
    caption:
      'The report finishes and main is free again. Every window’s requests, menu clicks and resizes queued up behind it the whole time.',
    line: 18,
    left: [p('l-report', 'report done', 'ok')],
    mid: [p('m-ping', 'ping waits', 'lost')],
    right: [winA('ok', 'a: done'), winB('lost', 'b: no answer')],
    out: upTo(2),
  },
  {
    title: 'The ping, late',
    caption:
      'Only now does main answer b’s ping. On screen, b froze for the whole report though it had nothing to do with it. On macOS that’s the spinning beach ball.',
    line: 24,
    left: [],
    mid: [p('m-ping', 'ping', 'held')],
    right: [winA('ok', 'a: done'), winB('lost', 'b: late')],
    out: upTo(3),
  },
  {
    title: 'Same click, other process',
    caption: 'The second run moves the work out of main: the handler forks a utility process and waits for its message.',
    line: 39,
    left: [],
    mid: [],
    right: [winA(), winB()],
    out: upTo(4),
  },
  {
    title: 'A utility process',
    caption:
      'utilityProcess.fork starts a Node process of its own, with its own thread. The handler returns a promise and main goes back to its event loop.',
    line: 20,
    left: [p('l-report', 'fork work.js', 'run'), p('l-util', 'utility: busy', 'run')],
    mid: [p('m-go', 'go → b', 'run')],
    right: [winA('held', 'a: waiting'), winB('run', 'b: ping')],
    out: upTo(5),
  },
  {
    title: 'b is answered at once',
    caption:
      'While the utility process loops, main answers b’s ping right away. The app stays responsive; only a is waiting, for its own report.',
    line: 24,
    left: [p('l-report', 'main: free', 'ok'), p('l-util', 'utility: busy', 'run')],
    mid: [p('m-ping', 'ping', 'ok')],
    right: [winA('held', 'a: waiting'), winB('ok', 'b: answered')],
    out: upTo(6),
  },
  {
    title: 'The result comes back',
    caption:
      'work.js posts its result over parentPort; the handler’s promise resolves and a gets its reply. Same order of work, nobody else waited.',
    line: 46,
    left: [p('l-report', 'main: free', 'ok'), p('l-util', 'report done', 'ok')],
    mid: [p('m-done', 'report done', 'run')],
    right: [winA('ok', 'a: done'), winB('ok', 'b: answered')],
    out: upTo(7),
  },
  {
    title: 'Main stays light',
    caption:
      'Main should only coordinate: create windows, route messages, start work elsewhere. Anything that takes more than a few milliseconds belongs in a utility process.',
    line: 41,
    left: [p('l-report', 'main: free', 'ok')],
    mid: [],
    right: [winA('ok', 'a: done'), winB('ok', 'b: answered')],
    out: upTo(7),
  },
]
