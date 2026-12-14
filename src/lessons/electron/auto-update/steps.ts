import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/auto-update`), output copied
 * verbatim, identical over three runs. The sample models an updater such as electron-updater: the update server is a
 * local http server on 127.0.0.1 serving a feed (latest.json) and a 64 KB "installer" whose first download is cut off
 * after 30,000 bytes. Nothing is installed: the last line says what would happen on quit.
 */
export const code = `const { app } = require('electron')
const http = require('http')
const crypto = require('crypto')

const hash = (buf) => crypto.createHash('sha512')
  .update(buf).digest('base64')
const current = '1.4.0'
const build = Buffer.alloc(65536, 'v1.5.0')
const feed = { version: '1.5.0', sha: hash(build) }

// The update server: the first download dies.
let drops = 1
const server = http.createServer((req, res) => {
  if (req.url === '/latest.json')
    return res.end(JSON.stringify(feed))
  res.writeHead(200, { 'content-length': 65536 })
  res.write(build.subarray(0, 30000))
  if (drops-- > 0) return res.destroy()
  res.end(build.subarray(30000))
})

let state = 'idle'
const go = (s) => console.log((state = s))
async function check(url) {
  go('checking')
  const res = await fetch(url + '/latest.json')
  const info = await res.json()
  if (info.version === current) return go('idle')
  go('downloading ' + info.version)
  try {
    const dl = await fetch(url + '/setup.exe')
    const file = Buffer.from(await dl.bytes())
    if (hash(file) !== info.sha) throw Error('sha')
    go('downloaded')
  } catch (e) {
    go('failed: ' + e.message)
    go('idle')
  }
}

const start = async () => {
  const { port } = server.address()
  const url = \`http://127.0.0.1:\${port}\`
  await check(url)
  await check(url) // the retry, later
  const ready = state === 'downloaded'
  console.log('on quit:', ready ? 'install' : 'no')
  server.close()
  app.quit()
}
app.whenReady()
  .then(() => server.listen(0, '127.0.0.1', start))`

/** One plate in the scene: the app, the updater's state, or what the server offers. */
export interface Plate {
  id: string
  label: string
  /** run: the updater's state now · held: published or running · ok: verified, ready · lost: failed · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · checking",
  "main · downloading 1.5.0",
  "main · failed: fetch failed",
  "main · idle",
  "main · checking",
  "main · downloading 1.5.0",
  "main · downloaded",
  "main · on quit: install",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const app = (label = 'app 1.4.0', state: Plate['state'] = 'held') => p('a-app', label, state)
const st = (label: string, state: Plate['state'] = 'run') => p('u-state', label, state)
const server = (file: Plate = p('s-file', 'setup.exe', 'held')) => [
  p('s-feed', 'latest.json', 'held'),
  p('s-ver', 'version 1.5.0', 'held'),
  file,
]

export const steps: Step[] = [
  {
    title: 'A feed and a file',
    caption:
      'The update server publishes a small feed, latest.json, with the new version and the sha512 hash of its installer, and the installer itself.',
    line: 9,
    left: [app()],
    mid: [st('idle', 'off')],
    right: server(),
    out: [],
  },
  {
    title: 'checking',
    caption:
      'The updater asks for the feed. It holds one state at a time: idle, checking, downloading, downloaded. Everything else follows from that.',
    line: 25,
    left: [app()],
    mid: [st('checking')],
    right: server(),
    out: upTo(1),
  },
  {
    title: 'Newer, so download',
    caption:
      'The feed says 1.5.0 and the app is 1.4.0, so the updater starts downloading. The app keeps running the old version meanwhile.',
    line: 29,
    left: [app()],
    mid: [st('downloading')],
    right: server(p('s-file', 'setup.exe', 'run')),
    out: upTo(2),
  },
  {
    title: 'The connection drops',
    caption:
      'The server cuts the first download off after 30,000 of 65,536 bytes, like a laptop closing its lid on a train. The fetch fails.',
    line: 36,
    left: [app()],
    mid: [st('failed', 'lost')],
    right: server(p('s-file', '30000/65536 B', 'lost')),
    out: upTo(3),
  },
  {
    title: 'Back to idle',
    caption:
      'A failed download leaves nothing behind to install. The state goes back to idle and the app still runs 1.4.0, as if nothing happened.',
    line: 37,
    left: [app()],
    mid: [st('idle', 'off')],
    right: server(),
    out: upTo(4),
  },
  {
    title: 'Try again later',
    caption:
      'The next check, an hour later or at the next start, finds the same version and downloads it again, this time completely.',
    line: 45,
    left: [app()],
    mid: [st('downloading')],
    right: server(p('s-file', 'setup.exe', 'run')),
    out: upTo(6),
  },
  {
    title: 'Check the hash',
    caption:
      'The updater hashes the file and compares it with the feed’s sha512. A cut, corrupt or swapped file fails here and is never installed.',
    line: 33,
    left: [app()],
    mid: [st('sha512 ok', 'ok')],
    right: server(p('s-file', 'setup.exe', 'ok')),
    out: upTo(6),
  },
  {
    title: 'downloaded',
    caption:
      'The verified installer waits. Most apps don’t restart on the user: they install on the next quit, or offer a restart button.',
    line: 34,
    left: [app()],
    mid: [st('downloaded', 'ok')],
    right: server(p('s-file', 'setup.exe', 'ok')),
    out: upTo(7),
  },
  {
    title: 'Install on quit',
    caption:
      'Only the downloaded state installs. If the user quits halfway through a download, the state is still downloading and nothing is installed.',
    line: 47,
    left: [app('app 1.5.0', 'ok')],
    mid: [st('install', 'ok')],
    right: server(p('s-file', 'setup.exe', 'ok')),
    out: upTo(8),
  },
]
