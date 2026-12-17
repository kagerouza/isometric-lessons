import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/coverage-and-rendering`). page.coverage() is what the
 * Coverage tab records: Profiler.startPreciseCoverage / takePreciseCoverage for JS (bytes in functions that never
 * ran) and CSS.startRuleUsageTracking / stopRuleUsageTracking for CSS (rules that never matched). page.emulate() with
 * colorScheme / reducedMotion is Emulation.setEmulatedMedia, what the Rendering tab's dropdowns call. Output copied
 * verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<button id="buy">Buy</button>
<p id="msg"></p>
<script src="/app.js"></script>

// @file: style.css
button { background: teal; }
.toast { animation: pop 0.3s; }
.admin-table td { padding: 4px; }
@media (prefers-color-scheme: dark) {
  body { background: #111; }
}
@media (prefers-reduced-motion: reduce) {
  .toast { animation: none; }
}

// @file: app.js
function checkout() { // runs on click
  msg.textContent = 'Paid'
  msg.className = 'toast'
}
function adminReport() { // admins only
  const rows = []
  for (let i = 0; i < 10; i++) rows.push(i * 2)
  return rows.join(', ')
}
buy.onclick = checkout

// @file: run.js
const page = await open()
const load = await page.coverage(() => page.go('/'))
console.log('load:', load)
const click = await page.coverage(async () => {
  await page.go('/')
  await page.click('#buy')
})
console.log('click:', click)
await page.emulate({
  colorScheme: 'dark', reducedMotion: 'reduce' })
const q = '(prefers-color-scheme: dark)'
const dark = await page.eval(
  \`matchMedia('\${q}').matches\`)
console.log('dark:', dark)
const css = (sel, prop) => page.computed(sel, prop)
console.log(await css('body', 'background-color'))
console.log(await css('#msg', 'animation-name'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: shipped code at rest · ok: used, what the page applies ·
 * cost: shipped and unused · idle: not needed yet, switched off.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** What was shipped: functions and CSS rules. */
  sent: Plate[]
  /** What the Coverage or Rendering tab shows. */
  panel: Plate[]
  /** The page as it is now. */
  live: Plate[]
}

const OUT = [
  "load: { 'app.js': '90% unused', 'style.css': '4 of 5 rules unused' }",
  "click: { 'app.js': '53% unused', 'style.css': '3 of 5 rules unused' }",
  'dark: true',
  "{ 'background-color': 'rgb(17, 17, 17)' }",
  "{ 'animation-name': 'none' }",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const shipped = (check: S = 'held', admin: S = 'held', toast: S = 'held', table: S = 'held', adminAlert = false) => [
  p('c-check', 'checkout()', check),
  p('c-admin', 'adminReport()', admin, adminAlert),
  p('c-toast', '.toast', toast),
  p('c-table', '.admin-table', table),
]
const page = (msg: S = 'held', msgLabel = '#msg empty', bg: S = 'held', bgLabel = 'body white') => [
  p('l-buy', 'button Buy', 'held'),
  p('l-msg', msgLabel, msg),
  p('l-bg', bgLabel, bg),
]

export const steps: Step[] = [
  {
    title: 'Start Coverage, then load',
    caption: 'In the Coverage tab, the reload button starts recording and reloads the page. Everything the page runs or matches from then on is marked used.',
    line: at("const load = await page.coverage(() => page.go('/'))"),
    sent: shipped(),
    panel: [p('d-rec', 'recording…', 'focus')],
    live: page(),
    out: [],
  },
  {
    title: 'Most of what shipped never ran',
    caption: 'After load, 90% of app.js and 4 of 5 CSS rules are unused. Only the line that wires up the click and the button rule did anything.',
    line: at("console.log('load:', load)"),
    sent: shipped('cost', 'cost', 'cost', 'cost'),
    panel: [p('d-js', 'app.js 90%', 'cost'), p('d-css', 'style.css 4/5', 'cost')],
    live: page(),
    out: upTo(1),
  },
  {
    title: 'Red bars in Sources',
    caption: 'Double-click a row and Sources opens the file with a red bar beside every line that never ran and a green one beside the lines that did. Here both functions are red.',
    line: at('function adminReport() { // admins only'),
    sent: shipped('cost', 'cost', 'cost', 'cost'),
    panel: [p('d-red', 'adminReport red', 'cost', true), p('d-red2', 'checkout red', 'cost')],
    live: page(),
    out: upTo(1),
  },
  {
    title: 'Keep recording through a click',
    caption: 'Coverage adds up while it records. Load the page and click Buy in the same recording: checkout runs, .toast matches, and the unused share drops.',
    line: at("await page.click('#buy')"),
    sent: shipped('ok', 'cost', 'ok', 'cost'),
    panel: [p('d-js', 'app.js 53%', 'focus'), p('d-css', 'style.css 3/5', 'focus')],
    live: page('focus', '#msg Paid'),
    out: upTo(2),
  },
  {
    title: 'Not run yet is not unused',
    caption: 'checkout was red after load and green after one click: it just hadn’t run yet. adminReport stays red for every shopper. That one is worth splitting into its own file.',
    line: at('function checkout() { // runs on click'),
    sent: shipped('ok', 'cost', 'ok', 'idle', true),
    panel: [p('d-split', 'split: admin', 'ok'), p('d-keep', 'keep: checkout', 'ok')],
    live: page('held', '#msg Paid'),
    out: upTo(2),
  },
  {
    title: 'Rendering: pretend the OS is dark',
    caption: 'The Rendering tab (three-dot menu → More tools) emulates prefers-color-scheme and prefers-reduced-motion for this tab only, without touching your OS settings.',
    line: at("colorScheme: 'dark', reducedMotion: 'reduce' })"),
    sent: shipped(),
    panel: [p('d-dark', 'scheme: dark', 'focus'), p('d-motion', 'motion: reduce', 'focus')],
    live: page('held', '#msg Paid'),
    out: upTo(2),
  },
  {
    title: 'The page sees the same thing',
    caption: 'matchMedia now reports dark, and the dark @media rule applies: the body’s computed background is rgb(17, 17, 17). Your CSS and your JS both get the emulated answer.',
    line: at("console.log(await css('body', 'background-color'))"),
    sent: shipped(),
    panel: [p('d-dark', 'scheme: dark', 'ok'), p('d-motion', 'motion: reduce', 'held')],
    live: page('held', '#msg Paid', 'ok', 'body #111'),
    out: upTo(4),
  },
  {
    title: 'Reduced motion switches the animation off',
    caption: 'With reduce emulated, the second @media rule wins and animation-name is none. Check this before shipping any animation: it’s the only way to see the path some users get.',
    line: at("console.log(await css('#msg', 'animation-name'))"),
    sent: shipped('held', 'held', 'idle'),
    panel: [p('d-dark', 'scheme: dark', 'held'), p('d-motion', 'motion: reduce', 'ok')],
    live: page('ok', 'no animation', 'ok', 'body #111'),
    out: OUT,
  },
]
