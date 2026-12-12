/**
 * Run a web-platform sample for real and print what a lesson may show.
 *
 *   node scripts/check-web.mjs sample.html|sample.js|sample.mjs [--width 800] [--height 600]
 *
 * Three kinds of sample:
 *   - sample.html  is served over http://localhost:<port>/ (not file://, so workers, service workers, cookies and
 *                  fetch behave as on a real site) and opened in headless Edge. Prints the page console as
 *                  `log · …` and uncaught errors as `error · …`. Extra same-origin files can live inside the page as
 *                  <script type="text/plain" data-file="sw.js">…</script>: the server serves each at /<name>
 *                  (JavaScript MIME type for .js/.mjs).
 *   - sample.js that never prints an `open <url>` line is plain Node: stdout as is, stderr as `stderr · …`.
 *   - sample.js that prints `open http://…` (usually after listening on port 0) is a server plus a browser page:
 *                  headless Edge opens that URL. Node's other stdout lines print as `server · …`, the page console as
 *                  `browser · …`, page errors as `error · …`, interleaved in the order they arrived.
 * A page whose HTML mentions `done()` runs until it calls it (up to 20 s); any other page ends 600 ms after load plus
 * two animation frames. The browser's favicon request is blocked, so it never shows up in server logs. The viewport is 800 × 600 at DPR 1. Set BROWSER=<path> to use another Chromium-based browser.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import WebSocket from 'ws'

const args = process.argv.slice(2)
const file = args.find((a) => !a.startsWith('--') && !/^\d+$/.test(a))
const num = (flag, d) => {
  const i = args.indexOf(flag)
  return i >= 0 ? Number(args[i + 1]) : d
}
const width = num('--width', 800)
const height = num('--height', 600)
if (!file) {
  console.error('usage: node scripts/check-web.mjs <sample.html|sample.js> [--width n] [--height n]')
  process.exit(1)
}
const path = resolve(file)
const out = []
const cleanups = []

let url
let mode
if (/\.html?$/.test(path)) {
  mode = 'html'
  const html = readFileSync(path, 'utf8')
  const extra = new Map()
  for (const m of html.matchAll(/<script type="text\/plain" data-file="([^"]+)">([\s\S]*?)<\/script>/g)) extra.set(`/${m[1]}`, m[2])
  const server = createServer((req, res) => {
    const p = new URL(req.url, 'http://x').pathname
    if (p === '/' || p === `/${basename(path)}`) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      return res.end(html)
    }
    if (extra.has(p)) {
      res.writeHead(200, { 'content-type': /\.m?js$/.test(p) ? 'text/javascript' : 'text/plain' })
      return res.end(extra.get(p))
    }
    res.writeHead(404).end()
  })
  await new Promise((ok) => server.listen(0, 'localhost', ok))
  url = `http://localhost:${server.address().port}/`
  cleanups.push(() => server.close())
} else {
  const child = spawn(process.execPath, [path], { cwd: dirname(path), stdio: ['ignore', 'pipe', 'pipe'] })
  cleanups.push(() => child.kill())
  let buf = ''
  let errBuf = ''
  const lines = []
  child.stderr.on('data', (d) => {
    errBuf += d
    let i
    while ((i = errBuf.indexOf('\n')) >= 0) {
      lines.push({ err: true, text: errBuf.slice(0, i).replace(/\r$/, '') })
      errBuf = errBuf.slice(i + 1)
    }
  })
  const exited = new Promise((ok) => child.once('exit', ok))
  url = await new Promise((ok) => {
    child.stdout.on('data', (d) => {
      buf += d
      let i
      while ((i = buf.indexOf('\n')) >= 0) {
        const text = buf.slice(0, i).replace(/\r$/, '')
        buf = buf.slice(i + 1)
        const m = text.match(/^open (https?:\/\/\S+)/)
        if (m && !mode) {
          mode = 'server'
          for (const l of lines) out.push(l.err ? `stderr · ${l.text}` : `server · ${l.text}`)
          lines.length = 0
          ok(m[1])
        } else if (mode === 'server') out.push(`server · ${text}`)
        else lines.push({ text })
      }
    })
    exited.then(() => {
      if (mode) return
      mode = 'node'
      if (buf) lines.push({ text: buf.replace(/\r?\n$/, '') })
      if (errBuf.trim()) lines.push({ err: true, text: errBuf.trim() })
      ok(null)
    })
  })
  if (mode === 'node') {
    for (const l of lines) console.log(l.err ? `stderr · ${l.text}` : l.text)
    process.exit(0)
  }
  child.stderr.on('data', () => {
    // After the page opens, stderr lines join the stream in arrival order.
    for (const l of lines.splice(0)) out.push(l.err ? `stderr · ${l.text}` : `server · ${l.text}`)
  })
}

const candidates = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean)
const browserPath = candidates.find((p) => existsSync(p))
if (!browserPath) {
  console.error('no Chromium-based browser found; set BROWSER=<path>')
  process.exit(1)
}

const profile = mkdtempSync(join(tmpdir(), 'check-web-'))
const proc = spawn(
  browserPath,
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
)
const wsUrl = await new Promise((ok, fail) => {
  let buf = ''
  const timer = setTimeout(() => fail(new Error('browser did not start')), 15000)
  proc.stderr.on('data', (d) => {
    buf += d
    const m = buf.match(/DevTools listening on (ws:\/\/\S+)/)
    if (m) {
      clearTimeout(timer)
      ok(m[1])
    }
  })
})

const ws = new WebSocket(wsUrl, { perMessageDeflate: false })
await new Promise((ok) => ws.once('open', ok))
let seq = 0
const pending = new Map()
const listeners = []
ws.on('message', (raw) => {
  const msg = JSON.parse(raw)
  if (msg.id && pending.has(msg.id)) {
    const { ok, fail } = pending.get(msg.id)
    pending.delete(msg.id)
    msg.error ? fail(new Error(msg.error.message)) : ok(msg.result)
  } else if (msg.method) {
    for (const l of listeners) l(msg)
  }
})
const send = (method, params = {}, sessionId) =>
  new Promise((ok, fail) => {
    const id = ++seq
    pending.set(id, { ok, fail })
    ws.send(JSON.stringify({ id, method, params, sessionId }))
  })

const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
const page = (m, p) => send(m, p, sessionId)

const prefix = mode === 'html' ? 'log' : 'browser'
let finished
const done = new Promise((ok) => (finished = ok))
const fmt = (a) => {
  if (a.type === 'string') return a.value
  if (a.type === 'undefined') return 'undefined'
  if ('value' in a) return JSON.stringify(a.value)
  return a.description ?? a.type
}
listeners.push((msg) => {
  if (msg.sessionId !== sessionId) return
  if (msg.method === 'Runtime.consoleAPICalled') {
    const text = msg.params.args.map(fmt).join(' ')
    if (text === '__done__') return finished()
    const kind = msg.params.type === 'log' || msg.params.type === 'info' ? prefix : msg.params.type
    out.push(`${kind} · ${text}`)
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails
    out.push(`error · ${d.exception?.description?.split('\n')[0] ?? d.text}`)
  }
  if (msg.method === 'Page.loadEventFired') {
    setTimeout(async () => {
      const { result } = await page('Runtime.evaluate', {
        expression: "document.documentElement.outerHTML.includes('done()')",
        returnByValue: true,
      })
      if (result.value) return
      await page('Runtime.evaluate', {
        expression: 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))',
        awaitPromise: true,
      })
      finished()
    }, 600)
  }
})

await page('Runtime.enable')
await page('Page.enable')
await page('Network.enable')
await page('Network.setBlockedURLs', { urls: ['*/favicon.ico'] })
await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
await page('Page.addScriptToEvaluateOnNewDocument', { source: "window.done = () => console.log('__done__')" })
await page('Page.navigate', { url })
const timeout = setTimeout(() => {
  out.push('error · timed out after 20 s')
  finished()
}, 20000)
await done
clearTimeout(timeout)
// Give the server a moment to print what the last request made it log.
await new Promise((ok) => setTimeout(ok, 150))
for (const line of out) console.log(line)

const exited = new Promise((ok) => proc.once('exit', ok))
await send('Browser.close').catch(() => {})
ws.close()
await Promise.race([exited, new Promise((ok) => setTimeout(ok, 5000))])
proc.kill()
for (const c of cleanups) c()
for (let i = 0; i < 20; i++) {
  try {
    rmSync(profile, { recursive: true, force: true })
    break
  } catch {
    await new Promise((ok) => setTimeout(ok, 250))
  }
}
process.exit(0)
