/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26.15), three times with identical
 * output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// The app's callback: /callback?code=…&state=…
const session = { state: 'r4nd0m' } // set at login
const exchange = (code) =>
  code === 'mallory-code' ? 'mallory' : 'ana'

function callback(query) {
  // "state is optional, we skip it"
  const user = exchange(query.code)
  session.user = user
  return 'logged in as ' + user
}

// Mallory sends Ana a link with Mallory's own code.
console.log(callback({ code: 'mallory-code' }))`,
    answer: "logged in as mallory",
  },
  {
    code: `// The authorization server checks redirect_uri.
const registered = 'https://app.io'
const allowed = (uri) => uri.startsWith(registered)

console.log(allowed('https://app.io/callback'))
console.log(allowed('https://app.io.evil.net/cb'))`,
    answer: "true · true",
  },
  {
    code: `const codes = new Map([['c1', 'ana']])
function redeem(code) {
  const user = codes.get(code)
  if (!user) return 'invalid code'
  codes.delete(code)
  return 'token for ' + user
}
console.log(redeem('c1'))
console.log(redeem('c1'))`,
    answer: "token for ana · invalid code",
  },
]
