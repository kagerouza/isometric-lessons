/**
 * Build and run a Nuxt lesson sample for real, and print what a lesson may show.
 *
 *   node scripts/check-nuxt.mjs sample.js
 *
 * A sample is one listing split into files by column-0 marker lines `// @file: path` (or `<!-- @file: path -->`), for
 * example `app/pages/index.vue`, `server/api/user.ts`, `nuxt.config.ts`. Nuxt 4 layout: app code under `app/`, server
 * code under `server/`. The file `run.js` (or the part before the first marker) is the driver, an ES module run after
 * the app is built and its server has started. Column-0 `// @env: KEY=value` lines set the server's environment.
 *
 * The checker writes the files into a fresh folder under node_modules/.cache/nuxt-check, adds
 * `compatibilityDate`, `devtools: { enabled: false }` and `telemetry: false` to nuxt.config.ts (writing one if the sample
 * has none), runs a production `nuxt build`, starts `.output/server/index.mjs` on 127.0.0.1 and runs the driver.
 *
 * Driver helpers (globals):
 *   http(path, init?)   fetch against the server; returns the Response
 *   page(path)          the HTML of a server-rendered page (string)
 *   open(path)          opens the page in headless Edge and waits for hydration; returns
 *                       { html(sel = '#__nuxt'), text(sel), click(sel), eval(js), url(), close() } (each waits a moment)
 *   wait(ms)            sleep
 *
 * Output, in arrival order: the driver's console.log as is; the server's stdout and stderr as `server · …`; the browser's
 * console as `browser · …` (warnings `browser · warn · …`, errors `browser · error · …`, first line only; an Error
 * whose class name was minified to 1–3 characters prints as `Error: …`); build
 * warnings as `build · …` and each prerendered page as `build · prerender /path` (timings and the
 * routes' _payload.json files left out). A failed build prints its
 * error as `build · error · …` and `(exit 1)`. The port prints as `<port>`. 120 s limit.
 */
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { connect, createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const file = process.argv[2]
if (!file) {
  console.error('usage: node scripts/check-nuxt.mjs <sample.js>')
  process.exit(1)
}
const root = resolve(import.meta.dirname, '..')
const require = createRequire(join(root, 'package.json'))
const src = readFileSync(resolve(file), 'utf8').replace(/\r\n/g, '\n')
const base = join(root, 'node_modules/.cache/nuxt-check')
mkdirSync(base, { recursive: true })
const dir = mkdtempSync(join(base, 'app-'))
const killAt = setTimeout(() => finish('(timed out after 120 s)', 1), 120000)

// Split the listing into files.
const files = new Map()
const env = {}
let name = 'run.js'
let buf = []
const flush = () => {
  const text = buf.join('\n')
  if (text.trim()) files.set(name, (files.get(name) ?? '') + text + '\n')
}
for (const line of src.split('\n')) {
  const m = line.match(/^(?:\/\/|<!--) @file: (\S+?)(?: -->)?\s*$/)
  if (m) {
    flush()
    name = m[1]
    buf = []
    continue
  }
  const e = line.match(/^\/\/ @env: ([A-Z0-9_]+)=(.*)$/)
  if (e) env[e[1]] = e[2]
  buf.push(line)
}
flush()

const SETTINGS = "compatibilityDate: '2026-12-01', devtools: { enabled: false }, telemetry: false,"
let config = files.get('nuxt.config.ts') ?? 'export default defineNuxtConfig({})\n'
if (!/defineNuxtConfig\(\{/.test(config)) throw new Error('nuxt.config.ts must call defineNuxtConfig({ … })')
files.set('nuxt.config.ts', config.replace(/defineNuxtConfig\(\{/, `defineNuxtConfig({ ${SETTINGS}`))
const driver = files.get('run.js') ?? ''
files.delete('run.js')
for (const [f, text] of files) {
  mkdirSync(dirname(join(dir, f)), { recursive: true })
  writeFileSync(join(dir, f), text)
}
if (!files.has('package.json')) writeFileSync(join(dir, 'package.json'), '{ "name": "sample", "private": true, "type": "module" }\n')

// A reader that stops early (| head) must not crash the checker before it stops the server.
process.stdout.on('error', () => {})
let port = 0
let server
let browser
const out = (line) => process.stdout.write(line.replace(new RegExp(`(127\\.0\\.0\\.1|localhost):${port || 'x'}`, 'g'), '127.0.0.1:<port>') + '\n')
// Colours off, and the sample's folder (as a path or file URL) printed relative to the app.
const appDir = dir.replace(/\\/g, '/')
const strip = (s) =>
  s.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/\\/g, '/').replaceAll('file:///' + appDir + '/', '').replaceAll(appDir + '/', '')

// Build.
const nuxtBin = join(dirname(require.resolve('nuxt/package.json')), 'bin/nuxt.mjs')
const quietEnv = { ...process.env, NUXT_TELEMETRY_DISABLED: '1', CI: '1', NO_COLOR: '1', FORCE_COLOR: '0' }
const b = spawnSync(process.execPath, [nuxtBin, 'build'], { cwd: dir, encoding: 'utf8', env: quietEnv, timeout: 100000 })
const buildLines = strip((b.stdout ?? '') + (b.stderr ?? '')).replace(/\r/g, '').split('\n')
for (const l of buildLines) {
  const w = l.match(/^\s*(?:\[warn\]|WARN|⚠|warn)\s+(.*)$/i)
  if (w && !/compatibility|telemetry|devtools|sourcemap|Browserslist|chunk size|chunkSizeWarningLimit|manualChunks|nitro-internal-virtual/i.test(w[1]))
    out(`build · ${w[1].trim()}`)
  const p = l.match(/^\s+(\/\S*)\s+\d+(?:\.\d+)?m?s\s*$/)
  if (p && !p[1].endsWith('_payload.json')) out(`build · prerender ${p[1]}`)
}
if (b.status !== 0) {
  const err = buildLines.find((l) => /ERROR|Error:/.test(l)) ?? buildLines.filter(Boolean).at(-1) ?? 'build failed'
  out(`build · error · ${err.replace(/^\s*(ERROR|\[error\])\s*/i, '').trim()}`)
  finish('(exit 1)', 1)
} else {
  await run()
}

async function freePort() {
  return new Promise((res) => {
    const s = createServer().listen(0, '127.0.0.1', () => {
      const p = s.address().port
      s.close(() => res(p))
    })
  })
}

async function run() {
  port = await freePort()
  server = spawn(process.execPath, [join(dir, '.output/server/index.mjs')], {
    cwd: dir,
    env: { ...quietEnv, ...env, PORT: String(port), HOST: '127.0.0.1', NITRO_PORT: String(port), NITRO_HOST: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const relay = (stream) => {
    let rest = ''
    stream.on('data', (d) => {
      rest += strip(d.toString()).replace(/\r/g, '')
      const lines = rest.split('\n')
      rest = lines.pop()
      for (const l of lines) if (l.trim() && !/^Listening on/.test(l) && !/^\s+at /.test(l)) out(`server · ${l}`)
    })
  }
  relay(server.stdout)
  relay(server.stderr)
  const url = `http://127.0.0.1:${port}`
  // Wait until the port accepts a connection. No HTTP request: a request would render a page and run plugins and
  // middleware before the driver starts.
  let up = false
  for (let i = 0; i < 300 && !up; i++) {
    up = await new Promise((res) => {
      const c = connect(port, '127.0.0.1', () => (c.end(), res(true)))
      c.on('error', () => res(false))
    })
    if (!up) await sleep(100)
  }
  if (!up) return finish('(server did not start within 30 s)', 1)
  globalThis.wait = sleep
  globalThis.http = async (path, init) => {
    const r = await fetch(url + path, { redirect: 'manual', ...init })
    await sleep(120)
    return r
  }
  globalThis.page = async (path) => (await globalThis.http(path)).text()
  globalThis.open = (path) => openPage(url, path)
  const runFile = join(dir, 'run.mjs')
  writeFileSync(runFile, driver)
  try {
    await import(pathToFileURL(runFile).href)
    await sleep(150)
    finish('', 0)
  } catch (e) {
    out(`error · ${String(e?.message ?? e).split('\n')[0]}`)
    finish('(exit 1)', 1)
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

// Headless Edge over the DevTools protocol, started on first use.
async function startBrowser() {
  const WebSocket = require('ws')
  const profile = mkdtempSync(join(tmpdir(), 'nuxt-edge-'))
  const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
  const proc = spawn(edge, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], {
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  const wsUrl = await new Promise((res) => {
    let s = ''
    proc.stderr.on('data', (d) => {
      s += d
      const m = s.match(/ws:\/\/[^\s]+/)
      if (m) res(m[0])
    })
  })
  const dport = new URL(wsUrl).port
  const target = (await (await fetch(`http://127.0.0.1:${dport}/json/list`)).json()).find((t) => t.type === 'page')
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r) => ws.on('open', r))
  let id = 0
  const pending = new Map()
  ws.on('message', (raw) => {
    const m = JSON.parse(raw)
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
    }
    if (m.method === 'Runtime.consoleAPICalled') {
      const { type, args } = m.params
      // An Error object's description starts with its class name; a production build minifies Nuxt's (`p_: …`).
      const show = (a) =>
        a.value !== undefined ? String(a.value) : a.subtype === 'error' ? String(a.description).replace(/^[A-Za-z_$][\w$]{0,2}: /, 'Error: ') : (a.description ?? a.type)
      const text = args.map(show).join(' ').split('\n')[0]
      out(`browser · ${type === 'warning' ? 'warn · ' : type === 'error' ? 'error · ' : ''}${text}`)
    }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails
      // A production build minifies class names (Nuxt's error class prints as `p_: …`): show those as Error.
      const first = String(d.exception?.description ?? d.text).split('\n')[0].replace(/^[A-Za-z_$][\w$]{0,2}: /, 'Error: ')
      out(`browser · error · ${first}`)
    }
  })
  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = ++id
      pending.set(i, r)
      ws.send(JSON.stringify({ id: i, method, params }))
    })
  await send('Runtime.enable')
  await send('Page.enable')
  return { proc, ws, send, profile }
}

async function openPage(url, path) {
  browser ??= await startBrowser()
  const { send } = browser
  const evaluate = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description?.split('\n')[0] ?? 'eval failed')
    return r.result?.result?.value
  }
  await send('Page.navigate', { url: url + path })
  for (let i = 0; i < 100; i++) {
    await sleep(100)
    const ready = await evaluate(`document.readyState === 'complete' && !!document.querySelector('#__nuxt')?.__vue_app__`).catch(() => false)
    if (ready) break
  }
  await sleep(400)
  const q = (sel) => JSON.stringify(sel)
  return {
    html: (sel = '#__nuxt') => evaluate(`document.querySelector(${q(sel)})?.innerHTML ?? null`),
    text: (sel = '#__nuxt') => evaluate(`document.querySelector(${q(sel)})?.textContent ?? null`),
    click: async (sel) => {
      await evaluate(`document.querySelector(${q(sel)}).click()`)
      await sleep(400)
    },
    eval: async (js) => {
      const v = await evaluate(js)
      await sleep(200)
      return v
    },
    url: () => evaluate('location.pathname + location.search'),
    close: async () => {},
  }
}

function finish(msg, code) {
  clearTimeout(killAt)
  if (msg) out(msg)
  try {
    server?.kill()
  } catch {}
  if (browser) {
    try {
      browser.ws.close()
      browser.proc.kill()
    } catch {}
    setTimeout(() => rmSync(browser.profile, { recursive: true, force: true }), 500)
  }
  setTimeout(() => {
    rmSync(dir, { recursive: true, force: true })
    process.exit(code)
  }, 700)
}
