import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/recording-performance`). page.perf() wraps the action in
 * Tracing.start / Tracing.end with the devtools.timeline categories the Performance panel records, then counts the
 * trace events: RunTask over 50 ms on the renderer's main thread (long tasks), Layout, UpdateLayoutTree and
 * LayoutShift (without recent input). Layout counts vary by one or two between runs, so the driver prints them as
 * "few" or "40+"; times are bucketed by the checker. Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<div id="promo"></div>
<button id="sort">Sort</button>
<button id="fit">Fit</button>
<button id="fit2">Fit, fixed</button>
<main id="list"></main>
<script src="/app.js"></script>
<script src="/promo.js"></script>

// @file: fixed.html
<!doctype html>
<div id="promo" style="min-height: 120px"></div>
<main>Products</main>
<script src="/promo.js"></script>

// @file: app.js
list.innerHTML = '<p>row</p>'.repeat(40)
sort.onclick = () => {
  const end = performance.now() + 200
  while (performance.now() < end) {} // busy
}
fit.onclick = () => {
  for (const r of list.children) // read, write…
    r.style.width = list.offsetWidth / 2 + 'px'
}
fit2.onclick = () => {
  const w = list.offsetWidth / 2 // read once
  for (const r of list.children)
    r.style.width = w + 'px'
}

// @file: promo.js
setTimeout(() => {
  promo.textContent = 'Sale: 20% off'
  promo.style.height = '120px'
}, 300)

// @file: run.js
const page = await open('/')
const rec = (s) => page.perf(() => page.click(s))
const n = (x) => x < 5 ? 'few' : x >= 40 ? '40+' : x
const a = await rec('#sort')
console.log('long tasks:', a.longTasks, a.longest)
const b = await rec('#fit')
console.log('fit: layouts', n(b.layouts))
const c = await rec('#fit2')
console.log('fit2: layouts', n(c.layouts))
const load = (p) => page.perf(() => page.go(p))
const d = await load('/')
console.log('load: shifts', d.shifts, 'cls', d.cls)
const e = await load('/fixed.html')
console.log('fixed: shifts', e.shifts, 'cls', e.cls)`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: code or a track at rest · ok: the fix, a clean recording ·
 * cost: slow, a long task, a shift · idle: not recorded, quiet.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the handlers and scripts being recorded. */
  sent: Plate[]
  /** What the Performance panel shows. */
  panel: Plate[]
  /** The page as the user sees it. */
  live: Plate[]
}

const OUT = ['long tasks: 1 ~200 ms', 'fit: layouts 40+', 'fit2: layouts few', 'load: shifts 1 cls 0.14', 'fixed: shifts 0 cls 0']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const code4 = (sort: S = 'held', fit: S = 'held', fit2: S = 'held', promo: S = 'held') => [
  p('c-sort', 'sort.onclick', sort),
  p('c-fit', 'fit.onclick', fit),
  p('c-fit2', 'fit2.onclick', fit2),
  p('c-promo', 'promo.js', promo),
]
const page = (state: S = 'held', label = '40 rows') => [p('l-btn', 'buttons', 'held'), p('l-list', label, state)]

export const steps: Step[] = [
  {
    title: 'Record one action, not a session',
    caption: 'Press record, do the one slow thing, press stop. A short recording around a single click is easy to read; a minute of clicking around is not.',
    line: at('const rec = (s) => page.perf'),
    sent: code4(),
    panel: [p('d-rec', 'recording…', 'focus')],
    live: page(),
    out: [],
  },
  {
    title: 'A busy click handler',
    caption: 'Sort spins for 200 ms. While it runs the main thread can’t paint, scroll or answer another click: the page looks frozen.',
    line: at('while (performance.now() < end) {} // busy'),
    sent: code4('focus'),
    panel: [p('d-rec', 'recording…', 'held')],
    live: page('cost', 'frozen'),
    out: [],
  },
  {
    title: 'A long task in the Main track',
    caption: 'Every task over 50 ms gets a red corner in the Main track. Here there is one, about 200 ms. Click it and the Bottom-up tab names the function that took the time.',
    line: at("console.log('long tasks:'"),
    sent: code4('focus'),
    panel: [p('d-task', 'Task ~200 ms', 'cost', true), p('d-click', 'Event: click', 'held'), p('d-fn', 'sort.onclick', 'focus')],
    live: page(),
    out: upTo(1),
  },
  {
    title: 'Read, write, read: forced layout',
    caption: 'Each pass writes a width, then reads offsetWidth. The read needs fresh geometry, so the browser lays out the page again, inside your loop: once per row.',
    line: at("r.style.width = list.offsetWidth / 2 + 'px'"),
    sent: code4('held', 'focus'),
    panel: [p('d-lay', 'Layout ×40+', 'cost', true), p('d-warn', 'Forced reflow', 'cost')],
    live: page('focus', 'rows resized'),
    out: upTo(2),
  },
  {
    title: 'Read once, then write',
    caption: 'The fixed handler reads the width once, before any write. The recording shows only a few Layout events, the ones the browser does on its own.',
    line: at('const w = list.offsetWidth / 2 // read once'),
    sent: code4('held', 'idle', 'focus'),
    panel: [p('d-lay', 'Layout: few', 'ok')],
    live: page('ok', 'rows resized'),
    out: upTo(3),
  },
  {
    title: 'A banner that arrives late',
    caption: 'promo.js fills the empty promo slot 300 ms after load. Everything below it jumps down 120 px, maybe just as the user goes to click.',
    line: at("promo.style.height = '120px'"),
    sent: code4('held', 'held', 'held', 'focus'),
    panel: [p('d-rec', 'recording…', 'held')],
    live: [p('l-promo', 'Sale banner', 'focus'), p('l-list', 'content ↓ 120px', 'cost')],
    out: upTo(3),
  },
  {
    title: 'The Layout shifts track',
    caption: 'A reload recording shows one layout shift. Click it and DevTools outlines the nodes that moved. Its score adds up to CLS: 0.14, which Google rates as needs improvement.',
    line: at("console.log('load: shifts'"),
    sent: code4('held', 'held', 'held', 'focus'),
    panel: [p('d-shift', 'Layout shift ×1', 'cost', true), p('d-cls', 'CLS 0.14', 'cost')],
    live: [p('l-promo', 'Sale banner', 'held'), p('l-list', 'content ↓ 120px', 'cost')],
    out: upTo(4),
  },
  {
    title: 'Reserve the space first',
    caption: 'fixed.html gives the slot min-height: 120px before the banner arrives. The same script fills it, nothing below moves, and the recording shows no shifts.',
    line: at('<div id="promo" style="min-height: 120px"></div>'),
    sent: code4('held', 'held', 'held', 'held'),
    panel: [p('d-shift', 'shifts 0', 'ok'), p('d-cls', 'CLS 0', 'ok')],
    live: [p('l-promo', 'Sale banner', 'ok'), p('l-list', 'content stays', 'ok')],
    out: OUT,
  },
]
