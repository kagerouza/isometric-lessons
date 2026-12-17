import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/console-beyond-log`). page.inspect() is
 * DOM.setInspectedNode (what selecting a node in Elements does, so $0 points at it), page.console() is
 * Runtime.evaluate with includeCommandLineAPI and replMode (the Console prompt), page.logs()[i].text is the preview the
 * Console stored when the message arrived and expand() is Runtime.getProperties on the same object now (clicking the
 * ▶ arrow). Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<ul id="cart"><li>Tea</li><li>Milk</li></ul>
<button id="buy">Buy</button>
<script src="/app.js"></script>

// @file: app.js
const cart = { items: 2, total: 7 }
console.log('cart', cart)
document.querySelector('#buy')
  .addEventListener('click', () => {
    cart.items = 0
    cart.total = 0
  })

// @file: run.js
const page = await open('/')
const ask = async (expr) =>
  console.log(await page.console(expr))
await page.inspect('#buy')
await ask('$0')
await ask('$0.textContent')
await ask("$$('li').length")
await ask("$$('li').map((e) => e.textContent)")
await ask('cart')
await page.click('#buy')
const [log] = page.logs()
console.log('preview:', log.text)
console.log('expanded:', await log.expand())`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file, node or value at rest · ok: what the prompt answered, the
 * value as it is now · cost: stale, out of date · idle: not involved.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The page's own code: the script and what it declared. */
  sent: Plate[]
  /** What the Console shows: messages and prompt answers. */
  panel: Plate[]
  /** The page as it is now: nodes and live values. */
  live: Plate[]
}

const OUT = [
  'browser · cart {items: 2, total: 7}',
  'button#buy',
  "'Buy'",
  '2',
  "(2) ['Tea', 'Milk']",
  '{items: 2, total: 7}',
  'preview: cart {items: 2, total: 7}',
  'expanded: {items: 0, total: 0}',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const files = (js: S = 'held', cart: S = 'held') => [p('s-html', 'index.html'), p('s-js', 'app.js', js), p('s-cart', 'const cart', cart)]
const page = (btn: S = 'held', lis: S = 'held', cart: S = 'held', cartLabel = 'cart 2 · 7') => [
  p('l-li', '2 × <li>', lis),
  p('l-btn', 'button#buy', btn),
  p('l-cart', cartLabel, cart),
]
const logged = (s: S = 'held', alert = false) => p('c-log', 'cart {items: 2}', s, alert)

export const steps: Step[] = [
  {
    title: 'The page logs an object',
    caption: 'app.js logs the cart once, at load. The Console stores the message with a one-line preview of the object as it was at that moment: two items, total 7.',
    line: at("console.log('cart', cart)"),
    sent: files('focus', 'held'),
    panel: [logged('focus')],
    live: page('held', 'held', 'held'),
    out: upTo(1),
  },
  {
    title: 'Select a node, get $0',
    caption: 'Clicking a node in Elements (or right-click → Inspect) makes it $0 in the Console. page.inspect() does the same through DOM.setInspectedNode.',
    line: at("await page.inspect('#buy')"),
    sent: files(),
    panel: [logged(), p('c-0', '$0 = button', 'focus')],
    live: page('focus'),
    out: upTo(1),
  },
  {
    title: '$0 is the real element',
    caption: 'Typing $0 prints the element itself. It is the live node, not a copy: read its text, call its methods, or set a property and watch the page change.',
    line: at("await ask('$0.textContent')"),
    sent: files(),
    panel: [logged(), p('c-0', 'button#buy', 'ok'), p('c-txt', "'Buy'", 'ok')],
    live: page('focus'),
    out: upTo(3),
  },
  {
    title: '$$ is querySelectorAll, as an array',
    caption: '$$(selector) returns a real array, so .length, .map and .filter work straight away. It only exists at the prompt: your page’s code can’t call it.',
    line: at("$$('li').length"),
    sent: files(),
    panel: [logged(), p('c-len', '$$ → 2', 'ok'), p('c-map', "['Tea', 'Milk']", 'ok')],
    live: page('held', 'focus'),
    out: upTo(5),
  },
  {
    title: 'The prompt runs in the page',
    caption: 'cart was declared with const at the top of a classic script, so the prompt can read it by name. The Console isn’t a separate sandbox: it evaluates in the page’s global scope.',
    line: at("await ask('cart')"),
    sent: files('held', 'focus'),
    panel: [logged(), p('c-cart', '{items: 2, …}', 'ok')],
    live: page('held', 'held', 'focus'),
    out: upTo(6),
  },
  {
    title: 'A click changes the cart',
    caption: 'The Buy handler sets both fields to 0. Nothing is logged: the message from load is still sitting in the Console with its old preview.',
    line: at('cart.items = 0'),
    sent: files('focus'),
    panel: [logged('cost')],
    live: page('focus', 'held', 'focus', 'cart 0 · 0'),
    out: upTo(6),
  },
  {
    title: 'The preview is a snapshot',
    caption: 'The collapsed line still reads items: 2. That preview was taken when console.log ran and is never updated, even though the object it points at has changed.',
    line: at("console.log('preview:', log.text)"),
    sent: files(),
    panel: [logged('cost', true)],
    live: page('held', 'held', 'held', 'cart 0 · 0'),
    out: upTo(7),
  },
  {
    title: 'Expanding reads it now',
    caption: 'Click the ▶ arrow and DevTools fetches the properties again, from the live object: 0 and 0. The little “i” icon next to it says exactly that: “value evaluated just now”.',
    line: at("console.log('expanded:'"),
    sent: files(),
    panel: [logged('cost', true), p('c-exp', '{items: 0, …}', 'ok')],
    live: page('held', 'held', 'ok', 'cart 0 · 0'),
    out: OUT,
  },
]
