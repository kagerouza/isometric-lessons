/**
 * Quiz code and answers: language-neutral. Each is a Node server plus the page it serves, run with
 * scripts/check-web.mjs in headless Edge three times with identical output; answers are the page's lines without
 * the `browser · ` prefix, joined with " · ". The server holds some files for a fixed time so the order is stable.
 */
export const quizzes = [
  {
    code: `const http = require('node:http')
const delay = { b: 300, c: 0 }
const page = \`<script async src="/b.js"></script>
<script defer src="/c.js"></script>
<script>
  addEventListener('DOMContentLoaded',
    () => console.log('DOMContentLoaded'))
  addEventListener('load', () => {
    console.log('load')
    done()
  })
</script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end(page)
  const name = req.url.slice(1, 2)
  res.setHeader('content-type', 'text/javascript')
  setTimeout(() => res.end(
    \`console.log('\${name}', document.readyState)\`),
    delay[name])
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'c interactive · DOMContentLoaded · b interactive · load',
  },
  {
    code: `const http = require('node:http')
const delay = { 1: 200, 2: 0 }
const page = \`<script defer src="/1.js"></script>
<script defer src="/2.js"></script>
<script async src="/1.js?async"></script>
<script async src="/2.js?async"></script>
<script>setTimeout(done, 600)</script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end(page)
  const name = req.url.slice(1, 2)
  const kind = req.url.includes('async')
    ? 'async' : 'defer'
  res.setHeader('content-type', 'text/javascript')
  setTimeout(() => res.end(
    \`console.log('\${kind} \${name}')\`), delay[name])
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'async 2 · defer 1 · defer 2 · async 1',
  },
  {
    code: `const http = require('node:http')
const delay = { slow: 200, fast: 0 }
const page = \`<script>
  const add = (name, async) => {
    const s = document.createElement('script')
    s.src = '/' + name + '.js'
    if (async === false) s.async = false
    document.head.append(s)
  }
  add('slow'); add('fast')
  setTimeout(() => {
    add('slow', false); add('fast', false)
  }, 400)
  setTimeout(done, 900)
</script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end(page)
  const name = req.url.slice(1, -3)
  res.setHeader('content-type', 'text/javascript')
  setTimeout(() => res.end(
    \`console.log('\${name}')\`), delay[name])
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'fast · slow · slow · fast',
  },
]
