/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs, three times with identical
 * output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `import http from 'node:http'
import { once } from 'node:events'

// PR: "Graceful shutdown: on SIGTERM, close the
// server; in-flight requests still finish."
const a = http.createServer((req, res) =>
  res.end('ok'))
await once(a.listen(0, '127.0.0.1'), 'listening')
const url = \`http://127.0.0.1:\${a.address().port}\`
process.once('SIGTERM', () => a.close())

process.emit('SIGTERM')
// The load balancer's next check is 5 s away,
// so it still sends a's share of traffic.
const status = await fetch(url).then(
  (r) => r.status, (e) => e.cause.code)
console.log('next request to a:', status)`,
    answer: "next request to a: ECONNREFUSED",
  },
  {
    code: `import http from 'node:http'
import { once } from 'node:events'

const s = http.createServer(async (req, res) => {
  await new Promise((r) => setTimeout(r, 20))
  console.log('response sent')
  res.end('ok')
})
await once(s.listen(0, '127.0.0.1'), 'listening')
const url = \`http://127.0.0.1:\${s.address().port}\`

const reply = fetch(url) // a keep-alive connection
await once(s, 'request')
s.close(() => console.log('closed'))
console.log('close called')
console.log('body:', await (await reply).text())`,
    answer: "close called · response sent · body: ok · closed",
  },
  {
    code: `// Kubernetes sends SIGTERM, then SIGKILL after
// terminationGracePeriodSeconds: 30 by default.
const grace = 30
// The handler fails readiness and waits 10 s for
// the balancer; requests still arrive meanwhile.
// [arrives at, takes] in seconds after SIGTERM:
const requests = [[0, 2], [0, 25], [4, 12], [9, 25]]

for (const [at, takes] of requests) {
  const done = at + takes
  console.log(\`\${at}+\${takes}s:\`,
    done > grace ? 'killed' : 'finished')
}`,
    answer: "0+2s: finished · 0+25s: finished · 4+12s: finished · 9+25s: killed",
  },
]
