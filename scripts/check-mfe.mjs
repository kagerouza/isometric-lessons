/**
 * Build and run a micro-frontend lesson sample for real, and print what a lesson may show.
 *
 *   node scripts/check-mfe.mjs sample.js
 *
 * A sample is one listing split into files by column-0 marker lines `// @file: <app>/<path>` (or
 * `<!-- @file: … -->`). Each top-level folder with a `webpack.config.js` or `vite.config.js` is an app, built for
 * production with real webpack 5 (+ @module-federation/enhanced) or Vite 8 (+ @module-federation/vite). The file
 * `run.js` (or the part before the first marker) is the driver: an ES module run once every app is built and served.
 *
 * Ports are fixed so configs read like real ones: an app called `host` (or `shell`) is served on
 * http://localhost:3000, the others on 3001, 3002… in the order they first appear (`// @port: name 3005` overrides).
 * Each app is served from its `dist` with CORS allowed, `Cache-Control: no-store` unless the driver says otherwise,
 * and unknown extension-less paths falling back to index.html (client-side routing).
 *
 * Defaults merged under the sample's own config (so a lesson shows only what it is about):
 *   webpack: mode production, entry ./src/index.js, output to dist with publicPath 'auto', .js/.jsx through
 *            esbuild-loader (automatic JSX runtime), no minifying, quiet logs. index.html: the app's own if it has
 *            one, else `<div id="root"></div>` + main.js.
 *   vite:    root = the app folder, build to dist, no minifying, target esnext, quiet logs. index.html: the app's own,
 *            else `<div id="root"></div>` + /src/main.jsx.
 *   A missing package.json gets `{ "type": "module" }`.
 *
 * Driver helpers (globals):
 *   open(path = '/', app = 'host')  opens the page in headless Edge, waits for the load and 600 ms; returns
 *                                   { text(sel = 'body'), html(sel), click(sel), eval(js), url(), reload(), go(path) }
 *   requests()      every request the servers got since the last call, as 'remote GET /remoteEntry.js 200' lines
 *   write(file, text)  change a sample file (path as in the listing), then build(app) rebuilds that app in place
 *   build(app)      rebuild one app (a redeploy); the server keeps serving the new dist
 *   stop(app) / start(app)   take an app's server down / bring it back
 *   cache(app, re, value)    Cache-Control for that app's paths matching the RegExp
 *   files(app)      the built file names in the app's dist (sorted, content hashes kept)
 *   wait(ms)
 *
 * Output, in arrival order: the driver's console.log as is; the browser's console as `browser · …` (`warn · `,
 * `error · ` prefixes, first line only); uncaught errors as `browser · error · …`; build warnings and errors as
 * `build · <app> · warn · …` / `build · <app> · error · …` (first line). A failed first build prints `(exit 1)`.
 * Runs one at a time (fixed ports): a lock in node_modules/.cache/mfe-check. 150 s limit.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const file = process.argv[2]
if (!file) {
  console.error('usage: node scripts/check-mfe.mjs <sample.js>')
  process.exit(1)
}
const root = resolve(import.meta.dirname, '..')
const require = createRequire(join(root, 'package.json'))
const src = readFileSync(resolve(file), 'utf8').replace(/\r\n/g, '\n')
const base = join(root, 'node_modules/.cache/mfe-check')
mkdirSync(base, { recursive: true })
process.stdout.on('error', () => {})
const out = (line) => process.stdout.write(line + '\n')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// One run at a time: the ports are fixed.
const lock = join(base, 'lock')
for (;;) {
  try {
    mkdirSync(lock)
    writeFileSync(join(lock, 'pid'), String(process.pid))
    break
  } catch {
    // A lock whose pid file isn't written yet is still held: its owner created the folder a moment ago.
    let stale = false
    try {
      const pid = +readFileSync(join(lock, 'pid'), 'utf8')
      process.kill(pid, 0)
    } catch (e) {
      if (e.code === 'ENOENT') {
        try {
          stale = Date.now() - statSync(lock).mtimeMs > 5000
        } catch {
          stale = false
        }
      } else stale = true
    }
    if (stale) rmSync(lock, { recursive: true, force: true })
    else await sleep(100)
  }
}
const dir = mkdtempSync(join(base, 'run-'))
const killAt = setTimeout(() => finish('(timed out after 150 s)', 1), 150000)

// Split the listing into files.
const files = new Map()
const ports = {}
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
  const p = line.match(/^\/\/ @port: (\S+) (\d+)\s*$/)
  if (p) {
    ports[p[1]] = +p[2]
    continue
  }
  buf.push(line)
}
flush()
const driver = files.get('run.js') ?? ''
files.delete('run.js')
const writeFile = (f, text) => {
  mkdirSync(dirname(join(dir, f)), { recursive: true })
  writeFileSync(join(dir, f), text)
}
// Type generation off in the built copy (samples have no tsconfig); the listing stays as the lesson shows it.
const noDts = (f, t) => (/(^|\/)(webpack|vite)\.config\.js$/.test(f) ? t.replace(/(new ModuleFederationPlugin\(\{|federation\(\{)/g, '$1 dts: false,') : t)
for (const [f, text] of files) writeFile(f, noDts(f, text))

// Apps, in order of first appearance.
const apps = []
for (const f of files.keys()) {
  const app = f.split('/')[0]
  if (apps.some((a) => a.name === app)) continue
  const kind = existsSync(join(dir, app, 'webpack.config.js')) ? 'webpack' : existsSync(join(dir, app, 'vite.config.js')) ? 'vite' : null
  if (kind) apps.push({ name: app, kind, dir: join(dir, app) })
}
let next = 3001
for (const a of apps) a.port = ports[a.name] ?? (a.name === 'host' || a.name === 'shell' ? 3000 : next++)
for (const a of apps) if (!existsSync(join(a.dir, 'package.json'))) writeFileSync(join(a.dir, 'package.json'), '{ "type": "module" }\n')
const byName = (n) => {
  const a = apps.find((x) => x.name === n)
  if (!a) throw new Error(`no app called ${n}`)
  return a
}
const strip = (s) =>
  String(s)
    .replace(/\x1b\[[0-9;]*[A-Za-z]/g, '')
    .replace(/\\/g, '/')
    .replaceAll(dir.replace(/\\/g, '/') + '/', '')
    .split('\n')[0]
    .trim()

async function buildWebpack(app) {
  const webpack = require('webpack')
  const user = (await import(pathToFileURL(join(app.dir, 'webpack.config.js')).href + '?t=' + Date.now())).default
  const own = typeof user === 'function' ? user() : user
  const config = {
    mode: 'production',
    context: app.dir,
    entry: './src/index.js',
    devtool: false,
    infrastructureLogging: { level: 'error' },
    stats: 'none',
    ...own,
    output: { path: join(app.dir, 'dist'), publicPath: 'auto', clean: true, uniqueName: app.name, ...own.output },
    resolve: { extensions: ['.js', '.jsx', '.json'], ...own.resolve },
    module: {
      ...own.module,
      rules: [
        { test: /\.m?jsx?$/, resolve: { fullySpecified: false } },
        { test: /\.jsx?$/, exclude: (p) => p.includes('node_modules') && !p.startsWith(dir), loader: require.resolve('esbuild-loader'), options: { loader: 'jsx', jsx: 'automatic', target: 'es2022' } },
        ...(own.module?.rules ?? []),
      ],
    },
    optimization: { minimize: false, ...own.optimization },
    performance: { hints: false },
  }
  const stats = await new Promise((res, rej) => webpack(config, (err, s) => (err ? rej(err) : res(s))))
  const info = stats.toJson({ all: false, errors: true, warnings: true })
  for (const w of info.warnings ?? []) out(`build · ${app.name} · warn · ${strip(w.message)}`)
  for (const e of info.errors ?? []) out(`build · ${app.name} · error · ${strip(e.message)}`)
  if (stats.hasErrors()) return false
  const html = join(app.dir, 'index.html')
  writeFileSync(
    join(app.dir, 'dist/index.html'),
    existsSync(html) ? readFileSync(html, 'utf8') : '<!doctype html>\n<html><body><div id="root"></div><script src="/main.js"></script></body></html>\n',
  )
  return true
}

async function buildVite(app) {
  const vite = await import(pathToFileURL(require.resolve('vite')).href)
  if (!existsSync(join(app.dir, 'index.html')))
    writeFileSync(join(app.dir, 'index.html'), '<!doctype html>\n<html><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>\n')
  let ok = true
  const logger = {
    info() {},
    warn(m) {
      if (!/chunk|minif|sourcemap|Browserslist/i.test(m)) out(`build · ${app.name} · warn · ${strip(m)}`)
    },
    warnOnce(m) {
      logger.warn(m)
    },
    error(m) {
      ok = false
      out(`build · ${app.name} · error · ${strip(m)}`)
    },
    clearScreen() {},
    hasErrorLogged: () => false,
    hasWarned: false,
  }
  try {
    await vite.build({
      root: app.dir,
      configFile: join(app.dir, 'vite.config.js'),
      customLogger: logger,
      logLevel: 'warn',
      build: { outDir: 'dist', emptyOutDir: true, minify: false, target: 'esnext', modulePreload: false },
    })
  } catch (e) {
    if (ok) out(`build · ${app.name} · error · ${strip(e.message)}`)
    ok = false
  }
  return ok
}

const build = (app) => (app.kind === 'webpack' ? buildWebpack(app) : buildVite(app))

// Static servers.
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' }
let log = []
function serve(app) {
  app.cacheRules ??= []
  app.server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    let f = join(app.dir, 'dist', path)
    if (path.endsWith('/')) f = join(f, 'index.html')
    if (!existsSync(f) && !extname(path)) f = join(app.dir, 'dist/index.html')
    const ok = existsSync(f) && statSync(f).isFile() && !relative(join(app.dir, 'dist'), f).startsWith('..')
    const status = req.method === 'OPTIONS' ? 204 : ok ? 200 : 404
    if (path !== '/favicon.ico') log.push(`${app.name} ${req.method} ${path} ${status}`)
    const rule = app.cacheRules.find(([re]) => re.test(path))
    res.writeHead(status, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Cache-Control': rule ? rule[1] : 'no-store',
      ...(ok ? { 'Content-Type': TYPES[extname(f)] ?? 'application/octet-stream' } : {}),
    })
    res.end(req.method === 'OPTIONS' ? undefined : ok ? readFileSync(f) : 'not found')
  })
  return new Promise((r, j) => {
    app.server.once('error', j)
    app.server.listen(app.port, '127.0.0.1', r)
  })
}
const unserve = (app) =>
  new Promise((r) => {
    if (!app.server) return r()
    app.server.close(() => r())
    app.server.closeAllConnections?.()
    app.server = null
  })

let browser
try {
  if (!apps.length) throw new Error('no app folder with a webpack.config.js or vite.config.js')
  for (const a of apps) if (!(await build(a))) { finish('(exit 1)', 1); await new Promise(() => {}) }
  for (const a of apps) await serve(a)
  globalThis.wait = sleep
  globalThis.requests = () => {
    const r = log
    log = []
    return r
  }
  globalThis.write = (f, text) => writeFile(f, noDts(f, text))
  globalThis.build = async (n) => {
    const ok = await build(byName(n))
    if (!ok) out(`build · ${n} · failed`)
  }
  globalThis.stop = (n) => unserve(byName(n))
  globalThis.start = (n) => serve(byName(n))
  globalThis.cache = (n, re, value) => byName(n).cacheRules.unshift([re, value])
  globalThis.files = (n) => {
    const d = join(byName(n).dir, 'dist')
    const walk = (p) => readdirSync(p, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(p, e.name)) : [relative(d, join(p, e.name)).replace(/\\/g, '/')]))
    return walk(d).sort()
  }
  globalThis.open = (path = '/', app = 'host') => openPage(`http://localhost:${byName(app).port}`, path)
  const runFile = join(dir, 'run.mjs')
  writeFileSync(runFile, driver)
  await import(pathToFileURL(runFile).href)
  await sleep(200)
  finish('', 0)
} catch (e) {
  out(`error · ${strip(e?.message ?? e)}`)
  finish('(exit 1)', 1)
}

// Headless Edge over the DevTools protocol, started on first use.
async function startBrowser() {
  const WebSocket = require('ws')
  const profile = mkdtempSync(join(tmpdir(), 'mfe-edge-'))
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
      const show = (a) => (a.value !== undefined ? (typeof a.value === 'object' ? JSON.stringify(a.value) : String(a.value)) : (a.description ?? a.type))
      const text = args.map(show).join(' ').split('\n')[0]
      out(`browser · ${type === 'warning' ? 'warn · ' : type === 'error' ? 'error · ' : ''}${text}`)
    }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails
      out(`browser · error · ${String(d.exception?.description ?? d.text).split('\n')[0]}`)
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

async function openPage(origin, path) {
  browser ??= await startBrowser()
  const { send } = browser
  const evaluate = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description?.split('\n')[0] ?? 'eval failed')
    return r.result?.result?.value
  }
  const settle = async () => {
    for (let i = 0; i < 100; i++) {
      await sleep(100)
      if (await evaluate(`document.readyState === 'complete'`).catch(() => false)) break
    }
    await sleep(600)
  }
  await send('Page.navigate', { url: origin + path })
  await settle()
  const q = (sel) => JSON.stringify(sel)
  return {
    text: (sel = 'body') => evaluate(`document.querySelector(${q(sel)})?.innerText.trim() ?? null`),
    html: (sel = 'body') => evaluate(`document.querySelector(${q(sel)})?.innerHTML ?? null`),
    click: async (sel) => {
      await evaluate(`document.querySelector(${q(sel)}).click()`)
      await sleep(500)
    },
    eval: async (js) => {
      const v = await evaluate(js)
      await sleep(200)
      return v
    },
    url: () => evaluate('location.pathname + location.search'),
    reload: async () => {
      await send('Page.reload', {})
      await settle()
    },
    go: async (p) => {
      await send('Page.navigate', { url: origin + p })
      await settle()
    },
  }
}

function finish(msg, code) {
  clearTimeout(killAt)
  if (msg) out(msg)
  for (const a of apps) a.server?.close()
  if (browser) {
    try {
      browser.ws.close()
      browser.proc.kill()
    } catch {}
  }
  setTimeout(() => {
    if (browser) rmSync(browser.profile, { recursive: true, force: true })
    rmSync(dir, { recursive: true, force: true })
    rmSync(lock, { recursive: true, force: true })
    process.exit(code)
  }, 700)
}
