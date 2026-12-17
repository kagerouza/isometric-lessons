/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26.15), three times with identical
 * output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const crypto = require('crypto')

// "Salted": every hash starts with our app salt.
const SALT = 'x7#appSalt'
const hash = (pw) => crypto.createHash('sha256')
  .update(SALT + pw).digest('hex')

const users = [
  { user: 'ana', hash: hash('sunshine') },
  { user: 'ben', hash: hash('sunshine') },
]
const [a, b] = users
console.log('same:', a.hash === b.hash)`,
    answer: "same: true",
  },
  {
    code: `const crypto = require('crypto')
const opts = { N: 2 ** 14, r: 8, p: 1 }
const k = (pw, salt) => crypto
  .scryptSync(pw, salt, 32, opts).toString('hex')

const s1 = crypto.randomBytes(16)
const s2 = crypto.randomBytes(16)
console.log(k('sunshine', s1) === k('sunshine', s1),
  k('sunshine', s1) === k('sunshine', s2))`,
    answer: "true false",
  },
  {
    code: `const crypto = require('crypto')

function check(input, stored) {
  try {
    return crypto.timingSafeEqual(
      Buffer.from(input), Buffer.from(stored))
  } catch (e) {
    return e.code
  }
}
console.log(check('abc', 'abc'))
console.log(check('ab', 'abc'))`,
    answer: "true · ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH",
  },
]
