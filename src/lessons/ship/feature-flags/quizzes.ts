/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (plain Node), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// A seeded random, so every run is the same.
let seed = 42
const random = () =>
  (seed = (seed * 16807) % 2147483647) / 2147483647

// 50% rollout, decided on every request.
const flags = { newCheckout: 50 }
const page = (user) =>
  random() * 100 < flags.newCheckout ? 'new' : 'old'

// The same user loads the page five times.
const seen = []
for (let i = 0; i < 5; i++) seen.push(page('ana'))
console.log('ana saw:', seen.join(' '))`,
    answer: "ana saw: new old old new new",
  },
  {
    code: `// PR: "Add a kill switch for the new search.
// Flags are cached for 5 minutes to spare
// the flag service."
const store = { newSearch: true }
let now = 0 // a fake clock, in seconds
const cache = new Map()
function flag(name) {
  const hit = cache.get(name)
  if (hit && now - hit.at < 300) return hit.value
  cache.set(name, { value: store[name], at: now })
  return store[name]
}
const search = () =>
  flag('newSearch') ? 'new' : 'old'

search() // a request warms the cache
now = 10
store.newSearch = false // incident: kill it
for (const t of [10, 120, 310]) {
  now = t
  console.log(\`t=\${t}s\`, search())
}`,
    answer: "t=10s new · t=120s new · t=310s old",
  },
  {
    code: `const crypto = require('crypto')
const hash = (s) => crypto.createHash('sha256')
  .update(s).digest().readUInt32BE(0) % 100
const users = Array.from({ length: 1000 },
  (_, i) => 'user' + i)

// Two experiments, each on 10% of users.
const inBoth = (bucket) => users.filter((u) =>
  bucket('search', u) < 10 && bucket('cart', u) < 10
).length

console.log('user id only:',
  inBoth((flag, u) => hash(u)))
console.log('flag + user id:',
  inBoth((flag, u) => hash(flag + ':' + u)))`,
    answer: "user id only: 113 · flag + user id: 12",
  },
]
