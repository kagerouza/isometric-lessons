/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs, three times with identical
 * output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "/ready now checks every dependency."
// The payment provider is down; db and cache
// are fine. Three instances run this check.
const deps = {
  db: true, cache: true, payments: false,
}
const ready = () =>
  Object.values(deps).every(Boolean)

const inRotation = ['a', 'b', 'c'].filter(ready)
console.log('ready:', inRotation.length, 'of 3')
console.log('GET /catalog →',
  inRotation.length ? 200 : 503)`,
    answer: "ready: 0 of 3 · GET /catalog → 503",
  },
  {
    code: `// /ready runs select count(*) from orders.
// 20 instances, probed every 5 s by 3 load
// balancer nodes, for one minute (fake clock).
let queries = 0
const ready = () => { queries++; return 200 }

for (let t = 0; t < 60; t += 5)
  for (let instance = 0; instance < 20; instance++)
    for (let lb = 0; lb < 3; lb++) ready()

console.log('count(*) per minute:', queries)`,
    answer: "count(*) per minute: 720",
  },
  {
    code: `// /ready caches its answer for 30 s so probes
// stay cheap. The db goes down at t = 5 s.
const dbUp = (t) => t < 5
let cached
let checkedAt = -Infinity
function ready(now) {
  if (now - checkedAt >= 30) {
    cached = dbUp(now)
    checkedAt = now
  }
  return cached ? 200 : 503
}
for (const t of [0, 10, 20, 30])
  console.log(\`t=\${t}s\`, ready(t))`,
    answer: "t=0s 200 · t=10s 200 · t=20s 200 · t=30s 503",
  },
]
