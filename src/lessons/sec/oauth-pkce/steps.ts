import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 and node:crypto only (`node scripts/check-pg-lesson.mjs src/lessons/sec/oauth-pkce`). Output
 * copied verbatim; identical over repeated runs. A simulation in one process: authorize() and redeem() stand in for
 * the authorization server's /authorize and /token endpoints, and the stolen code stands in for one read from a log,
 * a referrer or another app registered for the same redirect.
 */
export const code = `const crypto = require('crypto')
const rand = () =>
  crypto.randomBytes(32).toString('base64url')
const s256 = (v) => crypto.createHash('sha256')
  .update(v).digest('base64url')

// A simulated authorization server.
const codes = new Map()
function authorize(user, challenge) {
  const code = rand()
  codes.set(code, { user, challenge })
  return code // sent back in the redirect URL
}
function redeem(code, verifier) {
  const c = codes.get(code)
  if (!c) return 'invalid code'
  const v = s256(verifier ?? '')
  if (c.challenge && v !== c.challenge)
    return 'invalid verifier'
  codes.delete(code) // one use only
  return 'token for ' + c.user
}

// 1. No PKCE: the code alone buys the token.
let code = authorize('ana')
const stolen = code // from a log or another app
console.log('attacker:', redeem(stolen))
console.log('app:', redeem(code))

// 2. PKCE: the app keeps a random verifier,
// and only its hash goes out with the login.
const verifier = rand()
code = authorize('ana', s256(verifier))
console.log('attacker:', redeem(code))
console.log('attacker:', redeem(code, 'guess'))
console.log('app:', redeem(code, verifier))`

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

const CODE: Item = { id: 'code', label: 'code → ana', tone: 'macro', h: 0.45 }
const USED: Item = { id: 'code', label: 'code used', tone: 'neutral' }
const CHALLENGE: Item = { id: 'chal', label: 'challenge S256', tone: 'macro' }
const VERIFIER: Item = { id: 'ver', label: 'verifier', tone: 'macro', h: 0.5 }
const COPY: Item = { id: 'copy', label: 'code (copy)', tone: 'stack', h: 0.45 }
const OUT1 = ['attacker: token for ana', 'app: invalid code']
const OUT2 = [...OUT1, 'attacker: invalid verifier', 'attacker: invalid verifier', 'app: token for ana']

export const steps: Step[] = [
  {
    title: 'A code for ana',
    caption:
      'ana logs in at the authorization server, which redirects back to the app with a one-time code in the URL. The app will trade that code for a token.',
    line: 25,
    left: [],
    mid: [CODE],
    right: [{ id: 'redirect', label: '?code=…', tone: 'stack' }],
    out: [],
  },
  {
    title: 'The code leaks',
    caption:
      'A URL is not a safe place: proxy and server logs, the Referer header, browser history, or another app on the phone that registered the same redirect can all read it.',
    line: 26,
    left: [COPY],
    mid: [CODE],
    right: [{ id: 'redirect', label: '?code=…', tone: 'stack' }],
    out: [],
  },
  {
    title: 'Redeemed by the attacker',
    caption:
      'Without PKCE the token endpoint asks for nothing but the code (a mobile or browser app cannot keep a client secret). Whoever arrives first gets a token for ana.',
    line: 27,
    left: [COPY, { id: 'tok', label: 'token for ana', tone: 'webapi', h: 0.5, ring: true }],
    mid: [USED],
    right: [{ id: 'redirect', label: '?code=…', tone: 'stack' }],
    out: OUT1.slice(0, 1),
  },
  {
    title: 'The app is too late',
    caption:
      'Codes work once, so the real app’s exchange fails. ana sees an error and logs in again; the attacker keeps a working token.',
    line: 28,
    left: [COPY, { id: 'tok', label: 'token for ana', tone: 'webapi', h: 0.5, ring: true }],
    mid: [USED],
    right: [{ id: 'fail', label: 'invalid code', tone: 'webapi' }],
    out: OUT1,
  },
  {
    title: 'PKCE: a secret verifier',
    caption:
      'Before the login starts, the app makes 32 random bytes, the code verifier, and keeps it in memory. It never appears in a URL.',
    line: 32,
    left: [],
    mid: [],
    right: [VERIFIER],
    out: OUT1,
  },
  {
    title: 'Only its hash goes out',
    caption:
      'The login request carries s256(verifier), the code challenge. The server stores it with the code. A hash can be checked but not reversed.',
    line: 33,
    left: [],
    mid: [CODE, CHALLENGE],
    right: [VERIFIER],
    out: OUT1,
  },
  {
    title: 'A stolen code alone fails',
    caption:
      'The attacker has the code again, but redeem() now hashes the verifier sent with it and compares with the challenge. Nothing was sent, so nothing matches.',
    line: 34,
    left: [COPY, { id: 'rej1', label: 'rejected', tone: 'micro', h: 0.45 }],
    mid: [CODE, CHALLENGE],
    right: [VERIFIER],
    out: OUT2.slice(0, 3),
  },
  {
    title: 'Guessing does not help',
    caption:
      'Any made-up verifier hashes to something else. The verifier is 256 random bits, and the attacker saw only its hash, so there is nothing to guess from.',
    line: 35,
    left: [{ id: 'guess', label: "'guess'", tone: 'stack', h: 0.45 }, { id: 'rej2', label: 'rejected', tone: 'micro' }],
    mid: [CODE, CHALLENGE],
    right: [VERIFIER],
    out: OUT2.slice(0, 4),
  },
  {
    title: 'The app proves it started the login',
    caption:
      'The real app sends the code with its verifier. Its hash matches the challenge, so only the app that began this login can finish it.',
    line: 36,
    left: [],
    mid: [USED, CHALLENGE],
    right: [
      { id: 'ver', label: 'verifier', tone: 'macro', h: 0.5, active: true },
      { id: 'ok', label: 'token for ana', tone: 'micro', h: 0.45 },
    ],
    out: OUT2,
  },
  {
    title: 'PKCE and state, always',
    caption:
      'Use the authorization code flow with PKCE (S256) for every client, and check state on the callback so nobody can push their own login into a user’s session.',
    line: 18,
    left: [],
    mid: [USED, CHALLENGE],
    right: [VERIFIER],
    out: OUT2,
  },
]
