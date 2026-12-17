import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/extensions-in-your-app`). open(…, { extension: 'ext.js' })
 * registers ext.js with Page.addScriptToEvaluateOnNewDocument in a separate world (worldName), run on DOMContentLoaded:
 * an isolated world, as Chrome runs a content script. The first tab has no extension, like a clean profile. Output
 * copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<h1>Cart</h1>
<ul><li>Tea</li><li>Milk</li></ul>
<button>Check out</button> <b id="out"></b>
<script src="/app.js"></script>

// @file: app.js
window.appState = { items: 2 }
const $ = (s) => document.querySelector(s)
$('button').onclick = () => {
  const n = document.querySelectorAll('li').length
  $('#out').textContent = n + ' items'
}

// @file: ext.js
const li = document.createElement('li')
li.textContent = 'Coupon: SAVE10'
document.querySelector('ul').append(li)
const h1 = document.querySelector('h1')
h1.textContent = 'Səbət'
const seen = typeof window.appState
console.log('ext sees appState:', seen)
window.extFlag = true

// @file: run.js
const clean = await open('/')
await clean.click('button')
console.log('clean:', await clean.text('#out'))
const page = await open('/', {
  extension: 'ext.js' })
await page.click('button')
console.log('with ext:', await page.text('#out'))
console.log(await page.html('ul'))
console.log('h1:', await page.text('h1'))
const flag = await page.eval('typeof extFlag')
console.log('page sees extFlag:', flag)`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or node at rest · ok: what your app made, correct ·
 * cost: put there or changed by the extension · idle: not visible from this world.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The scripts: your app and the extension's content script. */
  sent: Plate[]
  /** What DevTools shows (Elements, Console). */
  panel: Plate[]
  /** The page as it is now: the shared DOM. */
  live: Plate[]
}

const OUT = [
  'clean: 2 items',
  'browser · ext sees appState: undefined',
  'with ext: 3 items',
  '<ul><li>Tea</li><li>Milk</li><li>Coupon: SAVE10</li></ul>',
  'h1: Səbət',
  'page sees extFlag: undefined',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const scripts = (app: S = 'held', ext: S | null = 'held') => [p('s-app', 'app.js', app), ...(ext ? [p('s-ext', 'ext.js', ext)] : [])]
const dom = (h1 = 'h1 Cart', h1s: S = 'held', coupon: S | null = null, alert = false) => [
  p('l-h1', h1, h1s),
  p('l-tea', 'li Tea', 'held'),
  p('l-milk', 'li Milk', 'held'),
  ...(coupon ? [p('l-coupon', 'li Coupon', coupon, alert)] : []),
]

export const steps: Step[] = [
  {
    title: 'An app that counts its list',
    caption: 'The cart has two items. On Check out, app.js counts the <li> elements in the document and prints the number. It also keeps window.appState.',
    line: at("const n = document.querySelectorAll('li').length"),
    sent: scripts('focus', null),
    panel: [],
    live: dom(),
    out: [],
  },
  {
    title: 'Without the extension: 2 items',
    caption: 'The first tab has no extension, like a guest window or a fresh profile. The count is right. Reproducing here first tells you whether the bug is yours at all.',
    line: at("console.log('clean:'"),
    sent: scripts('focus', null),
    panel: [p('d-clean', 'clean: 2 items', 'ok')],
    live: dom(),
    out: upTo(1),
  },
  {
    title: 'A content script joins the page',
    caption: 'An extension’s content script runs inside your tab once the DOM is ready. It sees the same document your app sees, but runs in its own JavaScript world.',
    line: at("extension: 'ext.js' })"),
    sent: scripts('held', 'focus'),
    panel: [],
    live: dom(),
    out: upTo(1),
  },
  {
    title: 'Separate globals',
    caption: 'From the extension, window.appState is undefined: each world has its own window object and globals. Its console.log still lands in your Console, linked to the extension’s file.',
    line: at("console.log('ext sees appState:'"),
    sent: [p('s-app', 'appState', 'idle'), p('s-ext', 'ext.js', 'focus')],
    panel: [p('d-seen', 'appState: undef', 'focus')],
    live: dom(),
    out: upTo(2),
  },
  {
    title: 'A shared DOM: 3 items',
    caption: 'The extension appended an <li> to your list. Your code counts DOM nodes, so it now says 3. The bug report says “wrong count”; your code is unchanged.',
    line: at("document.querySelector('ul').append(li)"),
    sent: scripts('held', 'focus'),
    panel: [p('d-clean', 'clean: 2 items', 'ok'), p('d-ext', 'with ext: 3', 'cost', true)],
    live: dom('h1 Cart', 'held', 'cost', true),
    out: upTo(3),
  },
  {
    title: 'Elements shows the stranger',
    caption: 'Elements lists the coupon <li> like any other node. No JSX, template or file of yours creates it: a node you can’t find in your code is the first sign of an extension.',
    line: at('console.log(await page.html'),
    sent: scripts(),
    panel: [p('e-tea', '<li>Tea', 'held'), p('e-milk', '<li>Milk', 'held'), p('e-cpn', '<li>Coupon…', 'cost', true)],
    live: dom('h1 Cart', 'held', 'cost'),
    out: upTo(4),
  },
  {
    title: 'Text rewritten under you',
    caption: 'Translators and grammar checkers replace text nodes in place. A test or a check that compares heading text fails for that user only, and a framework that owned those nodes may stop updating them.',
    line: at("h1.textContent = 'Səbət'"),
    sent: scripts('held', 'focus'),
    panel: [p('d-h1', 'h1: Səbət', 'cost')],
    live: dom('h1 Səbət', 'cost', 'held'),
    out: upTo(5),
  },
  {
    title: 'And the page can’t see it',
    caption: 'The reverse holds: window.extFlag doesn’t exist for your code. Extensions can’t read your variables, and you can’t detect them through globals; only their DOM changes are shared.',
    line: at("page.eval('typeof extFlag')"),
    sent: [p('s-app', 'app.js', 'focus'), p('s-ext', 'extFlag', 'idle')],
    panel: [p('d-flag', 'extFlag: undef', 'focus')],
    live: dom('h1 Səbət', 'held', 'held'),
    out: OUT,
  },
]
