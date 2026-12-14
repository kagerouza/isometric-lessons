import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/checking-the-sender`): one
 * hidden window loaded twice, a "third-party widget" served by a local http server on 127.0.0.1 (port 0), output
 * copied verbatim, identical over three runs. pay only returns a string.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const { once } = require('events')
const http = require('http')
const path = require('path')

// A third-party widget the page embeds.
const widget = http.createServer((req, res) =>
  res.end(\`<script>api.pay(999).then((r) => {
    console.log('frame got', r)
    api.done()
  })</script>\`))

let check = false
ipcMain.handle('pay', (e, cents) => {
  const top = e.senderFrame === e.sender.mainFrame
  console.log('pay', cents, top ? 'page' : 'frame')
  if (check && !top) return 'refused'
  return 'paid ' + cents
})

app.whenReady().then(async () => {
  widget.listen(0, '127.0.0.1')
  await once(widget, 'listening')
  const win = new BrowserWindow({ webPreferences: {
    preload: path.join(__dirname, 'preload.js'),
    nodeIntegrationInSubFrames: true,
  } })
  const port = String(widget.address().port)
  for (const c of [false, true]) {
    check = c
    console.log('check:', c)
    win.loadFile('index.html', { query: { port } })
    await once(ipcMain, 'done')
  }
  widget.close()
  app.quit()
})
// @file: preload.js
const electron = require('electron')
const { contextBridge, ipcRenderer } = electron
contextBridge.exposeInMainWorld('api', {
  pay: (cents) => ipcRenderer.invoke('pay', cents),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  console.log('page got', await api.pay(450))
  const port = new URLSearchParams(location.search)
    .get('port')
  const frame = document.createElement('iframe')
  frame.src = \`http://127.0.0.1:\${port}/\`
  document.body.append(frame)
</script>`

/** One plate: main's handler and its check, a message in flight, or a frame in the window. */
export interface Plate {
  id: string
  label: string
  /** run: arriving or checking now · held: at rest · ok: allowed as meant, refused as meant · bad: a frame that got through · off: idle */
  state: 'run' | 'held' | 'ok' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · check: false",
  "main · pay 450 page",
  "page · page got paid 450",
  "main · pay 999 frame",
  "page · frame got paid 999",
  "main · check: true",
  "main · pay 450 page",
  "page · page got paid 450",
  "main · pay 999 frame",
  "page · frame got refused",
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const pay = (s: Plate['state'] = 'held') => p('h-pay', 'pay(cents)', s)
const page = (s: Plate['state'] = 'held') => p('w-page', 'page: api', s)
const frame = (s: Plate['state'] = 'held') => p('w-frame', 'widget: api', s)

export const steps: Step[] = [
  {
    title: 'A widget inside the page',
    caption:
      'The page embeds a third-party widget in an iframe, served from another origin. Here a local server plays the widget; in a real app it’s a help chat or a payment form.',
    line: 8,
    left: [pay()],
    mid: [],
    right: [p('w-page', 'page', 'held'), p('w-frame', 'widget frame', 'held')],
    out: [],
  },
  {
    title: 'The preload runs in every frame',
    caption:
      'nodeIntegrationInSubFrames runs the preload in iframes too, so the widget gets the same api as the page. Someone turned it on to make a frame of their own work.',
    line: 27,
    left: [pay()],
    mid: [],
    right: [page('ok'), frame('bad')],
    out: [],
  },
  {
    title: 'The page pays',
    caption: 'The page calls pay(450). Main’s handler logs who asked, and with no check it pays.',
    line: 48,
    left: [pay('run')],
    mid: [p('m-450', 'pay 450 · page', 'run')],
    right: [page('ok'), frame('bad')],
    out: upTo(3),
  },
  {
    title: 'The widget pays too',
    caption:
      'The widget’s script calls pay(999) on the same channel. It is the same message from main’s side, and it is paid. The widget never needed to pay anything.',
    line: 10,
    left: [pay('run')],
    mid: [p('m-999', 'pay 999 · frame', 'bad')],
    right: [page('ok'), frame('bad')],
    out: upTo(5),
  },
  {
    title: 'Main can see who sent it',
    caption:
      'event.senderFrame is the frame that sent the message, and event.sender.mainFrame is the window’s top page. Comparing them tells the page from anything it embeds.',
    line: 16,
    left: [pay(), p('h-who', 'senderFrame', 'run')],
    mid: [],
    right: [page('ok'), frame('bad')],
    out: upTo(5),
  },
  {
    title: 'Check on',
    caption: 'The window loads again with the check on: pay refuses anything that isn’t the top frame.',
    line: 18,
    left: [pay(), p('h-check', 'top frame?', 'ok')],
    mid: [],
    right: [page('ok'), frame('bad')],
    out: upTo(6),
  },
  {
    title: 'The page still pays',
    caption: 'pay(450) comes from the top frame, so nothing changes for the page.',
    line: 48,
    left: [pay('run'), p('h-check', 'top frame?', 'ok')],
    mid: [p('m-450', 'pay 450 · page', 'run')],
    right: [page('ok'), frame('bad')],
    out: upTo(8),
  },
  {
    title: 'The widget is refused',
    caption:
      'pay(999) arrives from the iframe, and main says no. The widget still has the api, so every handler needs the same check.',
    line: 18,
    left: [pay('run'), p('h-check', 'top frame?', 'ok')],
    mid: [p('m-999', 'pay 999 · frame', 'ok')],
    right: [page('ok'), p('w-frame', 'widget: refused', 'ok')],
    out: upTo(10),
  },
  {
    title: 'Close it at both ends',
    caption:
      'Leave nodeIntegrationInSubFrames off so frames get no api (quiz 2), and keep the sender check in main. Compare frames, or parse the URL and compare its origin; never search the URL as a string (quiz 3).',
    line: 27,
    left: [pay(), p('h-check', 'top frame?', 'ok')],
    mid: [],
    right: [page('ok'), p('w-frame', 'widget: no api', 'ok')],
    out: upTo(10),
  },
]
