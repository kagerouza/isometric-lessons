/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol), three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<meta name="viewport" content="width=device-width">
<img id="hero" sizes="100vw"
  srcset="/small.svg 400w, /large.svg 800w">

// @file: small.svg
<svg xmlns="http://www.w3.org/2000/svg"/>

// @file: large.svg
<svg xmlns="http://www.w3.org/2000/svg"/>

// @file: run.js
const page = await open()
await page.emulate({ width: 375, mobile: true,
  dpr: 2 })
await page.go('/')
const src = "hero.currentSrc.split('/').pop()"
console.log(await page.eval(src))`,
    answer: 'large.svg',
  },
  {
    code: `// @file: index.html
<!doctype html>
<meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="/style.css">
<button class="tip">?</button>

// @file: style.css
.tip:hover { outline: 2px solid teal; }
@media (hover: none) {
  .tip { outline: 2px solid teal; }
}

// @file: run.js
const page = await open('/')
const mq = (q) =>
  page.eval(\`matchMedia('\${q}').matches\`)
const none = '(hover: none)'
console.log('hover none:', await mq(none))
await page.emulate({
  width: 375, mobile: true, touch: true })
await page.go('/')
console.log('hover none:', await mq(none))`,
    answer: 'hover none: false · hover none: true',
  },
  {
    code: `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<nav class="menu">Home · Shop · Help · Account</nav>

// @file: style.css
/* PR: "hide the long menu on phones" */
@media (max-width: 600px) {
  .menu { display: none; }
}

// @file: run.js
const page = await open()
await page.emulate({ width: 375, mobile: true })
await page.go('/')
const w = await page.eval('innerWidth')
console.log('innerWidth:', w)
const { display } =
  await page.computed('.menu', 'display')
console.log('menu:', display)`,
    answer: 'innerWidth: 981 · menu: block',
  },
]
