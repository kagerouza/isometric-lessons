/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20.11), three times with identical
 * output; answers are stdout, lines joined with " · ". Everything stays on 127.0.0.1 or inside the URL parser.
 */
export const quizzes = [
  {
    code: `// Webhook URLs: refuse anything internal.
const BLOCKED = ['localhost', '127.0.0.1']
function isSafe(url) {
  const h = new URL(url).hostname
  if (BLOCKED.includes(h)) return false
  return !/^(10|192\\.168)\\./.test(h)
}

console.log(isSafe('http://127.1/'))
console.log(isSafe('http://[::1]/'))
console.log(isSafe('http://169.254.169.254/'))`,
    answer: 'false · true · true',
  },
  {
    code: `// "Only relative paths": it starts with a slash.
const safeNext = (n) => n.startsWith('/') ? n : '/'
// Where a browser goes with Location: <loc>
const lands = (loc) =>
  new URL(loc, 'https://app.example/login').host

for (const n of ['https://evil.example',
  '//evil.example', '/\\\\evil.example'])
  console.log(lands(safeNext(n)))`,
    answer: 'app.example · evil.example · evil.example',
  },
  {
    code: `const http = require('http')
const serve = (fn) => new Promise((ok) => {
  const s = http.createServer(fn).listen(0,
    '127.0.0.1', () => ok(s.address().port))
})

async function main() {
  const admin = await serve((req, res) =>
    res.end('sk_live_42'))
  // A site the check allowed. It redirects.
  const site = await serve((req, res) => {
    res.writeHead(302,
      { location: \`http://127.0.0.1:\${admin}/\` })
    res.end()
  })
  const r = await fetch(\`http://127.0.0.1:\${site}/\`)
  console.log(r.status, r.redirected)
  console.log(await r.text())
  process.exit()
}
main()`,
    answer: '200 true · sk_live_42',
  },
]
