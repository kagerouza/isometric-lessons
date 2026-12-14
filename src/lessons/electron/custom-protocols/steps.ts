import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/custom-protocols`): one
 * hidden window, output copied verbatim, identical over three runs. The "attack" is the page fetching the sample's own
 * main.js; the console prints only status and length. Main runs the page's fetches with executeJavaScript.
 */
export const code = `const electron = require('electron')
const { app, BrowserWindow } = electron
const { protocol, net } = electron
const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')

protocol.registerSchemesAsPrivileged([{
  scheme: 'app',
  privileges: { standard: true, secure: true,
    supportFetchAPI: true },
}])
const root = path.join(__dirname, 'ui')
const decode = decodeURIComponent
const naive = (p) => path.join(root, decode(p))
function safe(p) {
  const f = path.resolve(root, '.' + decode(p))
  return f.startsWith(root + path.sep) ? f : null
}
let find = naive

app.whenReady().then(async () => {
  protocol.handle('app', (req) => {
    const file = find(new URL(req.url).pathname)
    if (!file || !fs.existsSync(file))
      return new Response('', { status: 404 })
    return net.fetch(pathToFileURL(file).href)
  })
  const win = new BrowserWindow()
  // What any script in the page can do:
  const wc = win.webContents
  const get = (url) => wc.executeJavaScript(
    \`fetch('\${url}').then(async (r) =>
      r.status + ' ' + (await r.text()).length)\`)

  await win.loadFile('ui/index.html')
  console.log('file://', await get('../main.js'))
  for (const f of [naive, safe]) {
    find = f
    await win.loadURL('app://ui/index.html')
    console.log(f.name, await get('/app.css'))
    console.log(f.name, await get('/..%2fmain.js'))
  }
  app.quit()
})
// @file: ui/index.html
<p>app</p>
// @file: ui/app.css
p { color: teal }`

/** One plate: main's scheme and handler, the request in flight, or what the page got back. */
export interface Plate {
  id: string
  label: string
  /** run: happening now · held: at rest · ok: served as meant, refused as meant · bad: a file outside the app's folder · off: idle */
  state: 'run' | 'held' | 'ok' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · file:// 200 1400",
  "main · naive 200 18",
  "main · naive 200 1400",
  "main · safe 200 18",
  "main · safe 404 0",
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const scheme = (s: Plate['state'] = 'held') => p('l-scheme', 'app:// scheme', s)
const naive = (s: Plate['state'] = 'held') => p('l-join', 'naive join', s)
const safe = (s: Plate['state'] = 'held') => p('l-safe', 'inside ui/?', s)
const leaked = p('r-main', 'main.js 1400 B', 'bad')

export const steps: Step[] = [
  {
    title: 'A page from file://',
    caption:
      'The window loads ui/index.html with loadFile, so the page’s address is a file:// URL. Here main runs a fetch in the page, as any script there could.',
    line: 36,
    left: [],
    mid: [p('m-up', 'GET ../main.js', 'run')],
    right: [p('r-file', 'file:// page', 'held')],
    out: [],
  },
  {
    title: 'It reads outside its folder',
    caption:
      'The fetch of ../main.js succeeds. All file:// pages share one origin, and Electron lets them read any file the user can. One XSS bug can read the disk.',
    line: 37,
    left: [],
    mid: [p('m-up', 'GET ../main.js', 'bad')],
    right: [p('r-file', 'file:// page', 'held'), leaked],
    out: upTo(1),
  },
  {
    title: 'An app:// scheme',
    caption:
      'registerSchemesAsPrivileged, called before ready, makes app:// a standard, secure scheme: pages get a real origin (app://ui) and can use fetch.',
    line: 8,
    left: [scheme()],
    mid: [],
    right: [],
    out: upTo(1),
  },
  {
    title: 'A handler serves the folder',
    caption:
      'protocol.handle answers every app:// request. It turns the path into a file under ui/ and serves it with net.fetch. Which files it can reach is now up to this code.',
    line: 23,
    left: [scheme(), naive('run')],
    mid: [],
    right: [p('r-app', 'app://ui page', 'held')],
    out: upTo(1),
  },
  {
    title: 'Its own files work',
    caption: 'The page fetches /app.css and gets it. The naive handler looks right in every normal test.',
    line: 41,
    left: [scheme(), naive()],
    mid: [p('m-css', 'GET /app.css', 'run')],
    right: [p('r-app', 'app://ui page', 'held'), p('r-css', 'app.css 200', 'ok')],
    out: upTo(2),
  },
  {
    title: 'An encoded slash',
    caption:
      'The URL parser leaves %2f alone, so the path is /..%2fmain.js. The handler decodes it to /../main.js before joining, and path.join walks out of ui/.',
    line: 42,
    left: [scheme(), naive('bad')],
    mid: [p('m-esc', '..%2fmain.js', 'bad')],
    right: [p('r-app', 'app://ui page', 'held'), p('r-css', 'app.css 200', 'ok'), leaked],
    out: upTo(3),
  },
  {
    title: 'Resolve, then check',
    caption:
      'safe() resolves the decoded path and checks the result still starts with the ui folder plus a separator. Anything else gets null and a 404.',
    line: 18,
    left: [scheme(), safe('run')],
    mid: [],
    right: [p('r-app', 'app://ui page', 'held')],
    out: upTo(3),
  },
  {
    title: 'The same requests',
    caption:
      'With safe(), /app.css is still served and /..%2fmain.js gets a 404. The page can reach exactly the folder the app ships.',
    line: 42,
    left: [scheme(), safe('ok')],
    mid: [p('m-esc', '..%2fmain.js', 'ok')],
    right: [p('r-app', 'app://ui page', 'held'), p('r-css', 'app.css 200', 'ok'), p('r-404', '..%2f: 404', 'ok')],
    out: upTo(5),
  },
  {
    title: 'Why the separator',
    caption:
      'Without path.sep, a sibling folder such as ui-private starts with "ui" too (quiz 1). Serve the UI from a custom protocol, check paths like this, and send a CSP header with every page.',
    line: 18,
    left: [scheme(), safe('ok')],
    mid: [],
    right: [p('r-app', 'app://ui page', 'ok')],
    out: upTo(5),
  },
]
