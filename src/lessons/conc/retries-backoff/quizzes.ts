/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20; no database is used),
 * three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `let calls = 0
async function charge() {
  calls++
  const err = new Error('card declined')
  err.status = 402
  throw err
}

// Try up to 4 times before giving up.
async function retry(fn, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      return await fn()
    } catch (err) {
      if (i === tries) throw err
    }
  }
}

retry(charge).catch((err) =>
  console.log(err.message, 'calls:', calls))`,
    answer: 'card declined calls: 4',
  },
  {
    code: `const retryable = (err) =>
  err.status === 503 || err.status === 429

async function retry(fn, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      return await fn(i)
    } catch (err) {
      if (i === tries || !retryable(err)) throw err
    }
  }
}
const failWith = (status) =>
  Object.assign(new Error(\`\${status}\`), { status })

// Fails with 503 twice, then answers.
const flaky = async (i) => {
  if (i < 3) throw failWith(503)
  return \`ok on call \${i}\`
}
const declined = (i) =>
  Promise.reject(failWith(i === 1 ? 402 : 503))

retry(flaky).then(console.log)
  .then(() => retry(declined))
  .catch((e) => console.log('gave up:', e.message))`,
    answer: 'ok on call 3 · gave up: 402',
  },
  {
    code: `// Full jitter waits a random time in [0, bound(n)).
const base = 0.5 // seconds
const cap = 10
const bound = (n) => Math.min(cap, base * 2 ** n)

console.log([1, 2, 3, 4, 5, 6].map(bound).join(' '))`,
    answer: '1 2 4 8 10 10',
  },
]
