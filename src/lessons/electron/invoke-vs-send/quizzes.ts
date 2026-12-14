/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their page/main prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Main sends the user's settings as soon as
// the page has loaded. No need for a round trip."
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
  const settings = { theme: 'dark' }
  win.webContents.send('settings', settings)
})
// @file: preload.js
const { contextBridge, ipcRenderer } =
  require('electron')
contextBridge.exposeInMainWorld('api', {
  onSettings: (cb) =>
    ipcRenderer.on('settings', (e, s) => cb(s)),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  const wait = (ms) =>
    new Promise((r) => setTimeout(r, ms))
  await wait(100) // the app's own startup work
  let got = 'nothing'
  api.onSettings((s) => (got = s.theme))
  await wait(200)
  console.log('theme:', got)
  api.done()
</script>`,
    answer: "theme: nothing",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

const say = (who) => (e, m) => console.log(who, m)
ipcMain.on('log', say('first'))
ipcMain.on('log', say('second'))
ipcMain.handle('get', () => 'first')
try { ipcMain.handle('get', () => 'second') }
catch (e) { console.log('handle: second refused') }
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
contextBridge.exposeInMainWorld('api', {
  log: (m) => ipcRenderer.send('log', m),
  get: () => ipcRenderer.invoke('get'),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  api.log('hi')
  console.log('get:', await api.get())
  api.done()
</script>`,
    answer: "handle: second refused · first hi · second hi · get: first",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

ipcMain.on('note', (e, m) => console.log('note', m))
ipcMain.handle('slow', async (e, m) => {
  console.log('slow starts', m)
  await new Promise((r) => setTimeout(r, 50))
  console.log('slow ends', m)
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
contextBridge.exposeInMainWorld('api', {
  note: (m) => ipcRenderer.send('note', m),
  slow: (m) => ipcRenderer.invoke('slow', m),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  api.note('a')
  const p = api.slow('b')
  api.note('c')
  await p
  api.done()
</script>`,
    answer: "note a · slow starts b · note c · slow ends b",
  },
]
