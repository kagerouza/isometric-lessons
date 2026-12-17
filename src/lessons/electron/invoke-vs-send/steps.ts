import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/invoke-vs-send`): one
 * hidden window, output copied verbatim, identical over three runs. The page awaits each answer before the next
 * call, so main's and the page's lines arrive in a fixed order. Stack frames under main's error line are left out.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

ipcMain.handle('save', (e, id) => {
  console.log('save', id)
  return 'saved ' + id
})
try { ipcMain.handle('save', () => 'again') }
catch (e) { console.log(e.message) }
ipcMain.on('log', (e, msg) => {
  console.log('log', msg)
  e.reply('logged', msg.length)
})
ipcMain.on('start', (e) => {
  e.sender.send('progress', 50)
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
const { contextBridge, ipcRenderer } =
  require('electron')
const call = (ch) => (...args) =>
  ipcRenderer.invoke(ch, ...args)
const tell = (ch) => (...args) =>
  ipcRenderer.send(ch, ...args)
contextBridge.exposeInMainWorld('api', {
  save: call('save'), nope: call('nope'),
  log: tell('log'), start: tell('start'),
  done: tell('done'),
  once: (ch) => new Promise((resolve) =>
    ipcRenderer.once(ch, (e, v) => resolve(v))),
})
// @file: index.html
<script type="module">
  const logged = api.once('logged')
  console.log('send:', api.log('hi'))
  console.log('reply:', await logged)
  console.log('invoke:', await api.save(7))
  try { await api.nope() }
  catch (e) { console.log(e.message) }
  const progress = api.once('progress')
  api.start()
  console.log('progress', await progress)
  api.done()
</script>`

/** One plate: a handler in main, a message on its way, or what the page got back. */
export interface Plate {
  id: string
  label: string
  /** run: crossing now · held: registered in main · ok: answered · lost: refused or failed · off: nothing came back */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · Attempted to register a second handler for 'save'",
  "main · log hi",
  "page · send: undefined",
  "page · reply: 2",
  "main · save 7",
  "page · invoke: saved 7",
  "main · Error occurred in handler for 'nope': [Error: No handler registered for 'nope']",
  "page · Error invoking remote method 'nope': Error: No handler registered for 'nope'",
  "page · progress 50",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const save = p('l-save', "handle 'save'", 'held')
const again = p('l-again', 'save again', 'lost')
const log = p('l-log', "on 'log'", 'held')
const start = p('l-start', "on 'start'", 'held')
const handlers = [save, log, start]
const sent = p('r-send', 'send: undefined', 'off')
const reply = p('r-reply', 'reply: 2', 'ok')
const saved = p('r-save', 'saved 7', 'ok')
const none = p('r-nope', 'no handler', 'lost')
const prog = p('r-prog', 'progress 50', 'ok')

export const steps: Step[] = [
  {
    title: 'A handler that answers',
    caption:
      'ipcMain.handle registers the one function that answers invoke calls on the save channel. Whatever it returns, or the promise it returns, becomes the reply.',
    line: 5,
    left: [save],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Only one per channel',
    caption:
      'A second handle for the same channel throws at once. An invoke has exactly one answer, so it can have only one handler.',
    line: 10,
    left: [save, again],
    mid: [],
    right: [],
    out: upTo(1),
  },
  {
    title: 'Listeners for messages',
    caption:
      'ipcMain.on listens for one-way messages. It is an event: you can add many listeners, and none of them returns anything to the sender.',
    line: 11,
    left: handlers,
    mid: [],
    right: [],
    out: upTo(1),
  },
  {
    title: 'send returns nothing',
    caption:
      'The page calls api.log("hi"), which is ipcRenderer.send. It returns undefined right away: fire and forget. Main gets the message and logs it.',
    line: 44,
    left: handlers,
    mid: [p('m-log', "send 'log'", 'run')],
    right: [sent],
    out: upTo(3),
  },
  {
    title: 'An answer on another channel',
    caption:
      'If a send needs an answer, main must send one back on a separate channel with event.reply, and the page must already be listening for it.',
    line: 45,
    left: handlers,
    mid: [p('m-reply', "reply 'logged'", 'run')],
    right: [sent, reply],
    out: upTo(4),
  },
  {
    title: 'invoke waits for the answer',
    caption:
      'api.save(7) is ipcRenderer.invoke. It returns a promise that resolves with what the handler returned: request and response in one call.',
    line: 46,
    left: handlers,
    mid: [p('m-save', "invoke 'save'", 'run')],
    right: [sent, reply, saved],
    out: upTo(6),
  },
  {
    title: 'No handler, a rejection',
    caption:
      'Nothing handles nope, so main logs an error and the page’s promise rejects. A typo in a channel name fails loudly with invoke; with send it is silently dropped.',
    line: 48,
    left: handlers,
    mid: [p('m-nope', "invoke 'nope'", 'lost')],
    right: [sent, reply, saved, none],
    out: upTo(8),
  },
  {
    title: 'Listen, then ask',
    caption:
      'Before asking main to start, the page subscribes to progress. A message that arrives before anyone listens is gone for good (quiz 1).',
    line: 50,
    left: handlers,
    mid: [p('m-start', "send 'start'", 'run')],
    right: [sent, reply, saved, none],
    out: upTo(8),
  },
  {
    title: 'Main talks first',
    caption:
      'Main pushes a message to the page with webContents.send (here event.sender, the page that asked). This is how main reports progress, updates or menu clicks.',
    line: 16,
    left: handlers,
    mid: [p('m-prog', 'progress 50', 'run')],
    right: [sent, reply, saved, none, prog],
    out: upTo(9),
  },
  {
    title: 'Which one to use',
    caption:
      'Use invoke and handle when the page needs an answer or must know it failed. Use send and on for notices nobody waits for, in either direction.',
    line: 52,
    left: handlers,
    mid: [],
    right: [sent, reply, saved, none, prog],
    out: upTo(9),
  },
]
