/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol), three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<button id="buy">Buy</button>
<button id="admin">Report</button>
<script type="module" src="/app.js"></script>

// @file: app.js
buy.onclick = () => (buy.textContent = 'Paid')
admin.onclick = async () => {
  const { adminReport } = await import('/admin.js')
  admin.textContent = adminReport()
}

// @file: admin.js
export function adminReport() {
  const rows = []
  for (let i = 0; i < 10; i++) rows.push(i * 2)
  return rows.join(', ')
}

// @file: run.js
const page = await open()
console.log(await page.coverage(() => page.go('/')))`,
    answer: "{ 'app.js': '80% unused' }",
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
const dark = matchMedia(
  '(prefers-color-scheme: dark)')
const name = (m) => (m ? 'dark' : 'light')
console.log('theme:', name(dark.matches))
dark.addEventListener('change', (e) => {
  console.log('theme now:', name(e.matches))
})

// @file: run.js
const page = await open('/')
await page.emulate({ colorScheme: 'dark' })
await wait(200)`,
    answer: 'browser · theme: light · browser · theme now: dark',
  },
  {
    code: `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<button id="buy">Buy</button>
<p id="msg"></p>
<script src="/app.js"></script>

// @file: style.css
button { background: teal; }
/* PR: "Coverage says unused, removing" */
.toast { animation: pop 0.3s; }

// @file: app.js
buy.onclick = () => {
  msg.textContent = 'Paid'
  msg.className = 'toast'
}

// @file: run.js
const page = await open()
const cov = await page.coverage(() => page.go('/'))
console.log(cov['style.css'])
await page.click('#buy')
const { 'animation-name': name } =
  await page.computed('#msg', 'animation-name')
console.log('after click:', name)`,
    answer: '1 of 2 rules unused · after click: pop',
  },
]
