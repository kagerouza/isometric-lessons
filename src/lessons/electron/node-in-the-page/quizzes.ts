/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their main/page prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "nodeIntegration: true is fine here, because
// contextIsolation stays on (the default)."
const { app, BrowserWindow } = require('electron')
const path = require('path')

app.whenReady().then(async () => {
  const preload = path.join(__dirname, 'preload.js')
  const win = new BrowserWindow({ webPreferences: {
    nodeIntegration: true, preload,
  } })
  const wc = win.webContents
  let n = 0
  const both = new Promise((done) => {
    const count = () => ++n > 1 && done()
    wc.on('console-message', count)
  })
  await win.loadFile('index.html')
  await both
  app.quit()
})
// @file: preload.js
console.log('preload: fs', typeof require('fs'))
// @file: index.html
<script>
  console.log('page:', typeof require,
    typeof process)
</script>`,
    answer: "preload: fs object · page: undefined undefined",
  },
  {
    code: `const { app, BrowserWindow } = require('electron')
const path = require('path')
const { once } = require('events')

app.whenReady().then(async () => {
  const preload = path.join(__dirname, 'preload.js')
  const win = new BrowserWindow({
    webPreferences: { preload },
  })
  const wc = win.webContents
  const logged = once(wc, 'console-message')
  await win.loadFile('index.html')
  await logged
  app.quit()
})
// @file: preload.js
let fs
try { fs = typeof require('fs') }
catch (e) { fs = e.message }
console.log(typeof require, '·', fs)
// @file: index.html
<p>hi</p>`,
    answer: "function · module not found: fs",
  },
  {
    code: `const { app, BrowserWindow } = require('electron')

const comment = '<img src=x onerror="alert(1)">'
app.whenReady().then(async () => {
  const win = new BrowserWindow({ webPreferences: {
    nodeIntegration: true, contextIsolation: false,
  } })
  await win.loadFile('index.html', {
    query: { c: comment },
  })
  const n = await win.webContents.executeJavaScript(
    'document.querySelectorAll("img").length')
  console.log('images in the page:', n)
  app.quit()
})
// @file: index.html
<p id="comment"></p>
<script>
  const q = new URLSearchParams(location.search)
  const el = document.getElementById('comment')
  el.textContent = q.get('c')
</script>`,
    answer: "images in the page: 0",
  },
]
