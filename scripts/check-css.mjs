/**
 * Run an HTML/CSS sample in real headless Edge (or Chrome) and print what a lesson may show.
 *
 *   node scripts/check-css.mjs sample.html [--trace] [--width 800] [--height 600]
 *
 * Prints, in order:
 *   - every console message the page logs:   log · .btn color: rgb(255, 0, 0)
 *   - uncaught errors:                       error · …
 *   - with --trace: the rendering work the browser recorded between the marks the page sets with
 *     performance.mark('start') and performance.mark('end') (or the whole run when there are none):
 *                                            trace · Layout ×3 · RecalcStyle ×3 · Paint ×1 …
 *     and every forced layout with the script line that caused it.
 * A page whose source calls `done()` runs until it does (up to 20 s), so it can wait across frames, scroll or
 * time things; any other page ends 400 ms after load plus two animation frames. The viewport is 800 × 600 at DPR 1 unless --width/--height say otherwise.
 * Set BROWSER=<path> to use another Chromium-based browser.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import WebSocket from 'ws'

const args = process.argv.slice(2)
const file = args.find((a) => !a.startsWith('--') && !/^\d+$/.test(a))
const trace = args.includes('--trace')
const num = (flag, d) => {
  const i = args.indexOf(flag)
  return i >= 0 ? Number(args[i + 1]) : d
}
const width = num('--width', 800)
const height = num('--height', 600)
if (!file) {
  console.error('usage: node scripts/check-css.mjs <sample.html> [--trace] [--width n] [--height n]')
  process.exit(1)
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

const profile = mkdtempSync(join(tmpdir(), 'check-css-'))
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

const html = readFileSync(resolve(file), 'utf8')
const waitsForDone = /\bdone\(\)/.test(html)
const out = []
let finished
const done = new Promise((ok) => (finished = ok))
const fmt = (a) => {
  if (a.type === 'string') return a.value
  if (a.type === 'undefined') return 'undefined'
  if ('value' in a) return JSON.stringify(a.value)
  return a.description ?? a.type
}
const traceEvents = []
let traceDone
const traceComplete = new Promise((ok) => (traceDone = ok))
listeners.push((msg) => {
  if (msg.method === 'Tracing.dataCollected') traceEvents.push(...msg.params.value)
  if (msg.method === 'Tracing.tracingComplete') traceDone()
  if (msg.sessionId !== sessionId) return
  if (msg.method === 'Runtime.consoleAPICalled') {
    const text = msg.params.args.map(fmt).join(' ')
    if (text === '__done__') return finished()
    const kind = msg.params.type === 'log' || msg.params.type === 'info' ? 'log' : msg.params.type
    out.push(`${kind} · ${text}`)
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails
    out.push(`error · ${d.exception?.description?.split('\n')[0] ?? d.text}`)
  }
  if (msg.method === 'Page.loadEventFired' && !waitsForDone) {
    setTimeout(async () => {
      await page('Runtime.evaluate', {
        expression: 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))',
        awaitPromise: true,
      })
      finished()
    }, 400)
  }
})

await page('Runtime.enable')
await page('Page.enable')
await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
await page('Page.addScriptToEvaluateOnNewDocument', {
  source: "window.done = () => console.log('__done__')",
})
if (trace) {
  await send('Tracing.start', {
    traceConfig: {
      includedCategories: ['devtools.timeline', 'blink.user_timing', 'disabled-by-default-devtools.timeline.stack'],
    },
    transferMode: 'ReportEvents',
  })
}

await page('Page.navigate', { url: pathToFileURL(resolve(file)).href })
const timeout = setTimeout(() => {
  out.push('error · timed out after 20 s')
  finished()
}, 20000)
await done
clearTimeout(timeout)

for (const line of out) console.log(line)

if (trace) {
  await send('Tracing.end')
  await traceComplete
  const marks = traceEvents.filter((e) => e.cat?.includes('blink.user_timing'))
  // Only the page's own renderer: the browser runs other renderers (internal pages) whose work would be counted too.
  const pid = marks.find((e) => e.name === 'start')?.pid
  const start = marks.find((e) => e.name === 'start')?.ts ?? -Infinity
  const end = marks.find((e) => e.name === 'end')?.ts ?? Infinity
  const names = ['RecalcStyle', 'UpdateLayoutTree', 'Layout', 'PrePaint', 'Paint', 'Layerize', 'Commit']
  const inRange = traceEvents.filter((e) => (pid === undefined || e.pid === pid) && e.ts >= start && e.ts <= end && names.includes(e.name) && (e.ph === 'X' || e.ph === 'B'))
  const counts = names
    .map((n) => [n === 'UpdateLayoutTree' ? 'RecalcStyle' : n, inRange.filter((e) => e.name === n).length])
    .reduce((acc, [n, c]) => acc.set(n, (acc.get(n) ?? 0) + c), new Map())
  console.log(
    `trace · ${[...counts]
      .filter(([, c]) => c)
      .map(([n, c]) => `${n} ×${c}`)
      .join(' · ') || 'no rendering work'}`,
  )
  const forced = inRange.filter((e) => e.name === 'Layout' && e.args?.beginData?.stackTrace?.length)
  for (const e of forced) {
    const top = e.args.beginData.stackTrace[0]
    console.log(`trace · forced Layout at line ${top.lineNumber} (${top.functionName || 'top level'})`)
  }
}

// Browser.close shuts down every Edge process; killing only the main one leaves children holding the profile.
const exited = new Promise((ok) => proc.once('exit', ok))
await send('Browser.close').catch(() => {})
ws.close()
await Promise.race([exited, new Promise((ok) => setTimeout(ok, 5000))])
proc.kill()
for (let i = 0; i < 20; i++) {
  try {
    rmSync(profile, { recursive: true, force: true })
    break
  } catch {
    await new Promise((ok) => setTimeout(ok, 250))
  }
}
