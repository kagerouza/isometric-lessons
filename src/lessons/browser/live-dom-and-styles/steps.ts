import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/live-dom-and-styles`). page.source() is the document's
 * response body (what View source shows), page.html() the live DOM (what Elements shows), page.styles() is
 * CSS.getMatchedStylesForNode (the Styles pane), page.computed() CSS.getComputedStyleForNode, page.force()
 * CSS.forcePseudoState (the :hov toggle). Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<ul id="cart"><li>Tea</li></ul>
<p class="note">Free delivery</p>
<script src="/app.js"></script>

// @file: style.css
p { color: gray; }
.note { color: #777; colr: red; }
#cart + .note { color: teal; }
.note:hover { color: tomato; }

// @file: app.js
const li = document.createElement('li')
li.textContent = 'Milk'
document.querySelector('#cart').append(li)

// @file: run.js
const page = await open('/')
const count = (html) => html.match(/<li>/g).length
const sent = await page.source()
console.log('sent:', count(sent), 'li')
const live = await page.html('#cart')
console.log('live:', count(live), 'li')
for (const line of await page.styles('.note'))
  console.log(line)
const { color } = await page.computed(
  '.note', 'color')
console.log('computed:', color)
await page.force('.note', ':hover')
const all = await page.styles('.note')
console.log(all.find((l) => l.includes(':hover')))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or node at rest · ok: the winner, what the page uses ·
 * cost: invalid, ignored for being wrong · idle: overridden, crossed out.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** What the server sent: the files, byte for byte. */
  sent: Plate[]
  /** What the DevTools panel shows. */
  panel: Plate[]
  /** The page as it is now: live nodes and computed values. */
  live: Plate[]
}

const OUT = [
  'sent: 1 li',
  'live: 2 li',
  'color: teal · #cart + .note · style.css:3',
  'color: #777 · .note · style.css:2 · overridden',
  'colr: red · .note · style.css:2 · invalid',
  'color: gray · p · style.css:1 · overridden',
  'computed: rgb(0, 128, 128)',
  'color: tomato · .note:hover · style.css:4 · overridden',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const sent = (html: S = 'held', css: S = 'held', js: S = 'held') => [p('s-html', 'index.html', html), p('s-css', 'style.css', css), p('s-js', 'app.js', js)]
const nodes = (milk: S = 'held') => [p('l-tea', '<li>Tea', 'held'), p('l-milk', '<li>Milk', milk), p('l-note', 'p.note', 'held')]
const rules = (teal: S, grey: S, typo: S, p1: S, typoAlert = false) => [
  p('r-teal', '#cart + .note', teal),
  p('r-grey', '.note #777', grey),
  p('r-typo', 'colr: red', typo, typoAlert),
  p('r-p', 'p gray', p1),
]

export const steps: Step[] = [
  {
    title: 'What the server sent',
    caption: 'The HTML has one <li> in the cart. This file is fixed: View source and the Network panel’s Response tab both show exactly these bytes.',
    line: at('<ul id="cart">'),
    sent: sent('focus'),
    panel: [],
    live: [],
    out: [],
  },
  {
    title: 'A script changes the page',
    caption: 'app.js runs after the HTML is parsed and appends a second <li>. The file on the server didn’t change; the document in the tab did.',
    line: at("document.querySelector('#cart').append(li)"),
    sent: sent('held', 'held', 'focus'),
    panel: [],
    live: [p('l-tea', '<li>Tea', 'held'), p('l-milk', '<li>Milk', 'focus')],
    out: [],
  },
  {
    title: 'View source: still one item',
    caption: 'page.source() reads the document’s response body, the same thing View source shows. It counts one <li>: whatever scripts do later, the source never changes.',
    line: at("console.log('sent:'"),
    sent: sent('focus'),
    panel: [p('d-src', 'source: 1 li', 'focus')],
    live: nodes(),
    out: upTo(1),
  },
  {
    title: 'Elements: the live DOM',
    caption: 'The Elements panel shows the DOM as it is right now: two items. When the HTML and the page disagree, Elements is the truth about what the user sees.',
    line: at("console.log('live:'"),
    sent: sent(),
    panel: [p('d-src', 'source: 1 li', 'idle'), p('d-dom', 'Elements: 2 li', 'focus')],
    live: nodes('ok'),
    out: upTo(2),
  },
  {
    title: 'Styles: every rule that matched',
    caption: 'Select the note and the Styles pane lists every declaration that applies to it, most specific rule first, each with its file and line. Only one color can win.',
    line: at("for (const line of await page.styles('.note'))"),
    sent: sent('held', 'focus'),
    panel: rules('focus', 'focus', 'focus', 'focus'),
    live: nodes(),
    out: upTo(6),
  },
  {
    title: 'The winner, and the crossed out',
    caption: '#cart + .note has an id in it, so it beats .note and p. DevTools strikes the losers through; here they print as overridden. Teal is the color the page uses.',
    line: at('#cart + .note { color: teal; }'),
    sent: sent('held', 'focus'),
    panel: rules('ok', 'idle', 'cost', 'idle'),
    live: nodes(),
    out: upTo(6),
  },
  {
    title: 'A typo is not overridden, it’s invalid',
    caption: 'colr isn’t a property, so the browser drops the declaration while parsing. DevTools marks it with a warning icon instead of a strike-through: no rule beat it.',
    line: at('colr: red'),
    sent: sent('held', 'focus'),
    panel: rules('ok', 'idle', 'cost', 'idle', true),
    live: nodes(),
    out: upTo(6),
  },
  {
    title: 'Computed: the final value',
    caption: 'The Computed tab shows the one value each property ended with, resolved to rgb(). When you don’t care why, only what, read Computed first.',
    line: at("console.log('computed:'"),
    sent: sent(),
    panel: [p('d-comp', 'rgb(0, 128, 128)', 'ok')],
    live: [p('l-tea', '<li>Tea', 'held'), p('l-milk', '<li>Milk', 'held'), p('l-note', 'p.note teal', 'ok')],
    out: upTo(7),
  },
  {
    title: 'Force :hover without a mouse',
    caption: 'The :hov button forces a state so its rules show up. The hover rule matches, and loses: .note:hover is less specific than #cart + .note, so hovering never turns it tomato.',
    line: at("await page.force('.note', ':hover')"),
    sent: sent(),
    panel: [p('d-hov', ':hover forced', 'focus'), p('r-hover', '.note:hover', 'idle', true), p('r-teal', '#cart + .note', 'ok')],
    live: [p('l-tea', '<li>Tea', 'held'), p('l-milk', '<li>Milk', 'held'), p('l-note', 'p.note teal', 'ok')],
    out: OUT,
  },
]
