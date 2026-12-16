/**
 * Run a Vue lesson sample for real and print what a lesson may show.
 *
 *   node scripts/check-vue.mjs sample.js
 *
 * Vue 3.5 (development build, so warnings show) and Pinia, in Node with a jsdom document that has an empty
 * `<div id="app">`. A sample is one listing:
 *   - the part before any marker is `main.js`, an ES module (top-level await works);
 *   - a column-0 line `// @file: Name.vue` starts a single-file component, compiled with Vue's own compiler
 *     (vue/compiler-sfc: `<script setup>` with its template inlined, or `<script>` + `<template>`; `lang="ts"` works;
 *     `<style>` is ignored). `import X from './Name.vue'` works from main.js and from other components;
 *   - a column-0 `// @file: main.js` line puts main.js after the components instead.
 * Helpers on globalThis: `click(sel)`, `type(sel, text)` (input event) and `tick()` all wait for Vue's next tick;
 * `html(sel = '#app')` returns innerHTML with Vue's empty comment nodes (`<!---->`, `<!--v-if-->`) kept.
 * If main.js has no `from 'vue'` import (quizzes), the common Vue imports are added in front of its first line (same
 * line, so line numbers stay).
 *
 * Output: console.log as is. console.warn / console.error print only their first argument's first line, as
 * `warn · …` / `error · …`. Vue's warnings print as `warn · [Vue warn]: <message> <extra args>` (an element as its opening
 * tag, a value as JSON; values JSON can't print, such as refs, are left out), without the component trace. Vue's one-time "<Suspense> is an experimental feature" notice
 * (console.info) is dropped. An uncaught error
 * prints `error · <message>` and `(exit 1)`. 30 s limit.
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import ts from 'typescript'
import { compileScript, compileTemplate, parse, rewriteDefault } from 'vue/compiler-sfc'

const file = process.argv[2]
if (!file) {
  console.error('usage: node scripts/check-vue.mjs <sample.js>')
  process.exit(1)
}
const root = resolve(import.meta.dirname, '..')
const src = readFileSync(resolve(file), 'utf8').replace(/\r\n/g, '\n')
const dir = join(root, 'node_modules/.cache/vue-check', Math.random().toString(36).slice(2, 10))
mkdirSync(dir, { recursive: true })

// Split the listing into files.
const files = new Map()
let name = 'main.js'
let buf = []
const flush = () => {
  const text = buf.join('\n')
  if (text.trim()) files.set(name, (files.get(name) ?? '') + text)
}
for (const line of src.split('\n')) {
  const m = line.match(/^(?:\/\/|<!--) @file: (\S+?)(?: -->)?\s*$/)
  if (m) {
    flush()
    name = m[1]
    buf = []
    continue
  }
  buf.push(line)
}
flush()

const VUE_PRELUDE = `import { ref, reactive, computed, watch, watchEffect, watchPostEffect, watchSyncEffect, onWatcherCleanup, nextTick, createApp, createSSRApp, defineComponent, defineAsyncComponent, h, onMounted, onUnmounted, onBeforeUnmount, onUpdated, onBeforeUpdate, onActivated, onDeactivated, onErrorCaptured, provide, inject, toRef, toRefs, toRaw, toValue, unref, isRef, isReactive, isProxy, readonly, shallowRef, shallowReactive, triggerRef, markRaw, effectScope, getCurrentInstance, KeepAlive, Suspense, Transition } from 'vue';`
const toJs = (code) =>
  ts.transpileModule(code, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: false },
  }).outputText
const fixImports = (code) => code.replace(/(from\s+['"]\.\/[^'"]+?\.vue)(['"])/g, '$1.mjs$2')

let n = 0
for (const [fname, text] of files) {
  if (fname.endsWith('.vue')) {
    const id = `data-v-${(n++).toString(16).padStart(8, '0')}`
    const { descriptor, errors } = parse(text, { filename: fname })
    if (errors.length) throw new Error(`${fname}: ${errors[0].message}`)
    let code
    if (descriptor.scriptSetup) {
      code = compileScript(descriptor, { id, inlineTemplate: true }).content
    } else {
      const script = descriptor.script ? compileScript(descriptor, { id }).content : 'export default {}'
      const tpl = descriptor.template
        ? compileTemplate({ source: descriptor.template.content, filename: fname, id }).code
        : 'export function render() {}'
      code = `${rewriteDefault(script, '_sfc_main')}\n${tpl}\n_sfc_main.render = render\nexport default _sfc_main`
    }
    code = code.replace(/export default \/\*@__PURE__\*\/_defineComponent\(\{/, `export default /*@__PURE__*/_defineComponent({ __name: '${fname.replace(/\.vue$/, '')}',`)
    writeFileSync(join(dir, `${fname}.mjs`), fixImports(toJs(code)))
  } else {
    let code = text
    if (fname === 'main.js' && !/from ['"]vue['"]/.test(code)) code = `${VUE_PRELUDE} ${code}`
    writeFileSync(join(dir, fname.replace(/\.(js|ts)$/, '.mjs')), fixImports(toJs(code)))
  }
}

writeFileSync(
  join(dir, 'dom.mjs'),
  `import { JSDOM } from 'jsdom'
const dom = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', { url: 'http://localhost/' })
const w = dom.window
for (const k of ['window', 'document', 'navigator', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'Text', 'Comment',
  'Event', 'MouseEvent', 'KeyboardEvent', 'InputEvent', 'CustomEvent', 'MutationObserver', 'getComputedStyle'])
  Object.defineProperty(globalThis, k, { value: k === 'window' ? w : w[k], configurable: true, writable: true })
const first = (a) => String(a[0] instanceof Error ? a[0].message : a[0] ?? '').split('\\n')[0]
// Vue's warnings pass the element or value as extra arguments, then the component trace after a "\\n" argument.
const show = (v) => v instanceof w.Element ? v.outerHTML.slice(0, v.outerHTML.indexOf('>') + 1)
  : v instanceof w.Node ? JSON.stringify(v.textContent) : typeof v === 'string' ? v : (() => { try { return JSON.stringify(v) ?? '' } catch { return '' } })()
const warnLine = (a) => { const i = a.findIndex((x, k) => k > 0 && typeof x === 'string' && x.startsWith('\\n')); const parts = (i < 0 ? a : a.slice(0, i)); return [first(parts), ...parts.slice(1).map(show).filter(Boolean)].join(' ').split('\\n')[0].trimEnd() }
console.warn = (...a) => process.stdout.write('warn · ' + warnLine(a) + '\\n')
const info = console.info
console.info = (...a) => { if (!String(a[0]).includes('<Suspense> is an experimental feature')) info(...a) }
console.error = (...a) => process.stdout.write('error · ' + first(a) + '\\n')
process.on('uncaughtException', (e) => { process.stdout.write('error · ' + String(e?.message ?? e).split('\\n')[0] + '\\n'); process.exit(1) })
process.on('unhandledRejection', (e) => { process.stdout.write('error · ' + String(e?.message ?? e).split('\\n')[0] + '\\n'); process.exit(1) })
const { nextTick } = await import('vue')
const q = (sel) => { const el = document.querySelector(sel); if (!el) throw new Error('no element ' + sel); return el }
globalThis.tick = () => nextTick()
globalThis.click = async (sel) => { q(sel).dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await nextTick() }
globalThis.type = async (sel, text) => { const el = q(sel); el.value = text; el.dispatchEvent(new w.Event('input', { bubbles: true })); await nextTick() }
globalThis.html = (sel = '#app') => q(sel).innerHTML
`,
)
writeFileSync(join(dir, 'run.mjs'), `import './dom.mjs'\nawait import('./main.mjs')\n`)

const r = spawnSync(process.execPath, ['run.mjs'], { cwd: dir, encoding: 'utf8', timeout: 30000, env: { ...process.env, NODE_ENV: 'development' } })
let out = (r.stdout ?? '').replace(/\r\n/g, '\n')
const err = (r.stderr ?? '').replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim() && !/^\s+at /.test(l) && !/^Node\.js v/.test(l))
if (err.length) out += err.map((l) => `stderr · ${l}`).join('\n') + '\n'
if (r.error) out += `(${r.error.code === 'ETIMEDOUT' ? 'timed out after 30 s' : r.error.message})\n`
else if (r.status) out += `(exit ${r.status})\n`
process.stdout.write(out.trimEnd() + '\n')
rmSync(dir, { recursive: true, force: true })
