/**
 * Run a "Working with the browser" lesson sample for real, and print what a lesson may show.
 *
 *   node scripts/check-browser.mjs sample.js
 *
 * A sample is one listing split into files by column-0 marker lines `// @file: <path>` (or `<!-- @file: … -->`).
 * The part before the first marker (or a file called run.js) is the driver: an ES module that drives headless Edge
 * through the Chrome DevTools Protocol, the same protocol the DevTools window itself uses. The other files are a small
 * site served on port 5300 for every host name: `localhost`, `127.0.0.1` and any `*.test` name (Edge maps them to
 * 127.0.0.1). Files under a folder named after a host (`api.test/data.json`) are served only for that host.
 *
 * Serving: an extension-less path tries the path, then `.json`, then `.html`; `/` is index.html. Every response
 * carries an ETag and answers a matching If-None-Match with 304; Cache-Control is `no-cache` unless a rule says
 * otherwise. Column-0 rules (match = a substring of `host/path`, e.g. `/app.js` or `api.test/`):
 *   // @header: <match> <Name>: <value>     add a response header (Cache-Control replaces the default)
 *   // @status: <match> <code>              answer with that status
 *   // @delay: <match> <ms>                 wait before answering
 * A .jsx file, or a .js/.mjs file that imports a package (react, @reduxjs/toolkit, zustand), is bundled with esbuild
 * (development builds, so React and Redux keep their dev checks); every other file is served byte for byte, so
 * line numbers in breakpoints match the listing.
 *
 * Driver globals:
 *   open(path?, { host, react, redux, extension, width, height })  a new tab; without a path it stays blank so you can
 *        set overrides, throttling or emulation first and then call page.go(path). react: true installs a stand-in for
 *        React DevTools' hook, redux: true one for the Redux DevTools extension, extension: 'file.js' runs that file
 *        as a content script (an isolated world, on DOMContentLoaded: after the page's parser-inserted scripts).
 *   served()   the requests the server got since the last call, as 'GET /app.js 200' lines
 *   origin(host = 'localhost')   'http://<host>:5300'
 *   wait(ms)
 * Page methods (each named after the DevTools feature it stands in for):
 *   go(path) · reload({ hard, empty }) · eval(js) · text(sel) · html(sel) (live outerHTML) · source() (the HTML the
 *   server sent) · click(sel) · type(sel, text) · hover(sel) · press(key)
 *   Console: console(expr) (evaluated like the Console prompt: $0, $$, $_; returns the line DevTools would print),
 *            inspect(sel) (sets $0), logs() (each console message: { text, expand() } where text is the preview taken
 *            when it was logged and expand() reads the object as it is now)
 *   Elements: styles(sel) (matched declarations, winner first: 'color: teal · .card p · style.css:4' with
 *            ' · overridden' / ' · invalid'), computed(sel, ...props), force(sel, ...states) (':hover' etc.)
 *   Sources: pause(file, line, { condition }) · log(file, line, expr) (a logpoint) · breakOn('click' | 'fetch' |
 *            'fetch:/part' | { subtree | attributes | removal: sel }) · onExceptions('uncaught' | 'all' | 'none') ·
 *            ignore(...urlPatterns) · paused() ({ reason, at: 'app.js:12', fn, scope, closure, stack } or null after
 *            3 s) · step('over' | 'into' | 'out') · resume() · clearBreakpoints()
 *   Network: requests() (since the last call: 'GET /api/user · 200 · fetch · app.js:12'; '(disk cache)',
 *            '(memory cache)', '(ServiceWorker)', '(304)' as DevTools shows them; failures with their reason) ·
 *            request(part) (details of the last matching request; blockedCookies: 'sid · SecureOnly' for each
 *            Set-Cookie the browser refused, as the Cookies tab shows them) · throttle('slow-3g' | 'fast-4g' | 'offline' |
 *            false) · block(...patterns) · disableCache(on) · override(pattern, body | { status, headers, body }) ·
 *            asFetch(part) · asCurl(part)
 *   Application: cookies() · clearSiteData() · storage() (localStorage entries)
 *   Performance: perf(async fn) ({ longTasks, longest, layouts, styles, shifts, cls }) · coverage(async fn)
 *            ({ 'app.js': '62% unused', 'style.css': '3 of 5 rules unused' })
 *   Device mode / rendering: emulate({ width, height, dpr, mobile, touch, colorScheme, reducedMotion, cpu, ua })
 *   Accessibility: ax(sel = 'body') (the accessibility tree as lines) · contrast(sel) ('4.61:1 · AA pass')
 *   React DevTools (open with react: true): react.tree() · react.inspect(name, n = 0) · react.profile(async fn) ·
 *            react.setState(name, hookIndex, value)
 *   Redux DevTools (open with redux: true): redux.log(store?) · redux.state(i, store?) · redux.diff(i, store?) ·
 *            redux.jump(i, store?) · redux.dispatch(action, store?) · redux.stores()
 * Timings are bucketed ('< 50 ms', '~100 ms'), never raw.
 *
 * Output, in arrival order: the driver's console.log as is; the page's console as `browser · …` (`warn · `, `error · `
 * prefixes; objects as DevTools previews them); uncaught errors and the browser's own messages (CORS, CSP, mixed
 * content) as `browser · error · …`, first line only. Runs one at a time (fixed port): a lock in
 * node_modules/.cache/browser-check. 90 s limit.
 */
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const file = process.argv[2]
if (!file) {
  console.error('usage: node scripts/check-browser.mjs <sample.js>')
  process.exit(1)
}
const PORT = 5300
const root = resolve(import.meta.dirname, '..')
const require = createRequire(join(root, 'package.json'))
const src = readFileSync(resolve(file), 'utf8').replace(/\r\n/g, '\n')
const base = join(root, 'node_modules/.cache/browser-check')
mkdirSync(base, { recursive: true })
process.stdout.on('error', () => {})
const out = (line) => process.stdout.write(line + '\n')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const ms = (n) => (n < 50 ? '< 50 ms' : `~${Math.max(100, Math.round(n / 100) * 100)} ms`)

