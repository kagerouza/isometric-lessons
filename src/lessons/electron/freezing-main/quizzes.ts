/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their page/main prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "The import handler is async now, so it no
// longer blocks the app."
const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

const rows = JSON.stringify(Array.from(
  { length: 300000 }, (_, i) => ({ id: i })))
let b
ipcMain.handle('import', async () => {
  console.log('import starts')
  b.webContents.send('go')
  let n = 0
  for (let i = 0; i < 5; i++)
    n += JSON.parse(rows).length
  console.log('import done', n)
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
  await a.webContents.executeJavaScript('api.run()')
  await new Promise((r) => setTimeout(r, 100))
  app.quit()
})
// @file: preload.js
const { contextBridge, ipcRenderer } =
  require('electron')
ipcRenderer.on('go', () =>
  ipcRenderer.invoke('ping'))
contextBridge.exposeInMainWorld('api', {
  run: () => ipcRenderer.invoke('import'),
})
// @file: index.html
<p>import</p>`,
    answer: "import starts · import done 1500000 · ping",
  },
  {
    code: `const electron = require('electron')
const { app, utilityProcess } = electron
const path = require('path')

app.whenReady().then(() => {
  const w = utilityProcess.fork(
    path.join(__dirname, 'work.js'))
  w.on('exit', (code) => {
    console.log('worker exit', code)
    setTimeout(() => {
      console.log('main still running')
      app.quit()
    }, 50)
  })
})
// @file: work.js
console.log('parsing')
try { JSON.parse('{ broken') }
catch { process.exit(1) } // the worker dies`,
    answer: "parsing · worker exit 1 · main still running",
  },
  {
    code: `const electron = require('electron')
const { app } = electron

app.whenReady().then(() => {
  let ticks = 0
  const t = setInterval(() => ticks++, 50)
  const end = Date.now() + 300
  while (Date.now() < end) {} // 300 ms of work
  console.log('after work:', ticks)
  setTimeout(() => {
    console.log('a moment later:', ticks)
    clearInterval(t)
    app.quit()
  }, 25)
})`,
    answer: "after work: 0 · a moment later: 1",
  },
]
