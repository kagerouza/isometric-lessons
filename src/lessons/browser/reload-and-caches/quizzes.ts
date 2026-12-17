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
console.log('app v1')
// @header: app.js Cache-Control: max-age=31536000

// @file: run.js
const page = await open('/')
page.requests()
served()
await page.reload()
console.log(page.requests().join('\\n'))
console.log('server got:', served())`,
    answer: "browser · app v1 · browser · app v1 · GET / · 304 · document · GET /app.js · 200 (memory cache) · script · index.html:2 · server got: [ 'GET / 304' ]",
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="app.js"></script>

// @file: app.js
console.log('app v1')
navigator.serviceWorker.register('sw.js')

// @file: sw.js
const files = ['./', 'app.js']
self.oninstall = (e) => e.waitUntil(
  caches.open('v1').then((c) => c.addAll(files)))
self.onfetch = (e) => e.respondWith(
  caches.match(e.request)
    .then((hit) => hit || fetch(e.request)))

// @file: run.js
const page = await open('/')
await page.eval('navigator.serviceWorker.ready')
await page.disableCache(true)
page.requests()
await page.reload()
console.log(page.requests().join('\\n'))`,
    answer: 'browser · app v1 · browser · app v1 · GET / · 200 (ServiceWorker) · document · GET /app.js · 200 (ServiceWorker) · script · index.html:2',
  },
  {
    code: `// @file: home.html
<!doctype html>
<a href="/home">Home</a>
<script src="/app.js"></script>
// PR: "cache the page for a day, it's faster"
// @header: /home Cache-Control: max-age=86400

// @file: app.js
console.log('app v1')

// @file: run.js
const page = await open('/home')
page.requests()
served()
await page.click('a')
console.log(page.requests().join('\\n'))
console.log('server got:', served())`,
    answer: "browser · app v1 · browser · app v1 · GET /home · 200 (disk cache) · document · GET /app.js · 304 · script · home:3 · server got: [ 'GET /app.js 304' ]",
  },
]
