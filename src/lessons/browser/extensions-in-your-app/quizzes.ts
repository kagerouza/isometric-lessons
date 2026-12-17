/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol, ext.js run as a content script in an isolated world), three times with identical output. Answers
 * are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<p>Hi</p>
<script>
  window.user = 'ana'
  document.body.dataset.user = 'ana'
</script>

// @file: ext.js
console.log('global:', typeof window.user)
console.log('DOM:', document.body.dataset.user)

// @file: run.js
await open('/', { extension: 'ext.js' })`,
    answer: 'browser · global: undefined · browser · DOM: ana',
  },
  {
    code: `// @file: index.html
<!doctype html>
<ul><li>Tea</li><li>Milk</li></ul>
<button>Check out</button>
<script src="/app.js"></script>

// @file: app.js
const count = () =>
  document.querySelectorAll('li').length
console.log('at load:', count())
document.querySelector('button').onclick = () =>
  console.log('on click:', count())

// @file: ext.js
const li = document.createElement('li')
li.textContent = 'Coupon: SAVE10'
document.querySelector('ul').append(li)

// @file: run.js
const page = await open('/', {
  extension: 'ext.js' })
await page.click('button')`,
    answer: 'browser · at load: 2 · browser · on click: 3',
  },
  {
    code: `// @file: index.html
<!doctype html>
<ul id="cart"><li>Tea</li><li>Milk</li></ul>
<button>Check out</button> <b id="out"></b>
<script src="/app.js"></script>

// @file: app.js
const $ = (s) => document.querySelector(s)
// PR: "fix the wrong count: only count #cart items"
$('button').onclick = () => {
  const n = document
    .querySelectorAll('#cart li').length
  $('#out').textContent = n + ' items'
}

// @file: ext.js
const li = document.createElement('li')
li.textContent = 'Coupon: SAVE10'
document.querySelector('ul').append(li)

// @file: run.js
const page = await open('/', {
  extension: 'ext.js' })
await page.click('button')
console.log(await page.text('#out'))`,
    answer: '3 items',
  },
]
