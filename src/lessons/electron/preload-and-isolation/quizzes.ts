/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their page/main prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "The page turns on debug logging by setting
// api.config.debug, and the preload reads it."
const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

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
const config = { debug: false }
contextBridge.exposeInMainWorld('api', {
  config,
  log: (msg) => {
    if (config.debug) console.log('debug:', msg)
    else console.log('preload sees', config.debug)
  },
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script>
  try { api.config.debug = true }
  catch (e) { console.log(e.name) }
  console.log('page sees', api.config.debug)
  api.log('saved order 7')
  api.done()
</script>`,
    answer: "page sees false · preload sees false",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow } = electron
const path = require('path')

app.whenReady().then(async () => {
  const preload = path.join(__dirname, 'preload.js')
  const win = new BrowserWindow({
    webPreferences: { preload },
  })
  await win.loadFile('index.html')
  app.quit()
})
// @file: preload.js
for (const name of ['electron', 'events', 'fs']) {
  try {
    require(name)
    console.log(name, 'ok')
  } catch {
    console.log(name, 'missing')
  }
}
// @file: index.html
<p>hi</p>`,
    answer: "electron ok · events missing · fs missing",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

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
  onTick: (cb) => [1, 2].forEach((n) => cb(n)),
  send: (cb) => ipcRenderer.invoke('x', cb),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  api.onTick((n) => console.log('tick', n))
  try { await api.send(() => {}) }
  catch (e) { console.log(e.message) }
  api.done()
</script>`,
    answer: "tick 1 · tick 2 · An object could not be cloned.",
  },
]
