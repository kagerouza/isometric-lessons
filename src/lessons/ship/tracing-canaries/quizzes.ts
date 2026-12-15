/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs three times with identical output;
 * answers are stdout, lines joined with " · ". Traffic, failures and ids come from seeded generators or counters.
 */
export const quizzes = [
  {
    code: `// PR: "Canary v2 on 1% of traffic for 10 minutes,
// then promote if its error rate is within the
// 0.5% budget." At night that is 3000 requests.
let seed = 2024
const rnd = () => (seed = seed * 16807 % 2147483647)
  / 2147483647
// Modelled: v2 has a bug that fails 2% of requests.
const failRate = { v1: 0.001, v2: 0.02 }
const sent = { v1: 0, v2: 0 }, failed = { ...sent }
for (let i = 0; i < 3000; i++) {
  const v = rnd() < 0.01 ? 'v2' : 'v1'
  sent[v]++
  if (rnd() < failRate[v]) failed[v]++
}
console.log(\`v2 \${failed.v2}/\${sent.v2} failed\`)
const rate = failed.v2 / sent.v2
console.log(rate > 0.005 ? 'roll back' : 'promote')`,
    answer: "v2 0/29 failed · promote",
  },
  {
    code: `import http from 'node:http'
import { once } from 'node:events'

let n = 0 // short ids instead of random hex
const spans = []
async function serve(name, call) {
  const s = http.createServer(async (req, res) => {
    const tp = req.headers.traceparent
    const [, trace = \`t\${++n}\`, parent = '-'] =
      tp?.split('-') ?? []
    const id = \`s\${++n}\`
    const traceparent = \`00-\${trace}-\${id}-01\`
    if (call) await call({ traceparent })
    spans.push(\`\${name}: \${trace} parent \${parent}\`)
    res.end()
  }).listen(0, '127.0.0.1')
  await once(s.unref(), 'listening')
  return \`http://127.0.0.1:\${s.address().port}\`
}
// PR: orders now calls payments through the
// shared client, which sets its own headers.
const post = (url, headers) => fetch(url, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
})
const payments = await serve('payments')
const orders = await serve('orders',
  (headers) => post(payments, headers))
const gateway = await serve('gateway',
  (headers) => fetch(orders, { headers }))
await fetch(gateway)
spans.forEach((s) => console.log(s))`,
    answer: "payments: t4 parent - · orders: t1 parent s2 · gateway: t1 parent -",
  },
  {
    code: `let seed
const rnd = () => (seed = seed * 16807 % 2147483647)
  / 2147483647

// The same 2000 requests (same seed), v2 failing
// 4% (modelled), sent to a 5% canary or everyone.
function rollout(share) {
  seed = 42
  let failed = 0
  for (let i = 0; i < 2000; i++) {
    const v2 = rnd() < share
    if (rnd() < (v2 ? 0.04 : 0.001)) failed++
  }
  return failed
}
console.log('canary 5%:', rollout(0.05), 'failed')
console.log('everyone:', rollout(1), 'failed')`,
    answer: "canary 5%: 8 failed · everyone: 80 failed",
  },
]
