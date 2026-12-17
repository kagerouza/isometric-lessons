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
const ua = navigator.userAgent
console.log('Chrome:', /Chrome/.test(ua))
console.log('Edg:', /Edg/.test(ua))
console.log('Safari:', /Safari/.test(ua))

// @file: run.js
await open('/')`,
    answer: 'browser · Chrome: true · browser · Edg: true · browser · Safari: true',
  },
  {
    code: `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<div class="cards"><img alt="" src="/a.svg"></div>

// @file: a.svg
<svg xmlns="http://www.w3.org/2000/svg"/>

// @file: style.css
.cards { display: block; }
@supports not (display: grid) {
  .cards { float: left; }
}
@supports selector(:has(img)) {
  .cards:has(img) { padding: 8px; }
}

// @file: run.js
const page = await open('/')
for (const line of await page.styles('.cards'))
  console.log(line)`,
    answer: 'padding: 8px · .cards:has(img) · style.css:6 · display: block · .cards · style.css:1',
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
// PR: "work around a Safari date-input bug"
const isSafari = /Safari/.test(navigator.userAgent)
if (isSafari) {
  document.documentElement.classList.add('safari')
}
console.log('workaround on:', isSafari)

// @file: run.js
await open('/')`,
    answer: 'browser · workaround on: true',
  },
]
