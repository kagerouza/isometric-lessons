/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their main/page prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "The handler resolves the path and checks
// it still starts with the ui folder."
const electron = require('electron')
const { app, BrowserWindow } = electron
const { protocol, net } = electron
const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')

protocol.registerSchemesAsPrivileged([{
  scheme: 'app',
  privileges: { standard: true,
    supportFetchAPI: true },
}])
const root = path.join(__dirname, 'ui')
const inside = {
  'as in the PR': (f) => f.startsWith(root),
  'with path.sep': (f) =>
    f.startsWith(root + path.sep),
}
let check

app.whenReady().then(async () => {
  protocol.handle('app', (req) => {
    const p = new URL(req.url).pathname
    const file = path.resolve(root,
      '.' + decodeURIComponent(p))
    if (!check(file) || !fs.existsSync(file))
      return new Response('', { status: 404 })
    return net.fetch(pathToFileURL(file).href)
  })
  const win = new BrowserWindow()
  const wc = win.webContents
  const run = (js) => wc.executeJavaScript(js)
  for (const [name, fn] of Object.entries(inside)) {
    check = fn
    await win.loadURL('app://ui/index.html')
    console.log(name, await run(
      "fetch('/..%2fui-private%2fkey.txt')" +
      '.then((r) => r.status)'))
  }
  app.quit()
})
// @file: ui/index.html
<p>app</p>
// @file: ui-private/key.txt
sk_live_42`,
    answer: "as in the PR 200 · with path.sep 404",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow } = electron
const { protocol, net } = electron
const { pathToFileURL } = require('url')

protocol.registerSchemesAsPrivileged([{
  scheme: 'app',
  privileges: { standard: true,
    supportFetchAPI: true },
}])
const main = pathToFileURL(__filename).href

app.whenReady().then(async () => {
  protocol.handle('app', () =>
    new Response('<p>app</p>', {
      headers: { 'content-type': 'text/html' },
    }))
  const win = new BrowserWindow()
  const wc = win.webContents
  const run = (js) => wc.executeJavaScript(js)
  for (const load of ['file', 'app']) {
    if (load === 'file')
      await win.loadFile('page.html')
    else await win.loadURL('app://ui/index.html')
    const got = await run(\`fetch('\${main}').then(
      (r) => r.status, (e) => e.message)\`)
    console.log(await run('location.origin'), got)
  }
  app.quit()
})
// @file: page.html
<p>app</p>`,
    answer: "file:// 200 · Not allowed to load local resource: file:///<app>/main.js · app://ui Failed to fetch",
  },
  {
    code: `const electron = require('electron')
const { app, BrowserWindow } = electron
const { protocol } = electron

// No registerSchemesAsPrivileged call this time.
app.whenReady().then(async () => {
  protocol.handle('app', (req) => {
    const p = new URL(req.url).pathname
    return p === '/app.css'
      ? new Response('p { color: teal }')
      : new Response('<p>app</p>', {
        headers: { 'content-type': 'text/html' },
      })
  })
  const win = new BrowserWindow()
  const wc = win.webContents
  const run = (js) => wc.executeJavaScript(js)
  await win.loadURL('app://ui/index.html')
  console.log(await run('location.origin'))
  console.log(await run(\`fetch('/app.css').then(
    (r) => r.status, (e) => e.message)\`))
  app.quit()
})`,
    answer: "null · Fetch API cannot load app://ui/app.css. URL scheme \"app\" is not supported. · Failed to fetch",
  },
]
