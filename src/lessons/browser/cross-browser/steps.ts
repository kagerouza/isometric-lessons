import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/cross-browser`). page.emulate({ ua }) is
 * Emulation.setUserAgentOverride (Network conditions → User agent); page.styles() is CSS.getMatchedStylesForNode,
 * which lists only rules whose @supports condition held. Only Chromium runs here: the Firefox UA is a string, not
 * Firefox, and nothing printed is Firefox or Safari output. Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<div class="cards">…</div>
<script src="/app.js"></script>

// @file: style.css
.cards { display: flex; }
@supports (display: grid) {
  .cards { display: grid; }
}
@supports (-moz-appearance: none) {
  .cards { gap: 1px; }
}

// @file: app.js
const ua = navigator.userAgent
const sniffed = /Chrome/.test(ua)
const proto = HTMLDialogElement.prototype
const detected = 'showModal' in proto
console.log('sniff:', sniffed, 'detect:', detected)
console.log('grid:', CSS.supports('display: grid'))
const moz = '-moz-appearance: none'
console.log('moz:', CSS.supports(moz))

// @file: run.js
const page = await open('/')
const firefox = 'Mozilla/5.0 (Windows NT 10.0; ' +
  'rv:128.0) Gecko/20100101 Firefox/128.0'
await page.emulate({ ua: firefox })
await page.reload()
for (const line of await page.styles('.cards'))
  console.log(line)`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: code at rest · ok: supported, applied, a correct answer ·
 * cost: a wrong answer, a broken check · idle: not applied, not supported here.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the checks it makes. */
  sent: Plate[]
  /** What DevTools reports: console lines, Styles rows. */
  panel: Plate[]
  /** The browser as it really is. */
  live: Plate[]
}

const OUT = [
  'browser · sniff: true detect: true',
  'browser · grid: true',
  'browser · moz: false',
  'browser · sniff: false detect: true',
  'browser · grid: true',
  'browser · moz: false',
  'display: grid · .cards · style.css:3',
  'display: flex · .cards · style.css:1 · overridden',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const mine = (sniff: S = 'held', detect: S = 'held', grid: S = 'held', mz: S = 'held', sniffAlert = false) => [
  p('c-sniff', '/Chrome/ sniff', sniff, sniffAlert),
  p('c-detect', "'showModal' in", detect),
  p('c-grid', '@supports grid', grid),
  p('c-moz', '@supports -moz', mz),
]
const edge = (ua = 'UA: Edge', uaState: S = 'held') => [p('l-eng', 'engine Chromium', 'held'), p('l-ua', ua, uaState)]

export const steps: Step[] = [
  {
    title: 'Sniffing the user-agent string',
    caption: 'The first check asks “is this Chrome?” by matching the UA string. It doesn’t ask what the code needs, only what the browser calls itself.',
    line: at('const sniffed = /Chrome/.test(ua)'),
    sent: mine('focus'),
    panel: [],
    live: edge(),
    out: [],
  },
  {
    title: 'Feature detection asks the real question',
    caption: 'The second check asks “does <dialog> have showModal?” It looks at the object itself, so it’s right in any browser, under any name.',
    line: at("const detected = 'showModal' in proto"),
    sent: mine('held', 'focus'),
    panel: [],
    live: edge(),
    out: [],
  },
  {
    title: 'In Edge, both say yes',
    caption: 'Edge’s UA contains Chrome, so the sniff passes, and showModal exists, so detection passes. Agreement here proves nothing about the sniff.',
    line: at("console.log('sniff:', sniffed, 'detect:', detected)"),
    sent: mine('ok', 'ok'),
    panel: [p('d-sniff', 'sniff: true', 'ok'), p('d-detect', 'detect: true', 'ok')],
    live: edge(),
    out: upTo(1),
  },
  {
    title: 'CSS.supports from JavaScript',
    caption: 'CSS.supports asks the CSS parser whether it understands a declaration. display: grid is understood here; a Firefox-only prefixed property isn’t, so it’s false.',
    line: at("console.log('moz:', CSS.supports(moz))"),
    sent: mine('held', 'held', 'ok', 'idle'),
    panel: [p('d-grid', 'grid: true', 'ok'), p('d-moz', 'moz: false', 'idle')],
    live: edge(),
    out: upTo(3),
  },
  {
    title: 'Change the UA string, the sniff flips',
    caption: 'Network conditions → User agent sets a Firefox string and the page reloads. Same engine, same features: detection still says true, but the sniff now says false and takes the fallback.',
    line: at('await page.reload()'),
    sent: mine('cost', 'ok', 'held', 'held', true),
    panel: [p('d-sniff', 'sniff: false', 'cost', true), p('d-detect', 'detect: true', 'ok')],
    live: edge('UA: Firefox', 'focus'),
    out: upTo(6),
  },
  {
    title: '@supports in the Styles pane',
    caption: 'Styles lists the grid rule from inside @supports (display: grid), and the plain flex rule crossed out beneath it. A browser without grid would skip the block and keep flex.',
    line: at('@supports (display: grid) {'),
    sent: mine('held', 'held', 'focus'),
    panel: [p('d-grid', 'display: grid', 'ok'), p('d-flex', 'display: flex', 'idle')],
    live: edge('UA: Firefox'),
    out: OUT,
  },
  {
    title: 'A block that never applied',
    caption: 'The -moz block isn’t in Styles at all: its condition is false here, so its rules never match. Styles shows what this browser applied, which is why other browsers need their own DevTools.',
    line: at('@supports (-moz-appearance: none) {'),
    sent: mine('held', 'held', 'held', 'idle'),
    panel: [p('d-grid', 'display: grid', 'ok'), p('d-flex', 'display: flex', 'idle'), p('d-gap', 'gap: not listed', 'idle')],
    live: edge('UA: Firefox'),
    out: OUT,
  },
  {
    title: 'A string is not a browser',
    caption: 'The tab still runs Chromium with a Firefox name tag. UA overrides test your sniffing code, nothing else. For Firefox and Safari behaviour, open Firefox and Safari.',
    line: at("const firefox = 'Mozilla/5.0 (Windows NT 10.0; ' +"),
    sent: mine('held', 'ok'),
    panel: [p('d-sniff', 'sniff: false', 'cost'), p('d-detect', 'detect: true', 'ok')],
    live: [p('l-eng', 'engine Chromium', 'focus', true), p('l-ua', 'UA: Firefox', 'idle')],
    out: OUT,
  },
]
