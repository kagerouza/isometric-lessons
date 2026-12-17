import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/redux-devtools`). open(…, { redux: true }) installs a
 * stand-in for the Redux DevTools extension on window.__REDUX_DEVTOOLS_EXTENSION__ and
 * __REDUX_DEVTOOLS_EXTENSION_COMPOSE__, the globals Redux Toolkit's configureStore and Zustand's devtools() look for.
 * page.redux.log/diff read what the store reported; jump and dispatch go back through the store, as the extension's
 * buttons do. Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<button id="tea">+ tea</button> <b id="total"></b>
<button id="dark">dark</button>
<script type="module" src="/app.js"></script>

// @file: app.js
import { configureStore, createSlice }
  from '@reduxjs/toolkit'
import { createStore } from 'zustand/vanilla'
import { devtools } from 'zustand/middleware'

const cart = createSlice({
  name: 'cart',
  initialState: { items: [], total: 0 },
  reducers: { added(s, { payload }) {
    s.items.push(payload.name)
    s.total += payload.price
  } },
})
const shop = configureStore({
  reducer: cart.reducer,
  devTools: { name: 'shop' },
})
const ui = createStore(devtools((set) => ({
  theme: 'light',
  dark: () => set({ theme: 'dark' }),
}), { name: 'ui' }))

const $ = (s) => document.querySelector(s)
shop.subscribe(() =>
  ($('#total').textContent = shop.getState().total))
const tea = { name: 'tea', price: 4 }
$('#tea').onclick = () =>
  shop.dispatch(cart.actions.added(tea))
$('#dark').onclick = () => ui.getState().dark()

// @file: run.js
const page = await open('/', { redux: true })
for (const n of [1, 2]) await page.click('#tea')
const log = await page.redux.log('shop')
console.log(log.join('\\n'))
const diff = await page.redux.diff(2, 'shop')
console.log(diff.join('\\n'))
const jam = { name: 'jam', price: 3 }
await page.redux.dispatch(
  { type: 'cart/added', payload: jam }, 'shop')
console.log('page:', await page.text('#total'))
await page.redux.jump(1, 'shop')
console.log('jumped:', await page.text('#total'))
await page.click('#dark')
console.log((await page.redux.log('ui')).join('\\n'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a store, action or value at rest · ok: the state the page shows ·
 * cost: an action with no name · idle: a later state you jumped away from.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the stores and what dispatches to them. */
  sent: Plate[]
  /** What Redux DevTools shows: the action log, a diff. */
  panel: Plate[]
  /** The page as it is now. */
  live: Plate[]
}

const OUT = [
  '0 @@INIT',
  '1 cart/added',
  '2 cart/added',
  'items.1: (added) → "tea"',
  'total: 4 → 8',
  'page: 11',
  'jumped: 4',
  '0 @@INIT',
  '1 anonymous',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const stores = (shop: S = 'held', ui: S = 'held') => [p('s-shop', 'shop (RTK)', shop), p('s-ui', 'ui (Zustand)', ui)]
const log = (a: S = 'held', b: S = 'held', c: S = 'held') => [p('a-0', '0 @@INIT', a), p('a-1', '1 cart/added', b), p('a-2', '2 cart/added', c)]
const total = (n: string, s: S = 'held') => [p('l-total', `total ${n}`, s)]

export const steps: Step[] = [
  {
    title: 'Two stores, one extension',
    caption: 'A Redux Toolkit store named shop and a Zustand store named ui. Neither imports anything from DevTools: they look for a global the extension installs, and connect if it’s there.',
    line: at("devTools: { name: 'shop' }"),
    sent: stores('focus', 'focus'),
    panel: [],
    live: total('—'),
    out: [],
  },
  {
    title: 'The globals they look for',
    caption: 'configureStore checks window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__, Zustand’s devtools() window.__REDUX_DEVTOOLS_EXTENSION__. redux: true installs a stand-in on both names, so both stores show up in the instance list.',
    line: at("open('/', { redux: true })"),
    sent: stores(),
    panel: [p('d-shop', 'instance: shop', 'focus'), p('d-ui', 'instance: ui', 'focus')],
    live: total('—'),
    out: [],
  },
  {
    title: 'The action log',
    caption: 'Two clicks, two actions, plus @@INIT, the state the store started with. Each row is one dispatch, named by its type: createSlice names them slice/reducer, here cart/added.',
    line: at("const log = await page.redux.log('shop')"),
    sent: [p('s-click', 'click × 2', 'focus'), ...stores('held', 'idle')],
    panel: log('held', 'focus', 'focus'),
    live: total('8', 'ok'),
    out: upTo(3),
  },
  {
    title: 'Diff: what one action changed',
    caption: 'Select action 2 and the Diff tab compares the state before and after it: one item added, total from 4 to 8. Wrong state? Find the first action whose diff looks wrong.',
    line: at("page.redux.diff(2, 'shop')"),
    sent: stores('focus', 'idle'),
    panel: [p('a-2', '2 cart/added', 'focus'), p('df-1', 'items.1: + tea', 'held'), p('df-2', 'total: 4 → 8', 'held')],
    live: total('8', 'ok'),
    out: upTo(5),
  },
  {
    title: 'Dispatch by hand',
    caption: 'The Dispatcher sends an action you type, as if the app had. The reducer runs, subscribers fire and the page shows 11: a quick way to test a reducer without building the button first.',
    line: at("{ type: 'cart/added', payload: jam }"),
    sent: [p('s-jam', 'cart/added jam', 'focus'), ...stores('held', 'idle')],
    panel: [...log(), p('a-3', '3 cart/added', 'focus')],
    live: total('11', 'ok'),
    out: upTo(6),
  },
  {
    title: 'Jump back in time',
    caption: 'Jump on action 1 puts that state back in the store. The log keeps every row; the page shows 4 because it subscribed to the store and re-rendered.',
    line: at("page.redux.jump(1, 'shop')"),
    sent: stores('focus', 'idle'),
    panel: [p('a-0', '0 @@INIT', 'held'), p('a-1', '1 cart/added', 'focus'), p('a-2', '2 cart/added', 'idle'), p('a-3', '3 cart/added', 'idle')],
    live: total('4', 'ok'),
    out: upTo(7),
  },
  {
    title: 'Why the page followed',
    caption: 'shop.subscribe re-renders on every change, including a jump. UI that copies state once and never subscribes keeps showing the old number: time travel stops working, and quiz 3 shows it.',
    line: at('shop.subscribe(() =>'),
    sent: [p('s-sub', 'shop.subscribe', 'focus')],
    panel: [p('a-1', '1 cart/added', 'held')],
    live: total('4', 'ok'),
    out: upTo(7),
  },
  {
    title: 'Zustand: anonymous',
    caption: 'The ui store shows up too, but its action is called anonymous: set() has no action type to report. Pass a name as set’s third argument and the log reads like Redux.',
    line: at("dark: () => set({ theme: 'dark' })"),
    sent: stores('idle', 'focus'),
    panel: [p('u-0', '0 @@INIT', 'held'), p('u-1', '1 anonymous', 'cost', true)],
    live: [...total('4'), p('l-theme', 'theme dark', 'ok')],
    out: OUT,
  },
]
