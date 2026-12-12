/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-web.mjs (headless Edge for pages and
 * servers), three times with identical output; answers are the printed lines without their log · / server · /
 * browser · prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `const http = require('http')

// The bank on one port; a blog on another port of
// the same host: a different origin, the same site.
const bank = http.createServer((req, res) => {
  if (req.method === 'POST') {
    console.log('cookies:', req.headers.cookie)
    return res.end('<script>done()</script>')
  }
  res.setHeader('set-cookie', 'b=1; SameSite=Lax')
  res.end(\`<script>location =
    'http://localhost:\${blog.address().port}'
  </script>\`)
})
const blog = http.createServer((req, res) => {
  res.end(\`<body><form method=post action=
    "http://localhost:\${bank.address().port}/pay">
  </form><script>document.forms[0].submit()
  </script>\`)
})

blog.listen(0, () => bank.listen(0, () => {
  const { port } = bank.address()
  console.log(\`open http://localhost:\${port}\`)
}))`,
    answer: 'cookies: b=1',
  },
  {
    code: `const http = require('http')
let bank, evil

const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, bank)
  if (pathname === '/login') {
    // "Browsers default to Lax, so we skip it."
    res.setHeader('set-cookie', 'sid=1')
    return res.end(\`<script>
      location = '\${evil}/evil'</script>\`)
  }
  if (pathname === '/evil')
    return res.end(\`<body><form method=post
      action="\${bank}/transfer"></form><script>
      document.forms[0].submit()</script>\`)
  console.log('cookies:', req.headers.cookie)
  res.end('<script>done()</script>')
})

server.listen(0, '127.0.0.1', () => {
  const { port } = server.address()
  bank = \`http://localhost:\${port}\`
  evil = \`http://127.0.0.1:\${port}\`
  console.log(\`open \${bank}/login\`)
})`,
    answer: 'cookies: sid=1',
  },
  {
    code: `const http = require('http')
let bank, evil

const server = http.createServer((req, res) => {
  const url = new URL(req.url, bank)
  if (url.pathname === '/login') {
    res.setHeader('set-cookie',
      'sid=1; SameSite=Lax')
    return res.end(\`<script>
      location = '\${evil}/evil'</script>\`)
  }
  if (url.pathname === '/evil')
    return res.end(\`<script>location =
      '\${bank}/transfer?to=eve&amount=50'</script>\`)
  // "Transfers are GET now: simpler for the app."
  console.log(req.method, url.search,
    'cookies:', req.headers.cookie ?? 'none')
  res.end('<script>done()</script>')
})

server.listen(0, '127.0.0.1', () => {
  const { port } = server.address()
  bank = \`http://localhost:\${port}\`
  evil = \`http://127.0.0.1:\${port}\`
  console.log(\`open \${bank}/login\`)
})`,
    answer: 'GET ?to=eve&amount=50 cookies: sid=1',
  },
]
