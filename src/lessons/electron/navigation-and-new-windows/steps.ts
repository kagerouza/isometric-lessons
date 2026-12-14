import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/navigation-and-new-windows`):
 * hidden windows, output copied verbatim, identical over three runs. The "evil site" is a local http server on
 * 127.0.0.1 inside the sample. Main runs the page's actions with executeJavaScript so they happen in a fixed order.
 */
export const code = `const { app, BrowserWindow } = require('electron')
const { once } = require('events')
const http = require('http')

// A site the app must never show.
const evil = http.createServer((req, res) => {
  console.log('server got', req.url)
  res.end('<p>Please sign in again</p>')
})

function guard(wc) {
  wc.on('will-navigate', (e, url) => {
    e.preventDefault()
    console.log('blocked', new URL(url).pathname)
  })
  wc.setWindowOpenHandler(({ url }) => {
    console.log('denied', new URL(url).pathname)
    return { action: 'deny' }
  })
}

async function run(base, guarded) {
  console.log('guarded:', guarded)
  const win = new BrowserWindow()
  const wc = win.webContents
  await win.loadURL('data:text/html,<p>app</p>')
  if (guarded) guard(wc)
  const said = (m) => () => console.log(m)
  wc.on('did-create-window', said('popup opened'))
  // What an injected script or a bad link does:
  const page = (js) =>
    wc.executeJavaScript(js + '; 0')
  const hit = () =>
    guarded || once(evil, 'request')
  let got = hit()
  await page(\`window.open('\${base}/popup')\`)
  await got
  got = hit()
  const nav = once(wc, 'will-navigate')
  page(\`location.href = '\${base}/login'\`)
  await nav
  await got
}

app.whenReady().then(async () => {
  evil.listen(0, '127.0.0.1')
  await once(evil, 'listening')
  const { port } = evil.address()
  const base = \`http://127.0.0.1:\${port}\`
  await run(base, false)
  await run(base, true)
  evil.close()
  app.quit()
})`

/** One plate: a guard in main, something the page tries, or what a window shows. */
export interface Plate {
  id: string
  label: string
  /** run: happening now · held: at rest · ok: blocked, the app's own page · bad: the attacker's page shown · off: idle */
  state: 'run' | 'held' | 'ok' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · guarded: false",
  "main · popup opened",
  "main · server got /popup",
  "main · server got /login",
  "main · guarded: true",
  "main · denied /popup",
  "main · blocked /login",
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const guards = (nav: Plate['state'] = 'held', open: Plate['state'] = 'held') => [
  p('g-nav', 'will-navigate', nav),
  p('g-open', 'open handler', open),
]
const appPage = (s: Plate['state'] = 'held') => p('w-app', 'app page', s)

export const steps: Step[] = [
  {
    title: 'A site the app must never show',
    caption:
      'A local server plays an attacker’s site with a fake sign-in page. The app window shows the app’s own page and has no guards yet.',
    line: 6,
    left: [],
    mid: [],
    right: [appPage()],
    out: [],
  },
  {
    title: 'window.open',
    caption:
      'A link with target=_blank or an injected script calls window.open. Electron opens a real new window and the server serves it: the app now has a window showing someone else’s page.',
    line: 36,
    left: [],
    mid: [p('t-open', 'open /popup', 'run')],
    right: [appPage(), p('w-pop', 'popup: evil', 'bad')],
    out: upTo(3),
  },
  {
    title: 'The window itself navigates',
    caption:
      'Setting location.href takes the app’s own window to the attacker’s sign-in page. No address bar shows the change, so the user sees the app asking for a password.',
    line: 40,
    left: [],
    mid: [p('t-nav', 'go /login', 'run')],
    right: [p('w-app', 'app → /login', 'bad'), p('w-pop', 'popup: evil', 'bad')],
    out: upTo(4),
  },
  {
    title: 'Two guards',
    caption:
      'The second window gets two guards before any page script runs: will-navigate for the window itself and setWindowOpenHandler for new windows.',
    line: 11,
    left: guards(),
    mid: [],
    right: [appPage()],
    out: upTo(5),
  },
  {
    title: 'New window denied',
    caption:
      'window.open now asks main first. The handler logs the URL and returns { action: \'deny\' }: no window, and no request reaches the server.',
    line: 17,
    left: guards('held', 'run'),
    mid: [p('t-open', 'open /popup', 'ok')],
    right: [appPage('ok')],
    out: upTo(6),
  },
  {
    title: 'Navigation blocked',
    caption:
      'will-navigate fires before the window leaves its page. preventDefault() stops it, so the window keeps showing the app and the server never hears about /login.',
    line: 14,
    left: guards('run'),
    mid: [p('t-nav', 'go /login', 'ok')],
    right: [appPage('ok')],
    out: upTo(7),
  },
  {
    title: 'Allow only what the app needs',
    caption:
      'This guard blocks everything. A real app compares a parsed URL with a short allowlist (quiz 2), and also watches will-redirect, because a redirect from an allowed page doesn’t fire will-navigate (quiz 3).',
    line: 12,
    left: guards('ok', 'ok'),
    mid: [],
    right: [appPage('ok')],
    out: upTo(7),
  },
  {
    title: 'Links out, checked',
    caption:
      'For links the user should open in their browser, call shell.openExternal from the open handler, but only for https URLs you expect. It hands any scheme to the operating system (quiz 1).',
    line: 18,
    left: guards('ok', 'ok'),
    mid: [p('t-ext', 'https only', 'ok')],
    right: [appPage('ok')],
    out: upTo(7),
  },
]
