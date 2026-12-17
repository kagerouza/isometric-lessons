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
fetch('/login')

// @file: login.json
{ "ok": true }
// @header: login Set-Cookie: sid=42; Secure

// @file: run.js
const local = await open('/')
console.log(await local.cookies())
const shop = await open('/', { host: 'shop.test' })
console.log(await shop.cookies())
const login = shop.request('/login')
console.log(login.blockedCookies)`,
    answer: "[ 'sid=42 · Secure · Session' ] · [] · [ 'sid · SecureOnly' ]",
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
fetch('/login').then(() => {
  document.cookie = 'sid=hacked'
  console.log(JSON.stringify(document.cookie))
})

// @file: login.json
{ "ok": true }
// @header: login Set-Cookie: sid=42; HttpOnly

// @file: run.js
const page = await open('/')
console.log(await page.cookies())`,
    answer: "browser · \"\" · [ 'sid=42 · HttpOnly · Session' ]",
  },
  {
    code: `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
// PR: "keep the token in localStorage so the
// app can add it to every request"
localStorage.setItem('token', 'sk_live_42')

// @file: run.js
const page = await open('/')
console.log(await page.storage())
// any script on the page, a third-party one too:
const read = 'localStorage.token'
console.log(await page.console(read))`,
    answer: "{ token: 'sk_live_42' } · 'sk_live_42'",
  },
]
