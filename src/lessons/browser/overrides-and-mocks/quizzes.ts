/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol), three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<p id="msg"></p>
<button id="again">Refresh</button>
<script src="/app.js"></script>

// @file: app.js
async function load() {
  const res = await fetch('/api/todos')
  const todos = await res.json()
  document.querySelector('#msg').textContent =
    todos.length + ' todos'
}
load()
document.querySelector('#again').onclick = load

// @file: api/todos.json
[{ "title": "Tea" }]

// @file: run.js
const page = await open('/')
await page.override('/api/todos', '[]')
console.log(await page.text('#msg'))
await page.click('#again')
console.log(await page.text('#msg'))`,
    answer: '1 todos · 0 todos',
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
fetch('/api/todos')
  .then((res) => console.log('status', res.status))

// @file: api/todos.json
[{ "title": "Tea" }]

// @file: run.js
const page = await open()
await page.override('/api/todos',
  { status: 500, body: 'oops' })
await page.go('/')
console.log(page.requests().at(-1))
console.log(served().join(', '))`,
    answer: 'browser · status 500 · GET /api/todos · 500 · fetch · app.js:1 · GET / 200, GET /app.js 200',
  },
  {
    code: `// @file: index.html
<!doctype html>
<p id="msg"></p>
<script src="/app.js"></script>

// @file: app.js
// PR: "add an empty state"
async function load() {
  const res = await fetch('/api/todos')
  const todos = await res.json()
  const msg = document.querySelector('#msg')
  msg.textContent = todos === []
    ? 'Nothing to do'
    : todos.length + ' todos'
}
load()

// @file: api/todos.json
[{ "title": "Tea" }]

// @file: run.js
const page = await open()
await page.override('/api/todos', '[]')
await page.go('/')
console.log(await page.text('#msg'))`,
    answer: '0 todos',
  },
]
