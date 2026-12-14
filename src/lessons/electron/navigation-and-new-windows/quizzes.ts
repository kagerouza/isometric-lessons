/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their main/page prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Links that open a new window now go to the
// user's browser instead."
const { app, BrowserWindow } = require('electron')

// Stand-in for shell.openExternal: it only logs.
const openExternal = (u) => console.log('opens', u)

app.whenReady().then(async () => {
  const win = new BrowserWindow()
  const wc = win.webContents
  wc.setWindowOpenHandler(({ url }) => {
    openExternal(url)
    return { action: 'deny' }
  })
  await win.loadFile('index.html')
  for (const url of [
    'https://docs.example.com/help',
    'file:///home/ana/run.sh',
    'smb://192.0.2.1/share',
  ]) await wc.executeJavaScript(\`open('\${url}'); 0\`)
  app.quit()
})
// @file: index.html
<p>app</p>`,
    answer: "opens https://docs.example.com/help · opens file:///home/ana/run.sh · opens smb://192.0.2.1/share",
  },
  {
    code: `const { app } = require('electron')

const HOSTS = new Set(['docs.example.com'])
function allowed(url) {
  const u = new URL(url)
  return u.protocol === 'https:' &&
    HOSTS.has(u.hostname)
}

app.whenReady().then(() => {
  for (const url of [
    'https://docs.example.com/help',
    'https://docs.example.com.evil.test/',
    'https://docs.example.com@evil.test/',
    'http://docs.example.com/help',
  ]) console.log(allowed(url))
  app.quit()
})`,
    answer: "true · false · false · false",
  },
  {
    code: `const { app, BrowserWindow } = require('electron')
const { once } = require('events')
const http = require('http')

const site = http.createServer((req, res) => {
  console.log('server got', req.url)
  if (req.url === '/ok') {
    res.writeHead(302, { location: '/evil' })
  }
  res.end('<p>page</p>')
})

app.whenReady().then(async () => {
  site.listen(0, '127.0.0.1')
  await once(site, 'listening')
  const { port } = site.address()
  const win = new BrowserWindow()
  const wc = win.webContents
  wc.on('will-navigate', (e, url) => {
    const path = new URL(url).pathname
    if (path !== '/ok') e.preventDefault()
  })
  await win.loadURL('data:text/html,<p>app</p>')
  const done = once(wc, 'did-finish-load')
  wc.executeJavaScript(
    \`location.href = 'http://127.0.0.1:\${port}/ok'\`)
  await done
  const now = new URL(wc.getURL()).pathname
  console.log('now at', now)
  site.close()
  app.quit()
})`,
    answer: "server got /ok · server got /evil · now at /evil",
  },
]
