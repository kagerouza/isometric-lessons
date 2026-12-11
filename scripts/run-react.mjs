/**
 * Run a React sample in Node with jsdom and print what it logs, so lesson output is real.
 *
 *   node scripts/run-react.mjs path/to/sample.jsx
 *
 * The sample is a normal module: import from 'react' / 'react-dom/client', render into
 * document.getElementById('root'), and drive it like a user would. Helpers on globalThis:
 *   click(selector)   dispatches a click and lets React flush
 *   tick(ms = 0)      waits for timers, microtasks and React work
 *   type(selector, text) sets an input's value and fires input/change
 * Top-level await is allowed. StrictMode is not used unless the sample adds it.
 */
import { build } from 'esbuild'
import { JSDOM } from 'jsdom'
import { pathToFileURL } from 'node:url'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const file = process.argv[2]
if (!file) {
  console.error('usage: node scripts/run-react.mjs <sample.jsx>')
  process.exit(1)
}

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
})
const g = globalThis
for (const k of ['window', 'document', 'navigator', 'HTMLElement', 'Node', 'Event', 'MouseEvent', 'KeyboardEvent', 'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle', 'MessageChannel']) {
  if (k in dom.window && !(k in g && k === 'MessageChannel')) {
    try { g[k] = dom.window[k] } catch { Object.defineProperty(g, k, { value: dom.window[k], configurable: true }) }
  }
}
g.IS_REACT_ACT_ENVIRONMENT = false
g.tick = (ms = 0) => new Promise((r) => setTimeout(r, ms)).then(() => new Promise((r) => setTimeout(r, 0)))
g.click = async (sel) => {
  const el = document.querySelector(sel)
  if (!el) throw new Error(`click: no element matches ${sel}`)
  el.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }))
  await g.tick()
}
g.type = async (sel, text) => {
  const el = document.querySelector(sel)
  const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set
  setter.call(el, text)
  el.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
  await g.tick()
}

const out = join(mkdtempSync(join(tmpdir(), 'run-react-')), 'sample.mjs')
const result = await build({
  entryPoints: [resolve(file)],
  bundle: true,
  format: 'esm',
  platform: 'node',
  jsx: 'automatic',
  write: false,
  logLevel: 'silent',
  nodePaths: [resolve('node_modules')],
  define: { 'process.env.NODE_ENV': '"development"' },
  // Bundled CommonJS (e.g. react-dom/server) may require Node built-ins; give the ESM bundle a require.
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
})
writeFileSync(out, result.outputFiles[0].text)
await import(pathToFileURL(out).href)
await g.tick(20)
process.exit(0)
