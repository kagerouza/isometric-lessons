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
const api = 'http://api.test:5300/prices'
fetch(api)
  .then((r) => r.json())
  .then((d) => console.log('tea:', d.tea))
  .catch((e) => console.log('caught:', e.message))

// @file: api.test/prices.json
{ "tea": 4 }

// @header: api.test/ Access-Control-Allow-Origin: *
// @file: run.js
await open('/')`,
    answer: 'browser · tea: 4',
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
async function save() {
  throw new Error('offline')
}
save()
save().catch(() => console.log('handled'))

// @file: run.js
await open('/')`,
    answer: 'browser · handled · browser · error · Uncaught (in promise) Error: offline',
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
// PR: "fix the CORS error"
const api = 'http://api.test:5300/prices'
fetch(api, { mode: 'no-cors' })
  .then((r) => {
    console.log('status:', r.status, r.type)
    return r.json()
  })
  .then((d) => console.log('tea:', d.tea))
  .catch((e) => console.log('caught:', e.message))

// @file: api.test/prices.json
{ "tea": 4 }

// @file: run.js
await open('/')`,
    answer: 'browser · status: 0 opaque · browser · caught: Unexpected end of input',
  },
]
