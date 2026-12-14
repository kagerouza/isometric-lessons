/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "The handler returns the User model as is,
// so the page can show user.fullName."
const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

class User {
  constructor(first, last) {
    this.first = first
    this.last = last
  }
  get fullName() {
    return this.first + ' ' + this.last
  }
}
ipcMain.handle('me', () => new User('Ana', 'Diaz'))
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
  me: () => ipcRenderer.invoke('me'),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  const user = await api.me()
  console.log('hello,', user.fullName)
  api.done()
</script>`,
    answer: "hello, undefined",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

ipcMain.handle('buy', () => {
  const err = new Error('out of stock')
  err.code = 'E_STOCK'
  throw err
})
ipcMain.handle('buy2', () =>
  ({ ok: false, code: 'E_STOCK' }))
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
  buy: () => ipcRenderer.invoke('buy'),
  buy2: () => ipcRenderer.invoke('buy2'),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  try { await api.buy() }
  catch (e) { console.log('code:', e.code) }
  const r = await api.buy2()
  console.log('code:', r.code)
  api.done()
</script>`,
    answer: "Error occurred in handler for 'buy': Error: out of stock · code: undefined · code: E_STOCK",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow, ipcMain } = electron
const path = require('path')

const cart = { items: new Set(['tea', 'cake']) }
cart.self = cart
cart.note = undefined
ipcMain.handle('cart', () => cart)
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
  cart: () => ipcRenderer.invoke('cart'),
  done: () => ipcRenderer.send('done'),
})
// @file: index.html
<script type="module">
  const c = await api.cart()
  console.log(c.self === c, c.items.size)
  console.log('note' in c)
  api.done()
</script>`,
    answer: "true 2 · true",
  },
]
