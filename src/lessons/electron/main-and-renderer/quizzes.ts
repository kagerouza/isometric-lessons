/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their page/main prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Load the settings file straight from the
// page; it's an Electron app, Node is there."
const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

ipcMain.on('done', () => app.quit())
app.whenReady().then(() => {
  const preload = path.join(__dirname, 'preload.js')
  new BrowserWindow({ webPreferences: { preload } })
    .loadFile('index.html')
})
// @file: preload.js
const { contextBridge, ipcRenderer } =
  require('electron')
contextBridge.exposeInMainWorld('api', {
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script>
  try {
    const fs = require('fs')
    console.log(fs.readFileSync('settings.json'))
  } catch (e) {
    console.log(e.name + ': ' + e.message)
  }
  api.done()
</script>`,
    answer: "ReferenceError: require is not defined",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

const seen = []
ipcMain.on('count', (e, name, n) => {
  seen.push(name + ': ' + n)
  if (seen.length < 2) return
  console.log(seen.sort().join(', '))
  app.quit()
})
app.whenReady().then(() => {
  const preload = path.join(__dirname, 'preload.js')
  for (const name of ['a', 'b']) {
    const w = new BrowserWindow({
      webPreferences: { preload },
    })
    w.loadFile('index.html', { query: { name } })
  }
})
// @file: preload.js
const { contextBridge, ipcRenderer } =
  require('electron')
contextBridge.exposeInMainWorld('api', {
  count: (name, n) =>
    ipcRenderer.send('count', name, n),
})
// @file: index.html
<script>
  const name = location.search.slice(6)
  window.clicks = (window.clicks ?? 0) + 1
  api.count(name, window.clicks)
</script>`,
    answer: "a: 1, b: 1",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

let hellos = 0
let win
ipcMain.on('hello', (e, n) => {
  hellos++
  console.log('page has', n, '| main has', hellos)
  if (hellos === 1) win.webContents.reload()
  else app.quit()
})
app.whenReady().then(() => {
  const preload = path.join(__dirname, 'preload.js')
  win = new BrowserWindow({
    webPreferences: { preload },
  })
  win.loadFile('index.html')
})
// @file: preload.js
const { contextBridge, ipcRenderer } =
  require('electron')
contextBridge.exposeInMainWorld('api', {
  hello: (n) => ipcRenderer.send('hello', n),
})
// @file: index.html
<script>
  window.n = (window.n ?? 0) + 1
  api.hello(window.n)
</script>`,
    answer: "page has 1 | main has 1 · page has 1 | main has 2",
  },
]
