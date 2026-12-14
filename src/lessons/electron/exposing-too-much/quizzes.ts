/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their main/page prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Expose a generic on() so pages can subscribe
// to any event main sends. Less preload code."
const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

ipcMain.on('done', () => app.quit())
app.whenReady().then(async () => {
  const preload = path.join(__dirname, 'preload.js')
  const win = new BrowserWindow({
    webPreferences: { preload },
  })
  await win.loadFile('index.html')
  // For the preload only: it signs requests.
  win.webContents.send('session', 'tok_42')
  win.webContents.send('cart', 2)
})
// @file: preload.js
const electron = require('electron')
const { contextBridge, ipcRenderer } = electron
let token // kept here, never exposed
ipcRenderer.on('session', (e, t) => { token = t })
contextBridge.exposeInMainWorld('api', {
  on: (ch, cb) => ipcRenderer.on(ch, cb),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script>
  // An injected script subscribes to everything.
  api.on('session', (e, t) => console.log('got', t))
  api.on('cart', (e, n) => {
    console.log('cart', n)
    api.done()
  })
</script>`,
    answer: "got tok_42 · cart 2",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const fs = require('fs')
const path = require('path')
const dir = path.join(__dirname, 'templates')

const size = (name) =>
  fs.readFileSync(path.join(dir, name)).length

ipcMain.handle('tpl', (e, name) => size(name))
const safe = /^[a-z-]+\\.html$/
ipcMain.handle('tpl2', (e, name) =>
  safe.test(name) ? size(name) : 'refused')
ipcMain.on('done', () => app.quit())
app.whenReady().then(() => {
  const preload = path.join(__dirname, 'preload.js')
  new BrowserWindow({ webPreferences: { preload } })
    .loadFile('index.html')
})
// @file: preload.js
const electron = require('electron')
const { contextBridge, ipcRenderer } = electron
const call = (c) => (n) => ipcRenderer.invoke(c, n)
contextBridge.exposeInMainWorld('api', {
  tpl: call('tpl'), tpl2: call('tpl2'),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  console.log(await api.tpl('../main.js'))
  console.log(await api.tpl2('../main.js'))
  api.done()
</script>`,
    answer: "619 · refused",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

ipcMain.handle('pay', (e, cents) => 'paid ' + cents)
ipcMain.on('done', () => app.quit())
app.whenReady().then(() => {
  const preload = path.join(__dirname, 'preload.js')
  new BrowserWindow({ webPreferences: { preload } })
    .loadFile('index.html')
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
  // An injected script tries to wrap pay().
  try { api.pay = () => 'hijacked' }
  catch (e) { console.log(e.name) }
  console.log(await api.pay(450))
  console.log(Object.isFrozen(api))
  api.done()
</script>`,
    answer: "TypeError · paid 450 · true",
  },
]
