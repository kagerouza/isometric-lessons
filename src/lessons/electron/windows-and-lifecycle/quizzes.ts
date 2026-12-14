/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their page/main prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Don't quit when the window closes, so the
// app keeps syncing in the background."
const electron = require('electron')
const { app, BrowserWindow } = electron

app.on('window-all-closed', () => {
  console.log('window-all-closed')
})
app.whenReady().then(async () => {
  const win = new BrowserWindow()
  win.on('closed', () => console.log('closed'))
  await win.loadURL('data:text/html,<p>sync</p>')
  win.close()
  setTimeout(() => {
    const n = BrowserWindow.getAllWindows().length
    console.log('still running, windows:', n)
    app.exit(0) // only the checker gets out
  }, 300)
})`,
    answer: "closed · window-all-closed · still running, windows: 0",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow } = electron

const log = (s) => () => console.log(s)
app.on('before-quit', log('before-quit'))
app.on('will-quit', log('will-quit'))
app.whenReady().then(async () => {
  const win = new BrowserWindow()
  win.on('close', (e) => {
    e.preventDefault()
    console.log('close blocked: unsaved')
  })
  await win.loadURL('data:text/html,<p>draft</p>')
  app.quit() // the user picks Quit from the menu
  setTimeout(() => {
    const n = BrowserWindow.getAllWindows().length
    console.log('windows:', n)
    app.exit(0)
  }, 300)
})`,
    answer: "before-quit · close blocked: unsaved · windows: 1",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow } = electron

app.whenReady().then(async () => {
  const win = new BrowserWindow()
  win.on('close', (e) => {
    e.preventDefault()
    console.log('close blocked: unsaved')
  })
  win.on('closed', () => console.log('closed'))
  await win.loadURL('data:text/html,<p>draft</p>')
  win.destroy() // a "force close" button
  setTimeout(() => app.quit(), 100)
})`,
    answer: "closed",
  },
]
