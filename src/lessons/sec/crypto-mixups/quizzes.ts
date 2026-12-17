/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26.15), three times with identical
 * output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const crypto = require('crypto')
const sha = (s) => crypto.createHash('sha256')
  .update(s).digest('hex')

// "A SHA-256 token: 64 hex chars, unguessable."
const resetToken = (email, ms) => sha(email + ms)

const now = 1765000000000 // a fake clock, in ms
const sent = resetToken('ana@x.io', now)

// An attacker who asked for ana's reset tries
// every millisecond of the last second.
let tries = 0
for (let ms = now - 999; ms <= now; ms++) {
  tries++
  if (resetToken('ana@x.io', ms) === sent) break
}
console.log('found after', tries, 'tries')`,
    answer: "found after 1000 tries",
  },
  {
    code: `const crypto = require('crypto')
const key = crypto.randomBytes(32)
const ALG = 'aes-256-ctr'
const iv = crypto.randomBytes(16)

// AES-CTR: encrypted, but not authenticated.
const c = crypto.createCipheriv(ALG, key, iv)
const box = c.update('pay ana 10')

// Someone without the key flips bits in transit.
const diff = Buffer.from('10').map((x, i) =>
  x ^ Buffer.from('99')[i])
box[8] ^= diff[0]
box[9] ^= diff[1]

const d = crypto.createDecipheriv(ALG, key, iv)
console.log(d.update(box).toString())`,
    answer: "pay ana 99",
  },
  {
    code: `const crypto = require('crypto')
const key = crypto.randomBytes(32)
const ALG = 'aes-256-gcm'
const iv = crypto.randomBytes(12)

const c = crypto.createCipheriv(ALG, key, iv)
const box = Buffer.concat([c.update('pay ana 10'),
  c.final()])
const tag = c.getAuthTag()
box[9] ^= 1 // one bit flipped in transit

const d = crypto.createDecipheriv(ALG, key, iv)
d.setAuthTag(tag)
try {
  const text = d.update(box) + d.final()
  console.log(text)
} catch (e) {
  console.log('rejected:', e.message)
}`,
    answer: "rejected: Unsupported state or unable to authenticate data",
  },
]
