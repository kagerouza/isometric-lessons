/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-web.mjs (a Node server plus headless
 * Edge); answers are the browser lines without the `browser · ` prefix, joined with " · ". Stable across runs.
 * Quiz 3 opens the page on 127.0.0.1 and moves to localhost, so the request back to 127.0.0.1 is cross-site.
 */
export const quizzes = [
  {
    code: `const http = require('node:http')
const page = \`<script>
  document.cookie = 'sid=stolen'
  document.cookie = 'theme=light'
  console.log('js sees:', document.cookie)
  fetch('/me').then((r) => r.text()).then((t) => {
    console.log('server gets:', t)
    done()
  })
</script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.setHeader('set-cookie', [
      'sid=42; HttpOnly',
      'theme=dark',
    ])
    return res.end(page)
  }
  res.end(req.headers.cookie ?? '(none)')
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'js sees: theme=light · server gets: sid=42; theme=light',
  },
  {
    code: `const http = require('node:http')
const page = \`<script>
  const ask = (path) =>
    fetch(path).then((r) => r.text())
  ;(async () => {
    console.log('js:', document.cookie)
    console.log('/me:', await ask('/me'))
    console.log('/api/me:', await ask('/api/me'))
    done()
  })()
</script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.setHeader('set-cookie', [
      'id=root',
      'id=api; Path=/api',
    ])
    return res.end(page)
  }
  res.end(req.headers.cookie ?? '(none)')
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'js: id=root · /me: id=root · /api/me: id=api; id=root',
  },
  {
    code: `const http = require('node:http')
let port
const log = []
const server = http.createServer((req, res) => {
  const { url, headers } = req
  if (url === '/set') {
    res.setHeader('set-cookie', [
      'plain=1',
      'lax=1; SameSite=Lax',
      'strict=1; SameSite=Strict',
      'none=1; SameSite=None; Secure',
    ])
    // done() is called by the next page
    return res.end(\`<script>location =
      'http://localhost:\${port}/other'</script>\`)
  }
  if (url === '/other') return res.end(\`<script>
    fetch('http://127.0.0.1:\${port}/me',
      { credentials: 'include', mode: 'no-cors' })
      .then(() => fetch('/log'))
      .then((r) => r.text())
      .then((t) => { console.log(t); done() })
  </script>\`)
  if (url === '/me') {
    log.push(headers.cookie ?? '(none)')
  }
  res.end(log.join(' | '))
})
server.listen(0, () => {
  port = server.address().port
  console.log(\`open http://127.0.0.1:\${port}/set\`)
})`,
    answer: 'none=1',
  },
]
