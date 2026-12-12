/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20; no database is used),
 * three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const http = require('node:http')
// A server that never answers.
const server = http.createServer(() => {})

server.listen(0, async () => {
  const { port } = server.address()
  const url = \`http://localhost:\${port}\`
  const ctl = new AbortController()
  setTimeout(() => ctl.abort(), 20)
  const late = AbortSignal.timeout(20)
  for (const signal of [ctl.signal, late]) {
    try {
      await fetch(url, { signal })
    } catch (err) {
      console.log(err.name)
    }
  }
  server.closeAllConnections()
  server.close()
})`,
    answer: 'AbortError · TimeoutError',
  },
  {
    code: `let finished = 0
const work = () =>
  new Promise((ok) => setTimeout(() => {
    finished++
    ok('done')
  }, 30))

// Stop waiting for a promise after ms.
const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((_, fail) =>
    setTimeout(() => fail('timeout'), ms))])

withTimeout(work(), 10)
  .then(console.log, (err) => console.log(err))
setTimeout(() =>
  console.log('finished:', finished), 60)`,
    answer: 'timeout · finished: 1',
  },
  {
    code: `// The Cancel button, and a 5 s limit.
const user = new AbortController()
const signal = AbortSignal.any([
  user.signal,
  AbortSignal.timeout(5000),
])
signal.addEventListener('abort', () =>
  console.log('abort event:', signal.reason.name))

user.abort()
console.log('aborted:', signal.aborted)`,
    answer: 'abort event: AbortError · aborted: true',
  },
]
