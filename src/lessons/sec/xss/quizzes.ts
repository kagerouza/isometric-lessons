/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-web.mjs (headless Edge for pages and
 * servers), three times with identical output; answers are the printed lines without their log · / server · /
 * browser · prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `const http = require('http')

// "We escape < and >, so no tag can get in."
const esc = (s) => s.replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
// A display name someone chose for themselves:
const name = 'x" onerror="console.log(\`ran\`)'

http.createServer((req, res) => {
  res.end(\`<p>Avatar of \${esc(name)}</p>\` +
    \`<img src="/a.png" alt="\${esc(name)}">\`)
}).listen(0, function () {
  const { port } = this.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'ran',
  },
  {
    code: `const http = require('http')
const comment =
  '<img src=x onerror="console.log(\`ran\`)">'

http.createServer((req, res) => {
  res.setHeader('content-security-policy',
    "script-src 'nonce-r4nd'")
  res.end(\`<script nonce="r4nd">
  onsecuritypolicyviolation = (e) => {
    console.log('blocked:', e.violatedDirective)
    done() // the checker stops here
  }
  </script><p>\${comment}</p>\`)
}).listen(0, function () {
  const { port } = this.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'blocked: script-src-attr',
  },
  {
    code: `const http = require('http')

// What an injected script does when it can't
// read the cookie: it uses it instead.
const payload = \`
  console.log('read:', document.cookie || 'none')
  fetch('/api/me').then((r) => r.text())
    .then((t) => { console.log('got', t); done() })\`

http.createServer((req, res) => {
  if (req.url === '/api/me') {
    console.log('api sees:', req.headers.cookie)
    return res.end('{"email":"ana@x"}')
  }
  res.setHeader('set-cookie', 'sid=k9; HttpOnly')
  res.end(\`<script>\${payload}</script>\`)
}).listen(0, function () {
  const { port } = this.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'api sees: sid=k9 · read: none · got {"email":"ana@x"}',
  },
]
