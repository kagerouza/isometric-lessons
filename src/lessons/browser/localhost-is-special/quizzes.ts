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
console.log(location.host, isSecureContext)

// @file: run.js
await open('/', { host: '127.0.0.1' })
await open('/', { host: 'dev.test' })`,
    answer: 'browser · 127.0.0.1:5300 true · browser · dev.test:5300 false',
  },
  {
    code: `// @file: index.html
<!doctype html>
<button id="copy">Copy code</button>
<script src="/app.js"></script>

// @file: app.js
copy.onclick = async () => {
  await navigator.clipboard.writeText('SAVE10')
  console.log('copied')
}

// @file: run.js
const page = await open('/', { host: 'shop.test' })
await page.click('#copy')`,
    answer: "browser · error · Uncaught (in promise) TypeError: Cannot read properties of undefined (reading 'writeText')",
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: sw.js
self.addEventListener('fetch', () => {})

// @file: app.js
// PR: "offline support (works on localhost)"
navigator.serviceWorker.register('/sw.js')
console.log('offline ready')

// @file: run.js
// QA opens the http staging server
await open('/', { host: 'staging.test' })`,
    answer: "browser · error · TypeError: Cannot read properties of undefined (reading 'register')",
  },
]
