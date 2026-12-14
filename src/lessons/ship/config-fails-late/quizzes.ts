/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs, three times with identical
 * output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Sensible defaults for every setting."
// The team set RETRIES=0 to turn retries off,
// and left TIMEOUT_MS empty to keep the default.
const env = { RETRIES: '0', TIMEOUT_MS: '' }

const retries = Number(env.RETRIES || 3)
const timeout = Number(env.TIMEOUT_MS ?? 5000)

console.log('retries:', retries)
console.log('timeout:', timeout)`,
    answer: "retries: 0 · timeout: 0",
  },
  {
    code: `const env = { DEBUG: '0', SAMPLING: 'False' }

console.log(Boolean(env.DEBUG))
console.log(env.DEBUG == false)
try {
  console.log(JSON.parse(env.SAMPLING))
} catch (e) {
  console.log(e.name)
}`,
    answer: "true · true · SyntaxError",
  },
  {
    code: `// Values copied from a .env file by hand.
const env = {
  PORT: ' 8080',
  TIMEOUT: '30s',
  WORKERS: '4.5',
}
console.log(Number(env.PORT))
console.log(parseInt(env.TIMEOUT))
console.log(Number(env.WORKERS))`,
    answer: "8080 · 30 · 4.5",
  },
]
