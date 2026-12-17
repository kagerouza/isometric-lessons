/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol), three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<div id="buy" role="button" tabindex="0">Buy</div>
<script src="/app.js"></script>

// @file: app.js
buy.onclick = () => console.log('bought')

// @file: run.js
const page = await open('/')
console.log((await page.ax('#buy'))[0])`,
    answer: 'button "Buy" · focusable',
  },
  {
    code: `// @file: index.html
<!doctype html>
<input id="email" placeholder="you@example.com">
<img id="logo" src="/logo.svg">
<img id="deco" src="/logo.svg" alt="">

// @file: logo.svg
<svg xmlns="http://www.w3.org/2000/svg"/>

// @file: run.js
const page = await open('/')
const ax = async (sel) =>
  (await page.ax(sel))[0] ?? 'ignored'
console.log(await ax('#email'))
console.log(await ax('#logo'))
console.log(await ax('#deco'))`,
    answer: 'textbox "you@example.com" · focusable · image (no name) · ignored',
  },
  {
    code: `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<p class="hint">Free delivery over $50</p>

// @file: style.css
/* PR: "softer help text, still readable" */
.hint { color: #999; font-size: 14px; }

// @file: run.js
const page = await open('/')
console.log(await page.contrast('.hint'))`,
    answer: '2.84:1 · AA fail',
  },
]
