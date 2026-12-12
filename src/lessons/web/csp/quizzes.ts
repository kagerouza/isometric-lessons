/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-web.mjs (a Node server plus headless
 * Edge for the first, a page served over http://localhost with a <meta> policy for the others); answers are the
 * logged lines without their `browser · ` / `log · ` prefix, joined with " · ".
 */
export const quizzes = [
  {
    code: `const http = require('node:http')
const nonce = 'abc'
const csp = \`script-src 'nonce-\${nonce}'\` +
  " 'strict-dynamic' 'self'"
const page = \`<script nonce="\${nonce}">
  const ev = 'securitypolicyviolation'
  addEventListener(ev, (e) => {
    const file = e.blockedURI.split('/').pop()
    console.log('blocked:', file)
  })
  const s = document.createElement('script')
  s.textContent = "console.log('injected')"
  document.head.append(s)
  setTimeout(done, 300)
</script>
<script src="/app.js"></script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/app.js') {
    res.setHeader('content-type', 'text/javascript')
    return res.end("console.log('app.js')")
  }
  res.writeHead(200, {
    'content-security-policy': csp,
  })
  res.end(page)
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'injected · blocked: app.js',
  },
  {
    code: `<meta http-equiv="Content-Security-Policy"
  content="script-src 'nonce-abc' 'unsafe-inline'">
<script nonce="abc">console.log('nonce')</script>
<script>console.log('no nonce')</script>
<button onclick="console.log('clicked')">x</button>
<script nonce="abc">
  document.querySelector('button').click()
  console.log('done')
</script>`,
    answer: 'nonce · done',
  },
  {
    code: `<meta http-equiv="Content-Security-Policy"
  content="script-src 'nonce-abc'">
<script nonce="abc">
  const run = (label, fn) => {
    try { console.log(label, fn()) }
    catch (e) { console.log(label, e.name) }
  }
  run('eval:', () => eval('1 + 1'))
  run('Function:', () => new Function('return 2')())
  run('JSON:', () => JSON.parse('3'))
</script>`,
    answer: 'eval: EvalError · Function: EvalError · JSON: 3',
  },
]
