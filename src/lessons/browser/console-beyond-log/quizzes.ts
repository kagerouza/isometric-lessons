/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol), three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<script type="module" src="/app.js"></script>

// @file: app.js
const cart = { items: 2, total: 7 }
console.log('loaded', cart.items)

// @file: run.js
const page = await open('/')
console.log(await page.console('cart'))
console.log(await page.console('typeof cart'))`,
    answer: "browser · loaded 2 · Uncaught ReferenceError: cart is not defined · 'undefined'",
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
const list = ['Tea']
console.log(list)
console.log([...list])
list.push('Milk')

// @file: run.js
const page = await open('/')
const [live, copy] = page.logs()
console.log(await live.expand())
console.log(await copy.expand())`,
    answer: "browser · (1) ['Tea'] · browser · (1) ['Tea'] · ['Tea', 'Milk'] · ['Tea']",
  },
  {
    code: `// @file: index.html
<!doctype html>
<button id="buy">Buy</button>
<script src="/app.js"></script>

// @file: app.js
const cart = { items: 2, total: 7 }
document.querySelector('#buy')
  .addEventListener('click', () => {
    console.log('cart', cart)
    cart.items = 0
    cart.total = 0
  })
// PR: "the reset never runs, the console shows
// items: 2 after Buy". It adds a second listener.

// @file: run.js
const page = await open('/')
await page.click('#buy')
const [log] = page.logs()
console.log('expanded:', await log.expand())
console.log(await page.console('cart.items'))`,
    answer: "browser · cart {items: 2, total: 7} · expanded: {items: 0, total: 0} · 0",
  },
]
