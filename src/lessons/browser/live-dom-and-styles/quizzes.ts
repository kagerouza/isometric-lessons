/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol), three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<p class="note">Free delivery</p>
<script src="/app.js"></script>

// @file: style.css
.note { color: teal; }

// @file: app.js
const note = document.querySelector('.note')
note.style.color = 'red'

// @file: run.js
const page = await open('/')
const lines = await page.styles('.note')
console.log(lines.join('\\n'))`,
    answer: 'color: red · element.style · inline · color: teal · .note · style.css:1 · overridden',
  },
  {
    code: `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<ul id="cart"><li>Tea</li></ul>
<p class="note">Free delivery</p>

// @file: style.css
.note { color: #777 !important; }
#cart + .note { color: teal; }

// @file: run.js
const page = await open('/')
const lines = await page.styles('.note')
console.log(lines.join('\\n'))`,
    answer: 'color: teal · #cart + .note · style.css:2 · overridden · color: #777 !important · .note · style.css:1',
  },
  {
    code: `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<ul id="cart"><li>Tea</li></ul>
<p class="note">Free delivery</p>

// @file: style.css
#cart + .note { color: teal; }
/* PR: "make the delivery note red" */
.note { color: red; }

// @file: run.js
const page = await open('/')
const lines = await page.styles('.note')
console.log(lines.join('\\n'))
const { color } = await page.computed('.note', 'color')
console.log('computed:', color)`,
    answer: 'color: teal · #cart + .note · style.css:1 · color: red · .note · style.css:3 · overridden · computed: rgb(0, 128, 128)',
  },
]