// One run at a time: the port is fixed.
const lock = join(base, 'lock')
for (;;) {
  try {
    mkdirSync(lock)
    writeFileSync(join(lock, 'pid'), String(process.pid))
    break
  } catch {
    let stale = false
    try {
      process.kill(+readFileSync(join(lock, 'pid'), 'utf8'), 0)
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
const killAt = setTimeout(() => finish('(timed out after 90 s)', 1), 90000)

// Split the listing into files and rules.
const files = new Map()
const rules = { header: [], status: [], delay: [] }
let name = 'run.js'
let buf = []
const flush = () => {
  const text = buf.join('\n').replace(/^\n+/, '')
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
  const h = line.match(/^\/\/ @header: (\S+) ([\w-]+): (.*)$/)
  if (h) {
    rules.header.push([h[1], h[2], h[3].trim()])
    continue
  }
  const s = line.match(/^\/\/ @(status|delay): (\S+) (\d+)\s*$/)
  if (s) {
    rules[s[1]].push([s[2], +s[3]])
    continue
  }
  buf.push(line)
}
flush()
const driver = files.get('run.js') ?? ''
files.delete('run.js')
for (const [f, text] of files) {
  mkdirSync(dirname(join(dir, f)), { recursive: true })
  writeFileSync(join(dir, f), text)
}

// The site.
const TYPES = {
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.jsx': 'text/javascript',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
}
const bundled = new Map()
const needsBundle = (f, text) => f.endsWith('.jsx') || (/\.m?js$/.test(f) && /^\s*import\b[^'"]*['"][^./'"]/m.test(text))
async function body(f) {
  const text = files.get(f)
  if (!needsBundle(f, text)) return Buffer.from(text)
  if (!bundled.has(f)) {
    const esbuild = require('esbuild')
    const r = await esbuild.build({
      entryPoints: [join(dir, f)],
      bundle: true,
      write: false,
      format: 'esm',
      jsx: 'automatic',
      target: 'es2022',
      logLevel: 'silent',
      nodePaths: [join(root, 'node_modules')],
      define: { 'process.env.NODE_ENV': '"development"' },
    })
    bundled.set(f, Buffer.from(r.outputFiles[0].text))
  }
  return bundled.get(f)
}
let serverLog = []
const server = createServer(async (req, res) => {
  const host = (req.headers.host ?? 'localhost').replace(/:\d+$/, '')
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  const key = host + path
  const pick = (list) => list.filter(([m]) => key.includes(m))
  const own = [...files.keys()].some((f) => f.startsWith(host + '/'))
  const prefix = own ? host + '/' : ''
  const rel = path.replace(/^\//, '')
  const tries = path === '/' ? ['index.html'] : extname(path) ? [rel] : [rel, rel + '.json', rel + '.html', rel.replace(/\/$/, '') + '/index.html']
  const f = tries.map((t) => prefix + t).find((t) => files.has(t))
  for (const [, d] of pick(rules.delay)) await sleep(d)
  const forced = pick(rules.status)[0]?.[1]
  const headers = { 'Cache-Control': 'no-cache' }
  for (const [, n, v] of pick(rules.header)) {
    const k = Object.keys(headers).find((x) => x.toLowerCase() === n.toLowerCase())
    if (k && n.toLowerCase() !== 'set-cookie') headers[k] = v
    else if (n.toLowerCase() === 'set-cookie') headers['Set-Cookie'] = [...(headers['Set-Cookie'] ?? []), v]
    else headers[n] = v
  }
  let status = forced ?? (f ? 200 : 404)
  let data = f ? await body(f) : Buffer.from('not found')
  if (f) {
    headers['Content-Type'] = TYPES[extname(f)] ?? 'application/octet-stream'
    const etag = '"' + createHash('sha1').update(data).digest('hex').slice(0, 12) + '"'
    headers.ETag = etag
    if (!forced && req.headers['if-none-match'] === etag) {
      status = 304
      data = null
    }
  }
  const shown = host === 'localhost' ? path : `${host}${path}`
  if (path !== '/favicon.ico') serverLog.push(`${req.method} ${shown} ${status}`)
  res.writeHead(status, headers)
  res.end(data ?? undefined)
})
await new Promise((r, j) => {
  server.once('error', j)
  server.listen(PORT, '127.0.0.1', r)
})

// The browser: one headless Edge, one DevTools-protocol session per tab.
let browser
async function startBrowser() {
  const WebSocket = require('ws')
  const profile = mkdtempSync(join(tmpdir(), 'browser-edge-'))
  const candidates = [
    process.env.BROWSER,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome',
  ].filter(Boolean)
  const exe = candidates.find((p) => existsSync(p))
  const proc = spawn(
    exe,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--host-resolver-rules=MAP *.test 127.0.0.1',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  )
  const wsUrl = await new Promise((ok, fail) => {
    let s = ''
    const t = setTimeout(() => fail(new Error('browser did not start')), 15000)
    proc.stderr.on('data', (d) => {
      s += d
      const m = s.match(/DevTools listening on (ws:\/\/\S+)/)
      if (m) {
        clearTimeout(t)
        ok(m[1])
      }
    })
  })
  const ws = new WebSocket(wsUrl, { perMessageDeflate: false })
  await new Promise((r) => ws.once('open', r))
  let seq = 0
  const pending = new Map()
  const listeners = new Set()
  ws.on('message', (raw) => {
    const msg = JSON.parse(raw)
    if (msg.id && pending.has(msg.id)) {
      const { ok, fail } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? fail(new Error(msg.error.message)) : ok(msg.result)
    } else if (msg.method) for (const l of listeners) l(msg)
  })
  const send = (method, params = {}, sessionId) =>
    new Promise((ok, fail) => {
      const id = ++seq
      pending.set(id, { ok, fail })
      ws.send(JSON.stringify({ id, method, params, sessionId }))
    })
  return { proc, ws, send, listeners, profile }
}

// What the page console shows for a value: DevTools' preview format.
function show(o, top = true) {
  if (!o) return 'undefined'
  if (o.type === 'string') return top ? o.value : `'${o.value}'`
  if (o.type === 'undefined') return 'undefined'
  if (o.type === 'function') return `ƒ ${o.description?.match(/^(?:async\s+)?(?:function\s*\*?\s*)?([\w$]*)/)?.[1] || ''}()`
  if (o.unserializableValue) return o.unserializableValue
  if (o.type !== 'object' || o.subtype === 'null') return String(o.value ?? o.description ?? null)
  if (o.subtype === 'node') return o.description
  if (o.subtype === 'error') return String(o.description).split('\n')[0]
  const p = o.preview
  if (!p) return o.description ?? 'Object'
  const val = (x) => (x.type === 'string' ? `'${x.value}'` : x.type === 'object' && x.subtype !== 'null' ? (x.subtype === 'array' ? x.value : x.value === 'Object' ? '{…}' : x.value) : x.value)
  const more = p.overflow ? ', …' : ''
  if (p.subtype === 'array') return `(${o.description.match(/\((\d+)\)/)?.[1] ?? p.properties.length}) [${p.properties.map(val).join(', ')}${more}]`
  if (p.subtype === 'map' || p.subtype === 'set') return o.description
  const head = o.className && o.className !== 'Object' ? o.className + ' ' : ''
  return `${head}{${p.properties.map((x) => `${x.name}: ${val(x)}`).join(', ')}${more}}`
}

const short = (url) => {
  if (!url) return ''
  try {
    const u = new URL(url)
    return u.host === `localhost:${PORT}` ? u.pathname + u.search : u.href
  } catch {
    return url
  }
}
const fileOf = (url) => (url ? short(url).split('?')[0].split('/').pop() || 'index.html' : '')

// A stand-in for the hook React DevTools installs: React calls it on every commit, and it reads the fiber tree.
const REACT_HOOK = String.raw`(() => {
  const renderers = new Map(); let rid = 0; let rootRef = null; let recording = null
  const COMPOSITE = new Set([0, 1, 11, 14, 15])
  const nameOf = (f) => { const t = f.type; if (!t) return null; if (f.tag === 14) return nameOf({ tag: 0, type: t.type }) ; if (f.tag === 11) return t.displayName || t.render?.displayName || t.render?.name || 'ForwardRef'; return t.displayName || t.name || 'Anonymous' }
  const isComp = (f) => COMPOSITE.has(f.tag)
  const val = (v, d = 0) => { if (v === undefined) return 'undefined'; if (typeof v === 'function') return 'ƒ ' + (v.name || '') + '()'; if (v && v.$$typeof) return '<' + (v.type?.name || v.type || '?') + ' />'; if (typeof v === 'string') return d ? JSON.stringify(v) : JSON.stringify(v); if (Array.isArray(v)) return d > 1 ? '[…]' : '[' + v.map((x) => val(x, d + 1)).join(', ') + ']'; if (v && typeof v === 'object') { if (v.current !== undefined && Object.keys(v).length === 1) return '{current: ' + val(v.current, d + 1) + '}'; if (d > 1) return '{…}'; return '{' + Object.entries(v).map(([k, x]) => k + ': ' + val(x, d + 1)).join(', ') + '}' } return String(v) }
  const hooksOf = (f) => { const out = []; if (f.tag === 1) return out; let h = f.memoizedState; while (h && typeof h === 'object' && 'next' in h) { const s = h.memoizedState; let kind = 'Memo'; if (h.queue && h.queue.lastRenderedReducer) kind = 'State'; else if (s && typeof s === 'object' && 'create' in s && 'deps' in s) kind = 'Effect'; else if (s && typeof s === 'object' && 'current' in s && Object.keys(s).length === 1) kind = 'Ref'; else if (Array.isArray(s) && s.length === 2 && (Array.isArray(s[1]) || s[1] === null)) kind = typeof s[0] === 'function' ? 'Callback' : 'Memo'; out.push({ kind, value: kind === 'Effect' ? null : kind === 'Memo' || kind === 'Callback' ? s[0] : kind === 'Ref' ? s.current : s, node: h }); h = h.next } return out }
  const walk = (fiber, fn, depth = 0) => { let f = fiber; while (f) { const c = isComp(f); fn(f, depth); walk(f.child, fn, depth + (c ? 1 : 0)); f = f.sibling } }
  const current = () => rootRef && rootRef.current
  const all = () => { const list = []; walk(current()?.child, (f, d) => { if (isComp(f)) list.push({ f, d }) }); return list }
  const find = (name, n = 0) => all().filter((x) => nameOf(x.f) === name)[n]?.f
  const shallowDiff = (a, b) => { const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]); return [...keys].filter((k) => k !== 'children' ? a?.[k] !== b?.[k] : false) }
  const why = (prev, next) => { const props = shallowDiff(prev.memoizedProps, next.memoizedProps); const ph = hooksOf(prev), nh = hooksOf(next); const hooks = []; nh.forEach((h, i) => { if (h.kind === 'State' && ph[i] && ph[i].value !== h.value) hooks.push(i) }); if (next.tag === 1 && prev.memoizedState !== next.memoizedState) return 'state changed'; if (hooks.length) return 'hook ' + hooks.join(', ') + ' changed'; if (props.length) return 'props changed: ' + props.join(', '); if (prev.memoizedProps?.children !== next.memoizedProps?.children && next.memoizedProps?.children !== undefined) return 'props changed: children'; return 'parent rendered' }
  const collect = (root) => { const rendered = []; const visit = (next, prev) => { if (!prev) { walk(next, (f) => { if (isComp(f)) rendered.push({ name: nameOf(f), why: 'mounted' }) }); return } if (isComp(next) && (next.flags & 1) === 1) rendered.push({ name: nameOf(next), why: why(prev, next) }); if (next.child !== prev.child) { let c = next.child; while (c) { const alt = c.alternate; visitOne(c, alt); c = c.sibling } } }
    const visitOne = (n, p) => { if (!p) { if (isComp(n)) rendered.push({ name: nameOf(n), why: 'mounted' }); let c = n.child; while (c) { visitOne(c, null); c = c.sibling } return } visit(n, p) }
    const cur = root.current; const alt = cur.alternate; let c = cur.child; if (!alt) { while (c) { visitOne(c, null); c = c.sibling } } else if (cur.child !== alt.child) { while (c) { visitOne(c, c.alternate); c = c.sibling } } else { visit(cur, alt) } return rendered }
  const hook = { supportsFiber: true, renderers, isDisabled: false,
    inject(r) { const id = ++rid; renderers.set(id, r); return id },
    onCommitFiberRoot(id, root) { rootRef = root; if (recording) recording.push(collect(root)) },
    onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, setStrictMode() {}, checkDCE() {}, on() {}, off() {}, emit() {}, sub() { return () => {} } }
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = hook
  window.__isoReact = {
    tree: () => all().map(({ f, d }) => '  '.repeat(d) + nameOf(f) + (f.key != null ? ' key="' + f.key + '"' : '')),
    inspect: (name, n) => { const f = find(name, n); if (!f) return null; const props = {}; for (const [k, v] of Object.entries(f.memoizedProps || {})) if (k !== 'children') props[k] = val(v, 1); const hooks = hooksOf(f).map((h, i) => i + ' ' + h.kind + (h.kind === 'Effect' ? '' : ': ' + val(h.value, 1))); if (f.tag === 1) hooks.push('state: ' + val(f.memoizedState, 1)); const owners = []; let o = f._debugOwner; while (o) { if (isComp(o)) owners.push(nameOf(o)); o = o._debugOwner } let p = f.return; while (p && !isComp(p)) p = p.return; return { props, hooks, owners, parent: p ? nameOf(p) : null } },
    start: () => { recording = [] },
    stop: () => { const r = recording; recording = null; return r.map((c) => { const seen = new Map(); for (const x of c) { const k = x.name + '|' + x.why; seen.set(k, (seen.get(k) || 0) + 1) } return [...seen].map(([k, n]) => { const [name, w] = k.split('|'); return name + (n > 1 ? ' ×' + n : '') + ' (' + w + ')' }) }) },
    setState: (name, index, value) => { const f = find(name, 0); const r = renderers.get(1); if (!f || !r?.overrideHookState) return false; r.overrideHookState(f, index, [], value); return true },
  }
})()`

// A stand-in for the Redux DevTools extension: the same globals Redux Toolkit and Zustand's devtools() look for.
const REDUX_EXT = String.raw`(() => {
  const stores = {}; let n = 0
  const clone = (s) => { try { return JSON.parse(JSON.stringify(s)) } catch { return s } }
  const ensure = (name) => (stores[name] ??= { log: [], listeners: [], jump: null, dispatch: null })
  const connect = (opts = {}) => { const name = opts.name || 'Instance ' + (++n); const s = ensure(name); return {
    init(state) { s.log.push({ action: { type: '@@INIT' }, state: clone(state) }) },
    send(action, state) { s.log.push({ action: typeof action === 'string' ? { type: action } : clone(action), state: clone(state) }) },
    subscribe(l) { s.listeners.push(l); s.jump ??= (state) => s.listeners.forEach((fn) => fn({ type: 'DISPATCH', payload: { type: 'JUMP_TO_STATE' }, state: JSON.stringify(state) })); return () => {} },
    unsubscribe() {}, error() {} } }
  window.__REDUX_DEVTOOLS_EXTENSION__ = { connect, disconnect() {}, send() {}, listen() {}, open() {} }
  const compose = (...fns) => fns.length ? fns.reduce((a, b) => (...args) => a(b(...args))) : (x) => x
  window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ = (...first) => {
    const make = (opts) => (...enhancers) => (createStore) => (reducer, preloaded) => {
      const name = opts.name || 'Instance ' + (++n); const s = ensure(name)
      const JUMP = '@@devtools/JUMP'
      const lifted = (state, action) => { if (action.type === JUMP) return action.state; const next = reducer(state, action); s.log.push({ action: action.type.startsWith('@@redux/INIT') ? { type: '@@INIT' } : clone(action), state: clone(next) }); return next }
      const store = compose(...enhancers)(createStore)(lifted, preloaded)
      s.jump = (state) => store.dispatch({ type: JUMP, state })
      s.dispatch = (a) => store.dispatch(a)
      return store
    }
    if (first.length === 1 && typeof first[0] === 'object') return make(first[0])
    return make({})(...first)
  }
  window.__isoRedux = {
    stores: () => Object.keys(stores),
    get: (name) => stores[name ?? Object.keys(stores)[0]],
  }
})()`

async function openPage(path, opts = {}) {
  browser ??= await startBrowser()
  const { send, listeners } = browser
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const cmd = (m, p) => send(m, p, sessionId)
  const host = opts.host ?? 'localhost'
  const originUrl = `http://${host}:${PORT}`

  const net = new Map()
  let netOrder = []
  let netSeen = 0
  const logs = []
  const scripts = new Map()
  const sheets = new Map()
  let pausedEvt = null
  let pauseWaiters = []
  let lastStep = false
  const overrides = []
  let fetchOn = false

  listeners.add((msg) => {
    if (msg.sessionId !== sessionId) return
    const p = msg.params
    switch (msg.method) {
      case 'Runtime.consoleAPICalled': {
        const text = p.args.map((a) => show(a)).join(' ')
        const kind = p.type === 'warning' ? 'warn · ' : p.type === 'error' ? 'error · ' : ''
        out(`browser · ${kind}${text.split('\n')[0]}`)
        logs.push({ text, args: p.args })
        break
      }
      case 'Runtime.exceptionThrown': {
        const d = p.exceptionDetails
        // An unhandled rejection is labelled as DevTools labels it; other uncaught errors print as before.
        const inPromise = /\(in promise\)/.test(d.text ?? '') ? 'Uncaught (in promise) ' : ''
        out(`browser · error · ${inPromise}${String(d.exception?.description ?? d.text).split('\n')[0]}`)
        break
      }
      case 'Log.entryAdded': {
        const e = p.entry
        if (e.source === 'network' && /Failed to load resource/.test(e.text)) break
        if (e.level === 'error' || e.level === 'warning')
          out(`browser · ${e.level === 'warning' ? 'warn' : 'error'} · ${e.text.split('\n')[0].replaceAll(`localhost:${PORT}`, 'localhost:5300')}`)
        break
      }
      case 'Network.requestWillBeSent': {
        if (p.request.url.startsWith('data:')) break
        const prev = net.get(p.requestId)
        const r = { id: p.requestId, url: p.request.url, method: p.request.method, type: (p.type ?? 'Other').toLowerCase(), initiator: p.initiator, requestHeaders: p.request.headers, postData: p.request.postData }
        if (prev && p.redirectResponse) netOrder.push({ ...prev, status: p.redirectResponse.status })
        net.set(p.requestId, r)
        netOrder.push(r)
        break
      }
      case 'Network.requestWillBeSentExtraInfo': {
        const r = net.get(p.requestId)
        if (r) r.requestHeaders = { ...r.requestHeaders, ...p.headers }
        break
      }
      case 'Network.requestServedFromCache': {
        const r = net.get(p.requestId)
        if (r) r.memory = true
        break
      }
      case 'Network.responseReceived': {
        const r = net.get(p.requestId)
        if (!r) break
        Object.assign(r, { status: p.response.status, responseHeaders: p.response.headers, disk: p.response.fromDiskCache, sw: p.response.fromServiceWorker, timing: p.response.timing, mime: p.response.mimeType })
        break
      }
      case 'Network.responseReceivedExtraInfo': {
        const r = net.get(p.requestId)
        if (r) {
          r.rawStatus = p.statusCode
          r.blockedCookies = p.blockedCookies
        }
        break
      }
      case 'Network.loadingFailed': {
        const r = net.get(p.requestId)
        if (r) r.failed = p.blockedReason ? `blocked: ${p.blockedReason}` : p.corsErrorStatus ? `CORS error: ${p.corsErrorStatus.corsError}` : p.canceled ? 'canceled' : p.errorText
        break
      }
      case 'Network.loadingFinished': {
        const r = net.get(p.requestId)
        if (r) r.bytes = p.encodedDataLength
        break
      }
      case 'DOM.documentUpdated':
        docRoot = null
        break
      case 'Debugger.scriptParsed':
        scripts.set(p.scriptId, p.url)
        break
      case 'CSS.styleSheetAdded':
        sheets.set(p.header.styleSheetId, p.header.sourceURL || (p.header.isInline ? 'index.html' : ''))
        break
      case 'Debugger.paused':
        pausedEvt = p
        for (const w of pauseWaiters) w()
        pauseWaiters = []
        break
      case 'Debugger.resumed':
        pausedEvt = null
        break
      case 'Fetch.requestPaused': {
        const o = overrides.find((x) => p.request.url.includes(x.pattern))
        if (!o) {
          cmd('Fetch.continueRequest', { requestId: p.requestId }).catch(() => {})
          break
        }
        const headers = Object.entries({ 'Content-Type': 'text/plain', ...o.headers }).map(([name, value]) => ({ name, value: String(value) }))
        cmd('Fetch.fulfillRequest', { requestId: p.requestId, responseCode: o.status ?? 200, responseHeaders: headers, body: Buffer.from(o.body ?? '').toString('base64') }).catch(() => {})
        break
      }
    }
  })

  await cmd('Runtime.enable')
  await cmd('Page.enable')
  await cmd('Log.enable')
  await cmd('Network.enable')
  await cmd('Network.setBlockedURLs', { urls: ['*/favicon.ico'] })
  await cmd('Debugger.enable')
  await cmd('DOM.enable')
  await cmd('CSS.enable')
  await cmd('Emulation.setDeviceMetricsOverride', { width: opts.width ?? 800, height: opts.height ?? 600, deviceScaleFactor: 1, mobile: false })
  if (opts.react) await cmd('Page.addScriptToEvaluateOnNewDocument', { source: REACT_HOOK })
  if (opts.redux) await cmd('Page.addScriptToEvaluateOnNewDocument', { source: REDUX_EXT })
  if (opts.extension) {
    const code = files.get(opts.extension)
    if (code == null) throw new Error(`no file called ${opts.extension}`)
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `document.addEventListener('DOMContentLoaded', () => {\n${code}\n})`, worldName: 'extension' })
  }

  const isPaused = () => pausedEvt !== null
  // Wait for an action to finish, or for the debugger to pause it (a paused page never answers).
  const orPause = (promise) => Promise.race([promise.catch((e) => (isPaused() ? null : Promise.reject(e))), new Promise((r) => pauseWaiters.push(r))])
  const evaluate = async (expression, extra = {}) => {
    const r = await orPause(cmd('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, ...extra }))
    if (!r) return undefined
    if (r.exceptionDetails) throw new Error(String(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text).split('\n')[0])
    return r.result?.value
  }
  const settle = async () => {
    for (let i = 0; i < 100; i++) {
      await sleep(80)
      if (isPaused()) return
      const ready = await cmd('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }).catch(() => null)
      if (ready?.result?.value === 'complete') break
    }
    await sleep(400)
  }
  // One document per page load: asking for it again would reset node ids (and drop forced :hover states).
  let docRoot = null
  const getRoot = async () => (docRoot ??= (await cmd('DOM.getDocument', { depth: -1 })).root)
  const nodeId = async (sel) => {
    const root = await getRoot()
    const { nodeId } = await cmd('DOM.querySelector', { nodeId: root.nodeId, selector: sel })
    if (!nodeId) throw new Error(`no element matches ${sel}`)
    return nodeId
  }
  const center = async (sel) => {
    const { model } = await cmd('DOM.getBoxModel', { nodeId: await nodeId(sel) })
    const q = model.border
    return { x: (q[0] + q[4]) / 2, y: (q[1] + q[5]) / 2 }
  }
  const act = async (fn) => {
    await orPause(fn())
    if (!isPaused()) await sleep(250)
  }
  const q = JSON.stringify

  const page = {
    go: async (p = '/') => {
      await cmd('Page.navigate', { url: /^https?:/.test(p) ? p : originUrl + p })
      await settle()
    },
    reload: async ({ hard = false, empty = false } = {}) => {
      if (empty) await cmd('Network.clearBrowserCache')
      await cmd('Page.reload', { ignoreCache: hard || empty })
      await settle()
    },
    eval: (js) => evaluate(js),
    text: (sel = 'body') => evaluate(`document.querySelector(${q(sel)})?.innerText.trim() ?? null`),
    html: (sel = 'body') => evaluate(`document.querySelector(${q(sel)})?.outerHTML ?? null`),
    source: async () => {
      const doc = netOrder.filter((r) => r.type === 'document').at(-1)
      if (!doc) return null
      const { body: b, base64Encoded } = await cmd('Network.getResponseBody', { requestId: doc.id })
      return (base64Encoded ? Buffer.from(b, 'base64').toString() : b).trimEnd()
    },
    click: (sel) =>
      act(async () => {
        const { x, y } = await center(sel)
        await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
        await cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
        await cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
      }),
    hover: (sel) =>
      act(async () => {
        const { x, y } = await center(sel)
        await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
      }),
    type: (sel, text) =>
      act(async () => {
        await evaluate(`document.querySelector(${q(sel)}).focus()`)
        for (const ch of text) await cmd('Input.dispatchKeyEvent', { type: 'char', text: ch })
      }),
    press: (key) =>
      act(async () => {
        const codes = { Enter: 13, Escape: 27, Tab: 9, ArrowDown: 40, ArrowUp: 38 }
        const k = { key, code: key, windowsVirtualKeyCode: codes[key] ?? key.toUpperCase().charCodeAt(0), text: key === 'Enter' ? '\r' : undefined }
        await cmd('Input.dispatchKeyEvent', { type: 'keyDown', ...k })
        await cmd('Input.dispatchKeyEvent', { type: 'keyUp', ...k })
      }),

    // Console
    console: async (expr) => {
      const r = await orPause(cmd('Runtime.evaluate', { expression: expr, includeCommandLineAPI: true, generatePreview: true, awaitPromise: true, replMode: true, objectGroup: 'console' }))
      if (!r) return undefined
      if (r.exceptionDetails) return `Uncaught ${String(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text).split('\n')[0]}`
      return show(r.result, false)
    },
    inspect: async (sel) => {
      const root = await getRoot()
      const { nodeId: id } = await cmd('DOM.querySelector', { nodeId: root.nodeId, selector: sel })
      const { node } = await cmd('DOM.describeNode', { nodeId: id })
      await cmd('DOM.setInspectedNode', { nodeId: id })
      return node.localName
    },
    logs: () =>
      logs.map((l) => ({
        text: l.text,
        expand: async () => {
          const o = l.args.find((a) => a.objectId)
          if (!o) return l.text
          const { result } = await cmd('Runtime.getProperties', { objectId: o.objectId, ownProperties: true, generatePreview: true })
          const props = result.filter((x) => x.enumerable && x.value)
          if (o.subtype === 'array') return `[${props.filter((x) => /^\d+$/.test(x.name)).map((x) => show(x.value, false)).join(', ')}]`
          return `{${props.map((x) => `${x.name}: ${show(x.value, false)}`).join(', ')}}`
        },
      })),

    // Elements
    styles: async (sel) => {
      const id = await nodeId(sel)
      const r = await cmd('CSS.getMatchedStylesForNode', { nodeId: id })
      const blocks = []
      if (r.inlineStyle?.cssProperties?.length) blocks.push({ selector: 'element.style', style: r.inlineStyle, where: 'inline' })
      for (const m of [...(r.matchedCSSRules ?? [])].reverse()) {
        if (m.rule.origin !== 'regular') continue
        const sel2 = m.matchingSelectors.map((i) => m.rule.selectorList.selectors[i].text).join(', ')
        const line = m.rule.style.range ? m.rule.style.range.startLine + 1 : null
        const sheet = fileOf(sheets.get(m.rule.styleSheetId))
        blocks.push({ selector: sel2, style: m.rule.style, where: sheet ? `${sheet}${line != null ? ':' + line : ''}` : '' })
      }
      const won = new Map()
      const lines = []
      const decls = []
      for (const b of blocks)
        for (const p of b.style.cssProperties) {
          if (!p.text || p.disabled) continue
          decls.push({ b, p })
        }
      for (const { b, p } of decls.filter((d) => d.p.important).concat(decls.filter((d) => !d.p.important))) {
        const invalid = p.parsedOk === false
        const taken = won.has(p.name)
        if (!invalid && !taken) won.set(p.name, true)
        const v = p.value + (p.important && !/!important/.test(p.value) ? ' !important' : '')
        lines.push({ order: decls.findIndex((d) => d.p === p), text: `${p.name}: ${v} · ${b.selector}${b.where ? ' · ' + b.where : ''}${invalid ? ' · invalid' : taken ? ' · overridden' : ''}` })
      }
      return lines.sort((a, b) => a.order - b.order).map((l) => l.text)
    },
    computed: async (sel, ...props) => {
      const { computedStyle } = await cmd('CSS.getComputedStyleForNode', { nodeId: await nodeId(sel) })
      const o = {}
      for (const p of props) o[p] = computedStyle.find((x) => x.name === p)?.value ?? null
      return o
    },
    force: async (sel, ...states) => {
      await cmd('CSS.forcePseudoState', { nodeId: await nodeId(sel), forcedPseudoClasses: states.map((s) => s.replace(/^:/, '')) })
    },

    // Sources
    pause: async (f, line, { condition } = {}) => {
      const r = await cmd('Debugger.setBreakpointByUrl', { urlRegex: f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', lineNumber: line - 1, condition })
      return r.breakpointId
    },
    log: async (f, line, expr) => {
      await cmd('Debugger.setBreakpointByUrl', { urlRegex: f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', lineNumber: line - 1, condition: `console.log(${expr}), false` })
    },
    breakOn: async (what) => {
      if (what === 'click' || /^(keydown|input|submit|load)$/.test(what)) return cmd('DOMDebugger.setEventListenerBreakpoint', { eventName: what })
      if (typeof what === 'string' && what.startsWith('fetch')) return cmd('DOMDebugger.setXHRBreakpoint', { url: what.slice(6) })
      const [kind, sel] = Object.entries(what)[0]
      const type = { subtree: 'subtree-modified', attributes: 'attribute-modified', removal: 'node-removed' }[kind]
      return cmd('DOMDebugger.setDOMBreakpoint', { nodeId: await nodeId(sel), type })
    },
    onExceptions: (state) => cmd('Debugger.setPauseOnExceptions', { state }),
    ignore: (...patterns) => cmd('Debugger.setBlackboxPatterns', { patterns }),
    clearBreakpoints: async () => {
      await cmd('Debugger.disable')
      await cmd('Debugger.enable')
    },
    paused: async () => {
      if (!pausedEvt) await Promise.race([new Promise((r) => pauseWaiters.push(r)), sleep(3000)])
      const p = pausedEvt
      if (!p) return null
      const top = p.callFrames[0]
      const vars = async (scope) => {
        if (!scope) return {}
        const { result } = await cmd('Runtime.getProperties', { objectId: scope.object.objectId, ownProperties: true, generatePreview: true })
        const o = {}
        for (const x of result) o[x.name] = x.value ? show(x.value, false) : '<uninitialized>'
        return o
      }
      const scope = {}
      for (const s of top.scopeChain) {
        if (s.type === 'block' || s.type === 'local') Object.assign(scope, await vars(s))
        if (s.type === 'local') break
      }
      const closure = await vars(top.scopeChain.find((s) => s.type === 'closure'))
      const script = await vars(top.scopeChain.find((s) => s.type === 'script'))
      const ignoredUrl = (u) => !u
      let reason = { EventListener: 'event listener', XHR: 'fetch', DOM: 'DOM change', exception: 'exception', promiseRejection: 'exception' }[p.reason]
      if (p.reason === 'EventListener') reason = `${String(p.data?.eventName ?? '').replace('listener:', '')} listener`
      if (!reason) reason = p.hitBreakpoints?.length ? 'breakpoint' : lastStep ? 'step' : 'debugger statement'
      const url = scripts.get(top.location.scriptId) || top.url
      const frames = p.callFrames.filter((f) => !ignoredUrl(scripts.get(f.location.scriptId) || f.url))
      return {
        reason,
        at: `${fileOf(url)}:${top.location.lineNumber + 1}`,
        fn: top.functionName || '(anonymous)',
        scope,
        closure,
        script,
        stack: frames.map((f) => `${f.functionName || '(anonymous)'} · ${fileOf(scripts.get(f.location.scriptId) || f.url)}:${f.location.lineNumber + 1}`),
        ...(p.reason === 'exception' ? { error: show(p.data, false) } : {}),
      }
    },
    step: async (how = 'over') => {
      lastStep = true
      pausedEvt = null
      await cmd(`Debugger.step${how[0].toUpperCase()}${how.slice(1)}`)
      await Promise.race([new Promise((r) => pauseWaiters.push(r)), sleep(3000)])
    },
    resume: async () => {
      lastStep = false
      pausedEvt = null
      await cmd('Debugger.resume')
      await sleep(250)
    },

    // Network
    requests: () => {
      const list = netOrder.slice(netSeen)
      netSeen = netOrder.length
      return list.filter((r) => !r.url.endsWith('/favicon.ico')).map((r) => {
        const init = r.initiator
        const frame = init?.stack?.callFrames?.[0]
        const from = frame ? `${fileOf(frame.url)}:${frame.lineNumber + 1}` : init?.url ? `${fileOf(init.url)}${init.lineNumber != null ? ':' + (init.lineNumber + 1) : ''}` : init?.type === 'other' ? '' : ''
        let status = r.failed ? r.failed : r.status == null ? 'pending' : String(r.status)
        if (!r.failed && r.status != null) {
          // A service worker's Cache Storage answer also reports fromDiskCache; DevTools shows it as (ServiceWorker).
          if (r.memory) status += ' (memory cache)'
          else if (r.sw) status += ' (ServiceWorker)'
          else if (r.disk) status += ' (disk cache)'
          else if (r.rawStatus === 304) status = '304'
        }
        return [`${r.method} ${short(r.url)}`, status, r.type, from].filter(Boolean).join(' · ')
      })
    },
    request: (part) => {
      const r = [...netOrder].reverse().find((x) => x.url.includes(part))
      if (!r) return null
      const t = r.timing
      const phases = {}
      if (t) {
        const span = (a, b) => (a >= 0 && b >= 0 ? b - a : 0)
        if (span(t.dnsStart, t.dnsEnd)) phases.dns = ms(span(t.dnsStart, t.dnsEnd))
        if (span(t.connectStart, t.connectEnd)) phases.connect = ms(span(t.connectStart, t.connectEnd))
        phases.waiting = ms(span(t.sendEnd, t.receiveHeadersStart ?? t.receiveHeadersEnd))
      }
      const lower = (h) => Object.fromEntries(Object.entries(h ?? {}).map(([k, v]) => [k.toLowerCase(), v]))
      return { method: r.method, url: short(r.url), status: r.failed ?? r.status, type: r.type, requestHeaders: lower(r.requestHeaders), responseHeaders: lower(r.responseHeaders), timing: phases, body: r.postData ?? null, blockedCookies: (r.blockedCookies ?? []).map((b) => `${(b.cookie?.name ?? b.cookieLine.split('=')[0]).trim()} · ${b.blockedReasons.join(', ')}`) }
    },
    throttle: async (preset) => {
      const P = { 'slow-3g': [400, 50000, 50000], 'fast-4g': [60, 1125000, 375000] }
      if (preset === 'offline') return cmd('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
      if (!preset) return cmd('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
      const [latency, down, up] = P[preset]
      return cmd('Network.emulateNetworkConditions', { offline: false, latency, downloadThroughput: down, uploadThroughput: up })
    },
    block: (...patterns) => cmd('Network.setBlockedURLs', { urls: ['*/favicon.ico', ...patterns.map((p) => (p.includes('*') ? p : `*${p}*`))] }),
    disableCache: (on = true) => cmd('Network.setCacheDisabled', { cacheDisabled: on }),
    override: async (pattern, res) => {
      overrides.unshift({ pattern, ...(typeof res === 'string' ? { body: res, headers: { 'Content-Type': /\.js(\?|$)/.test(pattern) ? 'text/javascript' : /\.css/.test(pattern) ? 'text/css' : /^\s*[[{]/.test(res) ? 'application/json' : 'text/html' } } : res) })
      if (!fetchOn) {
        fetchOn = true
        await cmd('Fetch.enable', { patterns: [{ urlPattern: '*' }] })
      }
    },
    asFetch: (part) => {
      const r = [...netOrder].reverse().find((x) => x.url.includes(part))
      if (!r) return null
      const h = Object.fromEntries(Object.entries(r.requestHeaders ?? {}).filter(([k]) => !/^(sec-|user-agent|referer|accept-|origin|connection|host|cookie|pragma|cache-control|upgrade)/i.test(k)).map(([k, v]) => [k.toLowerCase(), v]))
      const init = { headers: h, ...(r.postData ? { body: r.postData } : {}), method: r.method }
      return `fetch(${JSON.stringify(r.url.replace(`:${PORT}`, ':5300'))}, ${JSON.stringify(init, null, 2)});`
    },
    asCurl: (part) => {
      const r = [...netOrder].reverse().find((x) => x.url.includes(part))
      if (!r) return null
      const h = Object.entries(r.requestHeaders ?? {}).filter(([k]) => !/^(sec-|user-agent|referer|accept-|origin|connection|host|pragma|cache-control|upgrade)/i.test(k))
      return [`curl '${r.url}'`, ...h.map(([k, v]) => `  -H '${k.toLowerCase()}: ${v}'`), ...(r.postData ? [`  --data-raw '${r.postData}'`] : []), ...(r.method !== 'GET' && !r.postData ? [`  -X ${r.method}`] : [])].join(' \\\n')
    },

    // Application
    cookies: async () => {
      const { cookies } = await cmd('Network.getCookies', { urls: [originUrl + '/'] })
      return cookies.map((c) => [`${c.name}=${c.value}`, c.httpOnly && 'HttpOnly', c.secure && 'Secure', c.sameSite && `SameSite=${c.sameSite}`, c.session ? 'Session' : 'Expires'].filter(Boolean).join(' · '))
    },
    storage: () => evaluate('Object.fromEntries(Object.entries(localStorage))'),
    clearSiteData: async () => {
      await cmd('Storage.clearDataForOrigin', { origin: originUrl, storageTypes: 'all' })
    },

    // Performance
    perf: async (fn) => {
      const events = []
      const onData = (msg) => {
        if (msg.method === 'Tracing.dataCollected') events.push(...msg.params.value)
      }
      listeners.add(onData)
      const done = new Promise((r) => listeners.add((msg) => msg.method === 'Tracing.tracingComplete' && r()))
      await send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,loading', transferMode: 'ReportEvents' })
      await fn()
      await sleep(300)
      await send('Tracing.end')
      await done
      listeners.delete(onData)
      const mains = new Set(events.filter((e) => e.ph === 'M' && e.name === 'thread_name' && e.args?.name === 'CrRendererMain').map((e) => `${e.pid}:${e.tid}`))
      const onMain = (e) => mains.has(`${e.pid}:${e.tid}`)
      const tasks = events.filter((e) => e.name === 'RunTask' && onMain(e) && e.dur)
      const long = tasks.filter((e) => e.dur / 1000 > 50)
      const shifts = events.filter((e) => e.name === 'LayoutShift' && !e.args?.data?.had_recent_input)
      return {
        longTasks: long.length,
        longest: long.length ? ms(Math.max(...long.map((e) => e.dur / 1000))) : 'none',
        layouts: events.filter((e) => e.name === 'Layout' && onMain(e)).length,
        styles: events.filter((e) => e.name === 'UpdateLayoutTree' && onMain(e)).length,
        shifts: shifts.length,
        cls: Math.round(shifts.reduce((s, e) => s + (e.args?.data?.score ?? 0), 0) * 100) / 100,
      }
    },
    coverage: async (fn) => {
      await cmd('Profiler.enable')
      await cmd('Profiler.startPreciseCoverage', { callCount: false, detailed: true })
      await cmd('CSS.startRuleUsageTracking')
      await fn()
      await sleep(200)
      const { result } = await cmd('Profiler.takePreciseCoverage')
      const { ruleUsage } = await cmd('CSS.stopRuleUsageTracking')
      await cmd('Profiler.stopPreciseCoverage')
      const report = {}
      for (const s of result) {
        if (!s.url.startsWith('http')) continue
        const name = fileOf(s.url)
        const { scriptSource } = await cmd('Debugger.getScriptSource', { scriptId: s.scriptId }).catch(() => ({ scriptSource: '' }))
        const used = new Uint8Array(scriptSource.length)
        for (const f of s.functions) for (const r of f.ranges) used.fill(r.count > 0 ? 1 : 0, r.startOffset, r.endOffset)
        const unused = used.length ? used.filter((x) => !x).length / used.length : 0
        report[name] = `${Math.round(unused * 100)}% unused`
      }
      // The protocol reports the rules that matched; the page's CSSOM counts them all.
      const used = new Map()
      for (const u of ruleUsage) if (u.used) {
        const name = fileOf(sheets.get(u.styleSheetId)) || 'inline <style>'
        used.set(name, (used.get(name) ?? 0) + 1)
      }
      const totals = await evaluate(`[...document.styleSheets].map((s) => [s.href ? s.href.split('/').pop() : 'inline <style>', s.cssRules.length])`)
      for (const [n, all] of totals) report[n] = `${all - (used.get(n) ?? 0)} of ${all} rules unused`
      return report
    },

    // Device mode and rendering
    emulate: async (o = {}) => {
      if (o.width || o.height || o.dpr || o.mobile !== undefined)
        await cmd('Emulation.setDeviceMetricsOverride', { width: o.width ?? 800, height: o.height ?? 600, deviceScaleFactor: o.dpr ?? 1, mobile: !!o.mobile })
      if (o.touch !== undefined) await cmd('Emulation.setTouchEmulationEnabled', { enabled: !!o.touch, maxTouchPoints: o.touch ? 5 : 1 })
      const features = []
      if (o.colorScheme) features.push({ name: 'prefers-color-scheme', value: o.colorScheme })
      if (o.reducedMotion) features.push({ name: 'prefers-reduced-motion', value: o.reducedMotion })
      if (features.length) await cmd('Emulation.setEmulatedMedia', { features })
      if (o.cpu) await cmd('Emulation.setCPUThrottlingRate', { rate: o.cpu })
      if (o.ua) await cmd('Emulation.setUserAgentOverride', { userAgent: o.ua })
    },

    // Accessibility
    ax: async (sel = 'body') => {
      const { nodes } = await cmd('Accessibility.getFullAXTree')
      const byId = new Map(nodes.map((n) => [n.nodeId, n]))
      const { node } = await cmd('DOM.describeNode', { nodeId: await nodeId(sel) })
      const start = nodes.find((n) => n.backendDOMNodeId === node.backendNodeId)
      if (!start) return []
      const lines = []
      const visit = (n, d) => {
        const role = n.role?.value
        const skip = n.ignored || role === 'StaticText' || role === 'InlineTextBox' || role === 'none' || false
        const nm = n.name?.value
        if (!skip) {
          const props = (n.properties ?? []).filter((p) => ['focusable', 'checked', 'expanded', 'disabled', 'level', 'required', 'invalid'].includes(p.name) && p.value?.value !== false && p.value?.value !== 'false').map((p) => (p.value?.value === true || p.value?.value === 'true' ? p.name : `${p.name}=${p.value?.value}`))
          lines.push(`${'  '.repeat(d)}${role}${nm ? ` "${nm}"` : ' (no name)'}${props.length ? ' · ' + props.join(' · ') : ''}`)
        }
        for (const c of n.childIds ?? []) if (byId.has(c)) visit(byId.get(c), skip ? d : d + 1)
      }
      visit(start, 0)
      return lines
    },
    contrast: async (sel) => {
      const id = await nodeId(sel)
      const { backgroundColors, computedFontSize, computedFontWeight } = await cmd('CSS.getBackgroundColors', { nodeId: id })
      const { computedStyle } = await cmd('CSS.getComputedStyleForNode', { nodeId: id })
      const parse = (s) => s.match(/[\d.]+/g).map(Number)
      const lum = ([r, g, b]) => {
        const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
      }
      const [fr, fg, fb, fa = 1] = parse(computedStyle.find((x) => x.name === 'color').value)
      const [br, bg, bb] = parse(backgroundColors?.[0] ?? 'rgb(255, 255, 255)')
      const mix = (f, b) => f * fa + b * (1 - fa)
      const L1 = lum([mix(fr, br), mix(fg, bg), mix(fb, bb)])
      const L2 = lum([br, bg, bb])
      const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)
      const px = parseFloat(computedFontSize)
      const large = px >= 24 || (px >= 18.66 && parseInt(computedFontWeight) >= 700)
      const need = large ? 3 : 4.5
      return `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1 · AA ${ratio >= need ? 'pass' : 'fail'}${large ? ' (large text)' : ''}`
    },

    // React DevTools stand-in
    react: {
      tree: () => evaluate('window.__isoReact?.tree() ?? null'),
      inspect: (name, n = 0) => evaluate(`window.__isoReact.inspect(${q(name)}, ${n})`),
      profile: async (fn) => {
        await evaluate('window.__isoReact.start()')
        await fn()
        await sleep(150)
        return evaluate('window.__isoReact.stop()')
      },
      setState: async (name, index, value) => {
        const ok = await evaluate(`window.__isoReact.setState(${q(name)}, ${index}, ${q(value)})`)
        await sleep(250)
        return ok
      },
    },

    // Redux DevTools stand-in
    redux: {
      stores: () => evaluate('window.__isoRedux.stores()'),
      log: (store) => evaluate(`window.__isoRedux.get(${q(store)}).log.map((e, i) => i + ' ' + e.action.type)`),
      state: (i, store) => evaluate(`window.__isoRedux.get(${q(store)}).log[${i}].state`),
      diff: async (i, store) => {
        const [a, b] = await evaluate(`(() => { const l = window.__isoRedux.get(${q(store)}).log; return [l[${i} - 1]?.state ?? null, l[${i}].state] })()`)
        const lines = []
        const walk = (x, y, path) => {
          if (JSON.stringify(x) === JSON.stringify(y)) return
          if (x && y && typeof x === 'object' && typeof y === 'object') {
            for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], path ? `${path}.${k}` : k)
            return
          }
          lines.push(`${path}: ${x === undefined ? '(added)' : JSON.stringify(x)} → ${y === undefined ? '(removed)' : JSON.stringify(y)}`)
        }
        walk(a, b, '')
        return lines
      },
      jump: async (i, store) => {
        await evaluate(`(() => { const s = window.__isoRedux.get(${q(store)}); s.jump(s.log[${i}].state) })()`)
        await sleep(250)
      },
      dispatch: async (action, store) => {
        await evaluate(`window.__isoRedux.get(${q(store)}).dispatch(${q(action)})`)
        await sleep(250)
      },
    },
  }
  return page
}

function finish(msg, code) {
  clearTimeout(killAt)
  if (msg) out(msg)
  server.close()
  server.closeAllConnections?.()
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

try {
  globalThis.wait = sleep
  globalThis.origin = (host = 'localhost') => `http://${host}:${PORT}`
  globalThis.served = () => {
    const r = serverLog
    serverLog = []
    return r
  }
  globalThis.open = async (path, opts = {}) => {
    const p = await openPage(path, opts)
    if (path) await p.go(path)
    return p
  }
  const runFile = join(dir, 'run.mjs')
  writeFileSync(runFile, driver)
  await import(pathToFileURL(runFile).href)
  await sleep(150)
  finish('', 0)
} catch (e) {
  out(`error · ${String(e?.message ?? e).split('\n')[0]}`)
  finish('(exit 1)', 1)
}
