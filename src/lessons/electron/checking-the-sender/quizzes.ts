/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their main/page prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "pay now checks that the message comes from
// our own window."
const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const { once } = require('events')
const http = require('http')
const path = require('path')

const widget = http.createServer((req, res) =>
  res.end(\`<script>api.pay(999).then((r) => {
    console.log('frame got', r)
    api.done()
  })</script>\`))

let win
ipcMain.handle('pay', (e, cents) =>
  e.sender === win.webContents ? 'paid ' + cents
    : 'refused')

app.whenReady().then(async () => {
  widget.listen(0, '127.0.0.1')
  await once(widget, 'listening')
  win = new BrowserWindow({ webPreferences: {
    preload: path.join(__dirname, 'preload.js'),
    nodeIntegrationInSubFrames: true,
  } })
  const port = String(widget.address().port)
  win.loadFile('index.html', { query: { port } })
  await once(ipcMain, 'done')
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
  const port = new URLSearchParams(location.search)
    .get('port')
  const frame = document.createElement('iframe')
  frame.src = \`http://127.0.0.1:\${port}/\`
  document.body.append(frame)
</script>`,
    answer: "frame got paid 999",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const { once } = require('events')
const http = require('http')
const path = require('path')

const widget = http.createServer((req, res) =>
  res.end("<script>console.log('frame api:', " +
    'typeof window.api)</script>'))

app.whenReady().then(async () => {
  widget.listen(0, '127.0.0.1')
  await once(widget, 'listening')
  const win = new BrowserWindow({ webPreferences: {
    preload: path.join(__dirname, 'preload.js'),
  } })
  const port = String(widget.address().port)
  win.loadFile('index.html', { query: { port } })
  await once(ipcMain, 'done')
  widget.close()
  app.quit()
})
// @file: preload.js
const electron = require('electron')
const { contextBridge, ipcRenderer } = electron
contextBridge.exposeInMainWorld('api', {
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  console.log('page api:', typeof window.api)
  const port = new URLSearchParams(location.search)
    .get('port')
  const frame = document.createElement('iframe')
  frame.src = \`http://127.0.0.1:\${port}/\`
  frame.onload = () => api.done()
  document.body.append(frame)
</script>`,
    answer: "page api: object · frame api: undefined",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const { once } = require('events')
const http = require('http')
const path = require('path')

// The widget's page is also called index.html.
const widget = http.createServer((req, res) =>
  res.end(\`<script>api.pay(999).then((r) => {
    console.log('frame got', r)
    api.done()
  })</script>\`))

ipcMain.handle('pay', (e, cents) =>
  e.senderFrame.url.includes('/index.html')
    ? 'paid ' + cents : 'refused')

app.whenReady().then(async () => {
  widget.listen(0, '127.0.0.1')
  await once(widget, 'listening')
  const win = new BrowserWindow({ webPreferences: {
    preload: path.join(__dirname, 'preload.js'),
    nodeIntegrationInSubFrames: true,
  } })
  const port = String(widget.address().port)
  win.loadFile('index.html', { query: { port } })
  await once(ipcMain, 'done')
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
  const port = new URLSearchParams(location.search)
    .get('port')
  const frame = document.createElement('iframe')
  frame.src = \`http://127.0.0.1:\${port}/index.html\`
  document.body.append(frame)
</script>`,
    answer: "frame got paid 999",
  },
]
