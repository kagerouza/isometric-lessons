/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26.15), three times with identical
 * output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const crypto = require('crypto')
const enc = (o) => Buffer.from(JSON.stringify(o))
  .toString('base64url')
const dec = (s) =>
  JSON.parse(Buffer.from(s, 'base64url').toString())
const mac = (s) => crypto.createHmac('sha256', 'k')
  .update(s).digest('base64url')

// "Supports every algorithm the token asks for."
function verify(token) {
  const [h, p, sig] = token.split('.')
  const { alg } = dec(h)
  if (alg === 'HS256' && sig !== mac(h + '.' + p))
    return 'bad sig'
  return dec(p).role
}

const forged = [enc({ alg: 'none' }),
  enc({ sub: 'ana', role: 'admin' }), ''].join('.')
console.log(verify(forged))`,
    answer: "admin",
  },
  {
    code: `// A token copied from a request log.
const t = 'eyJhbGciOiJIUzI1NiJ9.' +
  'eyJzdWIiOiJhbmEiLCJlbWFpbCI6ImFuYUB4LmlvIn0.' +
  'c2lnbmF0dXJl'
const p = t.split('.')[1]
console.log(Buffer.from(p, 'base64url').toString())`,
    answer: "{\"sub\":\"ana\",\"email\":\"ana@x.io\"}",
  },
  {
    code: `const crypto = require('crypto')
const mac = (s) => crypto.createHmac('sha256', 'k')
  .update(s).digest('base64url')
const sign = (sub) => sub + '.' + mac(sub)
const check = (t) => {
  const [sub, sig] = t.split('.')
  return sig === mac(sub) ? sub : 'rejected'
}

const sessions = new Set()
const t = sign('ana')
sessions.add(t)

// Logout: the server forgets the session.
sessions.delete(t)
console.log('signature:', check(t))
const s = sessions.has(t) ? 'ana' : 'none'
console.log('session:', s)`,
    answer: "signature: ana · session: none",
  },
]
