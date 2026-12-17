/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol), three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
const prices = [3, -1, 4]
let total = 0
for (let i = 0; i < prices.length; i++) {
  total += prices[i]
}
console.log('total', total)

// @file: run.js
const page = await open()
// meant: pause when the price is negative
await page.pause('app.js', 4,
  { condition: 'prices[i] = 0' })
await page.go('/')
console.log(await page.paused())`,
    answer: 'browser · total 0 · null',
  },
  {
    code: `// @file: index.html
<!doctype html>
<ul id="list"></ul>
<button id="add">Add</button>
<script src="/lib.js"></script>
<script src="/app.js"></script>

// @file: lib.js
function render(el, items) {
  el.textContent = items.join()
}

// @file: app.js
function onAdd() {
  render(document.querySelector('#list'), ['Tea'])
  console.log('rendered')
}
document.querySelector('#add').onclick = onAdd

// @file: run.js
const page = await open('/')
await page.ignore('lib.js')
await page.pause('app.js', 2)
await page.click('#add')
await page.step('into')
const now = await page.paused()
console.log(now.reason, now.at, now.fn)`,
    answer: 'step app.js:3 onAdd',
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
function sum(list) {
  let total = 0
  // PR: "harmless, it only stops with
  // DevTools open"
  debugger
  for (const n of list) total += n
  return total
}
console.log('total', sum([3, 4]))

// @file: run.js
const page = await open('/')
const now = await page.paused()
console.log(now.reason, now.at, now.fn)`,
    answer: 'debugger statement app.js:5 sum',
  },
]
