import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/react-components-tab`). open(…, { react: true }) installs
 * a stand-in for React DevTools on window.__REACT_DEVTOOLS_GLOBAL_HOOK__ (the global the extension sets) before the
 * page loads; React reports every commit to it and page.react.* reads the fiber tree it hands over. setState goes
 * through the renderer's overrideHookState, the same call the extension's edit box makes. Output copied verbatim;
 * identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<div id="root"></div>
<script type="module" src="/app.jsx"></script>

// @file: app.jsx
import { useState, useMemo } from 'react'
import { createRoot } from 'react-dom/client'

function Price({ value }) {
  return <b>{value} AZN</b>
}
function Card({ children }) {
  return <section>{children}</section>
}
function Cart() {
  const [qty, setQty] = useState(1)
  const total = useMemo(() => qty * 4, [qty])
  return (
    <Card>
      <button onClick={() => setQty(qty + 1)}>
        {qty}
      </button>
      <Price value={total} />
    </Card>
  )
}
const root = document.querySelector('#root')
createRoot(root).render(<Cart />)

// @file: run.js
const page = await open('/', { react: true })
const tree = await page.react.tree()
console.log(tree.join('\\n'))
const cart = await page.react.inspect('Cart')
console.log(cart.hooks.join(' · '))
const price = await page.react.inspect('Price')
console.log('props: value =', price.props.value)
console.log('owner:', price.owners.join(' → '))
console.log('parent:', price.parent)
console.log('page:', await page.text('b'))
await page.react.setState('Cart', 0, 5)
console.log('now:', await page.text('b'))
const after = await page.react.inspect('Cart')
console.log(after.hooks.join(' · '))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a component or node at rest · ok: changed, what the page shows now ·
 * cost: unused here · idle: hidden by the Components tab's filter.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the components as written. */
  sent: Plate[]
  /** What the Components tab shows. */
  panel: Plate[]
  /** The page as it is now: the DOM React built. */
  live: Plate[]
}

const OUT = [
  'Cart',
  '  Card',
  '    Price',
  '0 State: 1 · 1 Memo: 4',
  'props: value = 4',
  'owner: Cart',
  'parent: Card',
  'page: 4 AZN',
  'now: 20 AZN',
  '0 State: 5 · 1 Memo: 20',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const code3 = (cart: S = 'held', card: S = 'held', price: S = 'held') => [p('c-cart', 'Cart()', cart), p('c-card', 'Card()', card), p('c-price', 'Price()', price)]
const dom = (b = '<b>4 AZN', bs: S = 'held', all: S = 'held') => [p('l-sec', '<section>', all), p('l-btn', '<button>', all), p('l-b', b, bs)]
const tree = (cart: S = 'held', card: S = 'held', price: S = 'held') => [p('t-cart', 'Cart', cart), p('t-card', '  Card', card), p('t-price', '    Price', price)]

export const steps: Step[] = [
  {
    title: 'Three components, one page',
    caption: 'Cart owns the quantity and a memoized total. It renders a Card, and puts a button and a Price inside it as children. The browser only ever sees section, button and b.',
    line: at('function Cart()'),
    sent: code3('focus'),
    panel: [],
    live: dom(),
    out: [],
  },
  {
    title: 'The hook React looks for',
    caption: 'When React loads it checks window.__REACT_DEVTOOLS_GLOBAL_HOOK__ and reports every commit to it. The extension installs that global; react: true installs a stand-in on the same name.',
    line: at("open('/', { react: true })"),
    sent: code3(),
    panel: [p('d-hook', 'hook installed', 'focus')],
    live: dom(),
    out: [],
  },
  {
    title: 'The tree: components only',
    caption: 'The Components tab lists components, nested by where they render. section, button and b are hidden by the default filter; Elements is where DOM nodes live.',
    line: at('const tree = await page.react.tree()'),
    sent: code3(),
    panel: tree('focus', 'focus', 'focus'),
    live: dom(undefined, 'idle', 'idle'),
    out: upTo(3),
  },
  {
    title: 'Hooks, by position',
    caption: 'Select Cart and the right pane lists its hooks in call order: the useState value, then the useMemo result. Real DevTools names each hook; here they print as State and Memo with their index.',
    line: at('console.log(cart.hooks'),
    sent: code3('focus'),
    panel: [p('t-cart', 'Cart', 'focus'), p('h-0', '0 State: 1', 'held'), p('h-1', '1 Memo: 4', 'held')],
    live: dom(),
    out: upTo(4),
  },
  {
    title: 'Props, as received',
    caption: 'Select Price and you see the props it actually got: value is 4. When a component shows the wrong thing, this answers the first question: was it handed the wrong value?',
    line: at("'props: value ='"),
    sent: code3('held', 'held', 'focus'),
    panel: [p('t-price', 'Price', 'focus'), p('pr-v', 'value: 4', 'ok')],
    live: dom('<b>4 AZN', 'focus'),
    out: upTo(5),
  },
  {
    title: 'Owner: who created it',
    caption: '“rendered by” in DevTools lists owners: the components whose code wrote <Price … />. That is Cart, so Cart is where value comes from and where to look if it’s wrong.',
    line: at('<Price value={total} />'),
    sent: code3('focus', 'held', 'focus'),
    panel: [p('t-price', 'Price', 'held'), p('o-cart', 'owner: Cart', 'focus')],
    live: dom(),
    out: upTo(6),
  },
  {
    title: 'Parent: where it renders',
    caption: 'In the tree Price sits under Card, its parent. Card only placed {children}; it never saw value. Follow the owner for data, the parent for layout.',
    line: at("console.log('parent:'"),
    sent: code3('held', 'focus', 'held'),
    panel: [p('t-price', 'Price', 'held'), p('o-cart', 'owner: Cart', 'held'), p('o-card', 'parent: Card', 'focus')],
    live: dom(),
    out: upTo(7),
  },
  {
    title: 'Edit state live',
    caption: 'Double-click a hook value in DevTools and type 5. It calls the renderer’s overrideHookState, React re-renders Cart for real, and the page shows 20 AZN.',
    line: at("setState('Cart', 0, 5)"),
    sent: code3('focus'),
    panel: [p('t-cart', 'Cart', 'focus'), p('h-0', '0 State: 5', 'ok'), p('h-1', '1 Memo: 4', 'held')],
    live: dom('<b>20 AZN', 'ok'),
    out: upTo(9),
  },
  {
    title: 'The memo followed',
    caption: 'useMemo recomputed from the new quantity. That makes the edit box a fast way to test a state you can’t easily click your way to: an empty cart, an error, 99 items.',
    line: at('console.log(after.hooks'),
    sent: code3(),
    panel: [p('t-cart', 'Cart', 'held'), p('h-0', '0 State: 5', 'ok'), p('h-1', '1 Memo: 20', 'ok')],
    live: dom('<b>20 AZN', 'ok'),
    out: OUT,
  },
]
