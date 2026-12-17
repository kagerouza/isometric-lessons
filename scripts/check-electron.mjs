/**
 * Run an Electron sample for real and print what happened.
 *
 *   node scripts/check-electron.mjs sample.js
 *
 * A sample is one listing. The part before any marker is main.js; a line `// @file: preload.js` (or index.html,
 * worker.js, …) at column 0 starts another file in the same folder, so the main process finds it at
 * `path.join(__dirname, 'preload.js')`. The app runs with the project's Electron (node_modules/electron) and:
 *
 * - every BrowserWindow is created hidden (show: false), so nothing flashes on screen;
 * - userData points into a throwaway folder, so nothing is written to the real AppData;
 * - console.log in the main process prints as `main · …`, a page's console as `page · …`, and a utilityProcess's
 *   stdout as `utility · …`, in the order they arrive;
 * - an uncaught exception or rejection in main prints `main · Uncaught Error: …` and quits (no error dialog);
 * - Electron's own security warnings, GPU noise and stack frames (`    at …` lines) are left out, and an
 *   error a handler throws prints as Electron's first line only (`main · Error occurred in handler for 'x': …`);
 * - the app folder prints as `<app>` and userData as `<userData>`.
 *
 * The sample must quit on its own (`app.quit()`); after 30 s the checker kills it by PID and prints `timeout`.
 */
import { spawn, execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { createRequire } from 'node:module'

const src = readFileSync(resolve(process.argv[2]), 'utf8').replace(/\r\n/g, '\n')
const root = mkdtempSync(join(tmpdir(), 'check-electron-'))
const app = join(root, 'app')
const userData = join(root, 'userData')
mkdirSync(app)

// Split the listing into files.
const files = { 'main.js': [] }
let current = 'main.js'
for (const line of src.split('\n')) {
  const m = line.match(/^\/\/ @file: (\S+)\s*$/)
  if (m) {
    current = m[1]
    files[current] = []
  } else files[current].push(line)
}
for (const [name, lines] of Object.entries(files)) {
  mkdirSync(dirname(join(app, name)), { recursive: true })
  writeFileSync(join(app, name), lines.join('\n').trim() + '\n')
}

const boot = `
const Module = require('module')
const util = require('util')
const real = require('electron')
const out = (...a) => process.stdout.write(util.format(...a) + '\\n')
console.log = (...a) => out('main ·', util.format(...a))
console.error = (...a) => out('main ·', util.format(...a))
class BrowserWindow extends real.BrowserWindow {
  constructor(o = {}) { super({ ...o, show: false }) }
}
const fork = (path, args, o = {}) => {
  const child = real.utilityProcess.fork(path, args, { ...o, stdio: 'pipe' })
  const lines = (s) => { let buf = ''; s?.on('data', (d) => { buf += d; let i
    while ((i = buf.indexOf('\\n')) >= 0) { out('utility ·', buf.slice(0, i)); buf = buf.slice(i + 1) } }) }
  lines(child.stdout); lines(child.stderr)
  return child
}
const utilityProcess = new Proxy(real.utilityProcess, { get: (t, k) => (k === 'fork' ? fork : t[k]) })
const dialog = new Proxy(real.dialog, { get: (t, k) => (k === 'showErrorBox' ? () => {} : t[k]) })
const wrapped = new Proxy(real, {
  get: (t, k) => (k === 'BrowserWindow' ? BrowserWindow : k === 'utilityProcess' ? utilityProcess : k === 'dialog' ? dialog : t[k]),
})
const load = Module._load
Module._load = function (req, ...rest) { return req === 'electron' ? wrapped : load.call(this, req, ...rest) }
real.app.setPath('userData', ${JSON.stringify(userData)})
const fail = (e) => { out('main · Uncaught', e && e.name ? e.name + ': ' + e.message : String(e)); real.app.exit(1) }
process.on('uncaughtException', fail)
process.on('unhandledRejection', fail)
real.app.on('web-contents-created', (_, wc) => {
  wc.on('console-message', (ev) => out('page ·', ev.message))
  wc.on('preload-error', (_e, p, err) => out('page · preload error:', err.message))
})
require('./main.js')
`
writeFileSync(join(app, '__boot.js'), boot)
writeFileSync(join(app, 'package.json'), JSON.stringify({ name: 'sample', main: '__boot.js' }))

const electron = createRequire(import.meta.url)('electron')
const child = spawn(electron, [app], {
  env: { ...process.env, ELECTRON_DISABLE_SECURITY_WARNINGS: 'true', ELECTRON_ENABLE_LOGGING: '' },
  stdio: ['ignore', 'pipe', 'pipe'],
})
let stdout = ''
child.stdout.on('data', (d) => (stdout += d))
child.stderr.on('data', () => {})
let timedOut = false
const timer = setTimeout(() => {
  timedOut = true
  try {
    if (process.platform === 'win32') execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
    else child.kill('SIGKILL')
  } catch {}
}, 30_000)

child.on('close', () => {
  clearTimeout(timer)
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const fwd = (p) => p.replace(/\\/g, '/')
  let text = stdout.replace(/\r\n/g, '\n')
  // Stack frames Electron prints under a handler's error depend on its build: keep the error line only.
  // Electron logs a handler's thrown error with util.inspect: keep its first line, drop the rest of the object.
  // Electron 45 prints its security warnings (several lines each) even with ELECTRON_DISABLE_SECURITY_WARNINGS set: drop them.
  let inHandlerError = false
  let inSecurityWarning = false
  text = text
    .split('\n')
    .filter((l) => {
      if (/^(main|page|utility) · /.test(l)) {
        inHandlerError = l.startsWith('main · Error occurred in handler')
        inSecurityWarning = /^page · Electron Security Warning/.test(l)
        if (inSecurityWarning) return false
      } else if (inHandlerError || inSecurityWarning) return false
      return !/^\s+at /.test(l)
    })
    .join('\n')
  for (const [p, name] of [
    [userData, '<userData>'],
    [app, '<app>'],
  ]) {
    text = text.replace(new RegExp(esc(p), 'g'), name).replace(new RegExp(esc(fwd(p)), 'g'), name)
    text = text.replace(new RegExp(esc('file:///' + fwd(p)), 'g'), 'file://' + name)
  }
  process.stdout.write(text.replace(/^\n+/, '').trimEnd() + '\n')
  if (timedOut) console.log('timeout')
  rmSync(root, { recursive: true, force: true })
})
