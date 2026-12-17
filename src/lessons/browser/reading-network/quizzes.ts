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
fetch('/api/orders')
  .then((res) => console.log(res.ok, res.status))
  .catch(() => console.log('failed'))
// @status: /api/orders 500

// @file: run.js
const page = await open('/')
console.log(page.requests().at(-1))`,
    answer: 'browser · false 500 · GET /api/orders · 500 · fetch · app.js:1',
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/api.js"></script>
<script src="/app.js"></script>

// @file: api.js
function get(path) {
  return fetch('/api/' + path)
}

// @file: app.js
get('user')
get('cart')

// @file: api/user.json
{ "name": "Ada" }

// @file: api/cart.json
[]

// @file: run.js
const page = await open('/')
for (const line of page.requests().slice(3))
  console.log(line)`,
    answer: 'GET /api/user · 200 · fetch · api.js:2 · GET /api/cart · 200 · fetch · api.js:2',
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
// PR: "show a default avatar when it's missing"
async function avatar() {
  try {
    const res = await fetch('/api/avatar')
    return await res.text()
  } catch {
    return '/default.png'
  }
}
avatar().then((src) => console.log('src:', src))
// @status: /api/avatar 404

// @file: run.js
const page = await open('/')
console.log(page.requests().at(-1))`,
    answer: 'browser · src: not found · GET /api/avatar · 404 · fetch · app.js:4',
  },
]
