import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/breakpoints`). page.pause() is
 * Debugger.setBreakpointByUrl (with its condition), page.log() the same call with `console.log(…), false` as the
 * condition (what a logpoint is), page.breakOn({ subtree }) is DOMDebugger.setDOMBreakpoint, page.paused() reads the
 * Debugger.paused event and Runtime.getProperties on each scope, page.step() is Debugger.stepOver/Into/Out.
 * Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<ul id="list"></ul>
<button id="add">Add</button>
<script src="/lib.js"></script>
<script src="/app.js"></script>

// @file: lib.js
function render(el, items) {
  el.textContent = items.map((i) => i.name).join()
}

// @file: app.js
const items = [
  { name: 'Tea', price: 3 },
  { name: 'Milk', price: -1 },
  { name: 'Jam', price: 4 },
]
function sum(list) {
  let total = 0
  for (const item of list) {
    total += item.price
  }
  return total
}
function onAdd() {
  render(document.querySelector('#list'), items)
  console.log('total', sum(items))
}
document.querySelector('#add').onclick = onAdd

// @file: run.js
const page = await open('/')
await page.pause('app.js', 9,
  { condition: 'item.price < 0' })
await page.click('#add')
const hit = await page.paused()
console.log(hit.reason, hit.at, hit.fn)
console.log(hit.scope.item, hit.scope.total)
await page.step('over')
const next = await page.paused()
console.log(next.at, 'total', next.scope.total)
await page.resume()
await page.clearBreakpoints()
await page.log('app.js', 9, "'add', item.name")
await page.click('#add')
await page.clearBreakpoints()
await page.breakOn({ subtree: '#list' })
await page.click('#add')
const dom = await page.paused()
console.log(dom.reason, dom.at)
console.log(dom.stack.join('\\n'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a line or value at rest · ok: where it stopped, the answer ·
 * cost: the bad value · idle: skipped, not paused.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the files and the lines that matter. */
  sent: Plate[]
  /** What Sources shows: the breakpoint, where it paused, scope, call stack. */
  panel: Plate[]
  /** The page as it is now: the list, the Console. */
  live: Plate[]
}

const OUT = [
  'breakpoint app.js:9 sum',
  "{name: 'Milk', price: -1} 3",
  'app.js:8 total 2',
  'browser · total 6',
  'browser · add Tea',
  'browser · add Milk',
  'browser · add Jam',
  'browser · total 6',
  'DOM change lib.js:2',
  'render · lib.js:2',
  'onAdd · app.js:14',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const files = (sum: S = 'held', lib: S = 'held', onAdd: S = 'held') => [
  p('s-sum', 'sum() app.js:9', sum),
  p('s-add', 'onAdd() :14', onAdd),
  p('s-lib', 'render() lib.js', lib),
]

export const steps: Step[] = [
  {
    title: 'A total that is off',
    caption: 'sum() adds up three prices. One of them is negative, so the total is wrong, but only for one item out of many. Pausing on every pass of the loop would mean clicking Resume until you find it.',
    line: at('total += item.price'),
    sent: files('focus'),
    panel: [],
    live: [p('l-list', '#list empty')],
    out: [],
  },
  {
    title: 'A conditional breakpoint',
    caption: 'Right-click the line number → Add conditional breakpoint. The condition runs each time the line is reached, and the debugger pauses only when it is truthy: here, only for the bad price.',
    line: at("{ condition: 'item.price < 0' })"),
    sent: files('focus'),
    panel: [p('d-bp', 'app.js:9 if <0', 'focus')],
    live: [p('l-list', '#list empty')],
    out: [],
  },
  {
    title: 'Paused on the right pass',
    caption: 'The click runs sum() and the debugger stops at line 9 the one time item.price is below zero. Tea went through without a pause.',
    line: at('console.log(hit.reason, hit.at, hit.fn)'),
    sent: files('focus', 'held', 'held'),
    panel: [p('d-bp', 'app.js:9 if <0', 'held'), p('d-at', 'paused sum :9', 'ok')],
    live: [p('l-list', 'Tea,Milk,Jam')],
    out: upTo(1),
  },
  {
    title: 'Scope: the values right here',
    caption: 'The Scope pane shows every local at the pause: item is Milk with price −1, and total is 3, the sum so far. No console.log needed, and you can hover any variable in the editor too.',
    line: at('console.log(hit.scope.item, hit.scope.total)'),
    sent: files('focus'),
    panel: [p('d-at', 'paused sum :9', 'held'), p('d-item', 'item: Milk −1', 'focus', true), p('d-tot', 'total: 3', 'held')],
    live: [p('l-list', 'Tea,Milk,Jam')],
    out: upTo(2),
  },
  {
    title: 'Step over one line',
    caption: 'Step over (F10) runs line 9 and stops at the next one, the loop head. total went from 3 to 2: the bad price is now part of the sum.',
    line: at("await page.step('over')"),
    sent: files('focus'),
    panel: [p('d-at', 'step → :8', 'focus'), p('d-item', 'item: Milk −1', 'cost'), p('d-tot', 'total: 2', 'cost')],
    live: [p('l-list', 'Tea,Milk,Jam')],
    out: upTo(3),
  },
  {
    title: 'Resume',
    caption: 'Resume (F8) lets the handler finish, and the page logs its total. Then every breakpoint is removed before the next experiment.',
    line: at('await page.resume()'),
    sent: files('held', 'held', 'focus'),
    panel: [],
    live: [p('l-list', 'Tea,Milk,Jam'), p('l-log', 'total 6', 'held')],
    out: upTo(4),
  },
  {
    title: 'A logpoint never pauses',
    caption: 'A logpoint prints an expression each time the line runs, without editing the file. Under the hood it is a breakpoint whose condition is console.log(…), false: it logs, then says “don’t stop”.',
    line: at("await page.log('app.js', 9,"),
    sent: files('focus'),
    panel: [p('d-lp', 'logpoint :9', 'focus'), p('d-no', 'never pauses', 'idle')],
    live: [p('l-l1', 'add Tea', 'ok'), p('l-l2', 'add Milk', 'ok'), p('l-l3', 'add Jam', 'ok'), p('l-log', 'total 6', 'held')],
    out: upTo(8),
  },
  {
    title: 'Break on a DOM change',
    caption: 'You know what changed (the list) but not who changed it. Right-click the <ul> in Elements → Break on → subtree modifications, and the next write to it pauses the script that made it.',
    line: at("await page.breakOn({ subtree: '#list' })"),
    sent: files('held', 'focus'),
    panel: [p('d-dom', 'break: #list', 'focus'), p('d-at', 'paused lib.js:2', 'ok')],
    live: [p('l-list', '#list', 'focus')],
    out: upTo(9),
  },
  {
    title: 'The call stack names the culprit',
    caption: 'The pause is inside render(), a helper. The Call Stack pane shows who called it: onAdd at app.js line 14. Click a frame to see its scope; that is usually the line you were looking for.',
    line: at('dom.stack.join'),
    sent: files('held', 'focus', 'focus'),
    panel: [p('d-dom', 'break: #list', 'held'), p('d-s1', 'render lib.js:2', 'focus'), p('d-s2', 'onAdd app.js:14', 'ok')],
    live: [p('l-list', '#list', 'focus')],
    out: OUT,
  },
]
