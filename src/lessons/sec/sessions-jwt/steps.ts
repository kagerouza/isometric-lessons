import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 and node:crypto only (`node scripts/check-pg-lesson.mjs src/lessons/sec/sessions-jwt`). Output
 * copied verbatim; identical over repeated runs. HS256 tokens are built by hand to show their three parts; time is a
 * fake clock in seconds so exp is stable. In an app use a maintained library (jose) with an explicit algorithm list.
 */
export const code = `const crypto = require('crypto')
const enc = (o) => Buffer.from(JSON.stringify(o))
  .toString('base64url')
const dec = (s) =>
  JSON.parse(Buffer.from(s, 'base64url').toString())
const KEY = 'server-secret' // fake, server-only
const mac = (s) => crypto.createHmac('sha256', KEY)
  .update(s).digest('base64url')

function sign(claims) {
  const body = enc({ alg: 'HS256', typ: 'JWT' }) +
    '.' + enc(claims)
  return body + '.' + mac(body)
}
// 1. "Verify" that only reads the payload.
const decode = (t) => dec(t.split('.')[1])

// 2. Check the signature, then the expiry.
function verify(t, now) {
  const [h, p, sig] = t.split('.')
  const want = Buffer.from(mac(h + '.' + p))
  const got = Buffer.from(sig)
  const ok = got.length === want.length &&
    crypto.timingSafeEqual(got, want)
  if (!ok) return 'bad sig'
  const claims = dec(p)
  return claims.exp > now ? claims : 'expired'
}

const now = 1000 // a fake clock, in seconds
const c = { sub: 'ana', role: 'user', exp: 1900 }
const t = sign(c)
console.log('payload:', decode(t))

// Anyone can swap the middle part.
const [h, , sig] = t.split('.')
const fake = enc({ ...c, role: 'admin' })
const forged = [h, fake, sig].join('.')
console.log('decode:', decode(forged).role)
console.log('verify:', verify(forged, now))
console.log('verify:', verify(t, now).role)
console.log('at 1901:', verify(t, 1901))`

/** One row on a pad: a block (h ≥ 0.45) is something held, a plate (default h 0.25) is a fact or a state. */
export interface Item {
  id: string
  label: string
  tone: 'stack' | 'macro' | 'micro' | 'webapi' | 'neutral'
  h?: number
  active?: boolean
  /** Leaked, forged or got through: drawn with an alert ring. */
  ring?: boolean
}

export interface Step extends BaseStep {
  left: Item[]
  mid: Item[]
  right: Item[]
}

const HEAD: Item = { id: 'h', label: 'alg: HS256', tone: 'macro' }
const USER: Item = { id: 'p-user', label: 'role: user', tone: 'stack', h: 0.45 }
const ADMIN: Item = { id: 'p-admin', label: 'role: admin', tone: 'webapi', h: 0.45, active: true }
const SIG: Item = { id: 's', label: 'signature', tone: 'micro' }
const KEY: Item = { id: 'key', label: 'KEY (server)', tone: 'macro' }
const HMAC: Item = { id: 'hmac', label: 'HMAC(h.p, KEY)', tone: 'macro' }
const P1 = "payload: { sub: 'ana', role: 'user', exp: 1900 }"
const OUT = [P1, 'decode: admin', 'verify: bad sig', 'verify: user', 'at 1901: expired']

export const steps: Step[] = [
  {
    title: 'Three parts',
    caption:
      'sign() base64url-encodes a header and the claims, then appends an HMAC of both made with a key only the server has. The client stores the whole string and sends it back.',
    line: 13,
    left: [HEAD, USER, SIG],
    mid: [KEY],
    right: [],
    out: [],
  },
  {
    title: 'Anyone can read it',
    caption:
      'The middle part is base64url, an encoding, not encryption. Anyone holding the token reads the claims: never put secrets or personal data there.',
    line: 33,
    left: [HEAD, USER, SIG],
    mid: [KEY, { id: 'dec', label: 'base64url', tone: 'stack' }],
    right: [{ id: 'r-user', label: 'ana · user', tone: 'micro' }],
    out: [P1],
  },
  {
    title: 'Swap the payload',
    caption:
      'Editing the claims needs no key: encode a new middle part with role admin and keep the old header and signature. The token still looks like a token.',
    line: 38,
    left: [HEAD, ADMIN, SIG],
    mid: [KEY],
    right: [],
    out: [P1],
  },
  {
    title: 'Decoding believes it',
    caption:
      'decode() reads the payload and never looks at the signature. Code that trusts it hands out admin to anyone who can type base64. Decoding is not verifying.',
    line: 39,
    left: [HEAD, ADMIN, SIG],
    mid: [KEY, { id: 'dec-only', label: 'decode only', tone: 'webapi' }],
    right: [{ id: 'r-admin', label: 'ana · admin', tone: 'webapi', h: 0.5, ring: true }],
    out: [P1, 'decode: admin'],
  },
  {
    title: 'Recompute the signature',
    caption:
      'verify() computes the HMAC of the header and payload it received, with its own key, and compares it with the signature in constant time.',
    line: 21,
    left: [HEAD, ADMIN, SIG],
    mid: [KEY, HMAC],
    right: [],
    out: [P1, 'decode: admin'],
  },
  {
    title: 'Bad signature',
    caption:
      'The payload changed, so the expected HMAC changed too, and the old signature no longer matches. Without the key the attacker cannot make one that does.',
    line: 40,
    left: [HEAD, ADMIN, SIG],
    mid: [KEY, HMAC, { id: 'neq', label: 'sig ≠ expected', tone: 'webapi' }],
    right: [{ id: 'r-401', label: 'rejected', tone: 'micro', h: 0.45 }],
    out: OUT.slice(0, 3),
  },
  {
    title: 'The real token passes',
    caption:
      'The untouched token’s signature matches, and its exp of 1900 is after the fake clock’s 1000, so the claims are returned: ana, role user.',
    line: 41,
    left: [HEAD, USER, SIG],
    mid: [KEY, HMAC, { id: 'exp', label: 'exp 1900 > 1000', tone: 'micro' }],
    right: [{ id: 'r-user', label: 'ana · user', tone: 'micro', h: 0.45 }],
    out: OUT.slice(0, 4),
  },
  {
    title: 'Until it expires',
    caption:
      'At 1901 the same token is refused. exp is the only built-in way a JWT stops working, so verify must check it and the server’s clock decides.',
    line: 42,
    left: [HEAD, USER, SIG],
    mid: [KEY, HMAC, { id: 'exp2', label: 'exp 1900 ≤ 1901', tone: 'neutral' }],
    right: [{ id: 'r-exp', label: 'expired', tone: 'neutral', h: 0.45 }],
    out: OUT,
  },
  {
    title: 'It cannot be taken back',
    caption:
      'Nothing on the server records the token, so logout cannot cancel it: a stolen JWT works until exp. Keep it minutes long with a server-checked refresh token, or use a session id.',
    line: 27,
    left: [HEAD, USER, SIG],
    mid: [KEY, HMAC],
    right: [{ id: 'r-valid', label: 'valid until exp', tone: 'webapi', h: 0.45 }],
    out: OUT,
  },
]
