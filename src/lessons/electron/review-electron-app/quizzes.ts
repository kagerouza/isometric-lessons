/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Fixes the doc reader: strip ../ so a note
// can't read files outside docs."
const { app } = require('electron')
const fs = require('fs')
const path = require('path')

const docs = path.join(__dirname, 'docs')
const readDoc = (name) => fs.readFileSync(
  path.join(docs, name.replace('../', '')), 'utf8')

app.whenReady().then(() => {
  fs.mkdirSync(docs)
  const intro = path.join(docs, 'intro.md')
  fs.writeFileSync(intro, '# Hi')
  console.log(readDoc('intro.md'))
  try {
    readDoc('../main.js')
  } catch (e) {
    console.log(e.code)
  }
  console.log(readDoc('....//main.js').slice(0, 6))
  app.quit()
})`,
    answer: "# Hi · ENOENT · // PR:",
  },
  {
    code: `const { app, BrowserWindow } = require('electron')

const page = 'data:text/html,<a id=a ' +
  'href="https://example.test/">docs</a>' +
  '<script>a.click()</script>'

app.whenReady().then(() => {
  const win = new BrowserWindow()
  win.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith('file:')) return
    e.preventDefault()
    console.log('blocked:', new URL(url).host)
    setTimeout(() => {
      const now = win.webContents.getURL()
      console.log('still on:', now.slice(0, 5))
      app.quit()
    }, 200)
  })
  win.loadURL(page)
})`,
    answer: "blocked: example.test · still on: data:",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

ipcMain.on('done', () => app.quit())
app.whenReady().then(() => {
  // Defaults: nodeIntegration off,
  // contextIsolation on.
  const preload = path.join(__dirname, 'preload.js')
  new BrowserWindow({ webPreferences: { preload } })
    .loadFile('index.html')
})
// @file: preload.js
const { contextBridge, ipcRenderer } =
  require('electron')
window.ipc = ipcRenderer
contextBridge.exposeInMainWorld('api', {
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script>
  console.log(typeof require, typeof window.ipc)
  console.log(Object.keys(api))
  api.done()
</script>`,
    answer: "undefined undefined · done",
  },
]
