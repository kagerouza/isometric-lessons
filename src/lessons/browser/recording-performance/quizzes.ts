/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol), three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<button id="sort">Sort</button>
<script src="/app.js"></script>

// @file: app.js
const chunk = () => {
  const end = performance.now() + 25
  while (performance.now() < end) {}
}
sort.onclick = () => {
  for (let i = 0; i < 8; i++) setTimeout(chunk, 0)
}

// @file: run.js
const page = await open('/')
const r = await page.perf(() => page.click('#sort'))
console.log('long tasks:', r.longTasks, r.longest)`,
    answer: 'long tasks: 0 none',
  },
  {
    code: `// @file: index.html
<!doctype html>
<div id="promo"></div>
<button id="offers">Show offers</button>
<main>Products</main>
<script src="/app.js"></script>

// @file: app.js
offers.onclick = () => {
  promo.textContent = 'Sale: 20% off'
  promo.style.height = '120px'
}

// @file: run.js
const page = await open('/')
const r = await page.perf(() =>
  page.click('#offers'))
console.log('shifts', r.shifts, 'cls', r.cls)`,
    answer: 'shifts 0 cls 0',
  },
  {
    code: `// @file: index.html
<!doctype html>
<button id="fit">Fit</button>
<main id="list"></main>
<script src="/app.js"></script>

// @file: app.js
list.innerHTML = '<p>row</p>'.repeat(40)
// PR: "use getBoundingClientRect, no more
// forced layouts"
fit.onclick = () => {
  for (const r of list.children) {
    const w = list.getBoundingClientRect().width
    r.style.width = w / 2 + 'px'
  }
}

// @file: run.js
const page = await open('/')
const r = await page.perf(() => page.click('#fit'))
const n = r.layouts
console.log('layouts', n >= 40 ? '40+' : n)`,
    answer: 'layouts 40+',
  },
]
