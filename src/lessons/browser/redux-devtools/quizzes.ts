/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol, Redux DevTools stand-in), three times with identical output. Answers are the printed lines joined
 * with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<button>dark</button>
<script type="module" src="/app.js"></script>

// @file: app.js
import { createStore } from 'zustand/vanilla'
import { devtools } from 'zustand/middleware'

const ui = createStore(devtools((set) => ({
  theme: 'light',
  dark: () =>
    set({ theme: 'dark' }, false, 'ui/dark'),
}), { name: 'ui' }))
document.querySelector('button').onclick = () =>
  ui.getState().dark()

// @file: run.js
const page = await open('/', { redux: true })
await page.click('button')
const log = await page.redux.log('ui')
console.log(log.join('\\n'))`,
    answer: '0 @@INIT · 1 ui/dark',
  },
  {
    code: `// @file: index.html
<!doctype html>
<button>remove tea</button>
<script type="module" src="/app.js"></script>

// @file: app.js
import { configureStore, createSlice }
  from '@reduxjs/toolkit'

const cart = createSlice({
  name: 'cart',
  initialState: { items: ['tea', 'milk', 'jam'] },
  reducers: { removed(s, { payload }) {
    s.items = s.items.filter((i) => i !== payload)
  } },
})
const shop = configureStore({
  reducer: cart.reducer,
  devTools: { name: 'shop' },
})
document.querySelector('button').onclick = () =>
  shop.dispatch(cart.actions.removed('tea'))

// @file: run.js
const page = await open('/', { redux: true })
await page.click('button')
const diff = await page.redux.diff(1, 'shop')
console.log(diff.join('\\n'))`,
    answer: 'items.0: "tea" → "milk" · items.1: "milk" → "jam" · items.2: "jam" → (removed)',
  },
  {
    code: `// @file: index.html
<!doctype html>
<div id="root"></div>
<script type="module" src="/app.jsx"></script>

// @file: app.jsx
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { configureStore, createSlice }
  from '@reduxjs/toolkit'

const cart = createSlice({
  name: 'cart',
  initialState: { total: 0 },
  reducers: { added(s) { s.total += 4 } },
})
const shop = configureStore({
  reducer: cart.reducer,
  devTools: { name: 'shop' },
})
// PR: "show the total without react-redux"
function Total() {
  const [total, setTotal] = useState(0)
  const add = () => {
    shop.dispatch(cart.actions.added())
    setTotal(shop.getState().total)
  }
  return <button onClick={add}>{total}</button>
}
createRoot(document.querySelector('#root'))
  .render(<Total />)

// @file: run.js
const page = await open('/', {
  redux: true, react: true })
await page.click('button')
console.log('page:', await page.text('button'))
await page.redux.jump(0, 'shop')
console.log('jumped:', await page.text('button'))`,
    answer: 'page: 4 · jumped: 4',
  },
]
