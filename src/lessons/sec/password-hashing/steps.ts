import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 and node:crypto only (`node scripts/check-pg-lesson.mjs src/lessons/sec/password-hashing`).
 * Output copied verbatim; identical over repeated runs. The scrypt timing is printed bucketed (> 10 ms with N =
 * 2^14, about 30–60 ms on a laptop); the salts and keys themselves are random and never printed.
 */
export const code = `const crypto = require('crypto')
const sha = (s) => crypto.createHash('sha256')
  .update(s).digest('hex')

// A leaked table: unsalted SHA-256, two users.
const leaked = [
  { user: 'ana', hash: sha('sunshine') },
  { user: 'ben', hash: sha('sunshine') },
]
const words = ['123456', 'password', 'qwerty',
  'letmein', 'dragon', 'sunshine', 'monkey']

// 1. Hash the dictionary once, look every user up.
const table = new Map(words.map((w) => [sha(w), w]))
for (const r of leaked)
  console.log(r.user, '→', table.get(r.hash))
const same = leaked[0].hash === leaked[1].hash
console.log('guesses:', table.size, '· same:', same)

// 2. scrypt: a salt per user, slow on purpose.
const opts = { N: 2 ** 14, r: 8, p: 1 }
const kdf = (pw, salt) =>
  crypto.scryptSync(pw, salt, 32, opts)
function hash(pw) {
  const salt = crypto.randomBytes(16)
  return { salt, key: kdf(pw, salt) }
}
function verify(pw, rec) {
  const key = kdf(pw, rec.salt)
  return crypto.timingSafeEqual(key, rec.key)
}

const ana = hash('sunshine')
const ben = hash('sunshine')
console.log('same key:', ana.key.equals(ben.key))
const t = performance.now()
const ok = verify('123456', ana)
const ms = performance.now() - t
const cost = ms > 10 ? '> 10 ms' : 'fast'
console.log('one guess:', ok, cost)
console.log('verify:', verify('sunshine', ana))`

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

const SHA: Item = { id: 'sha', label: 'sha256 · fast', tone: 'macro' }
const SCRYPT: Item = { id: 'scrypt', label: 'scrypt N=2^14', tone: 'macro' }
const SALT: Item = { id: 'salt', label: 'salt per user', tone: 'macro' }
const leakedRows = (state: 'rest' | 'cracked'): Item[] =>
  ['ana', 'ben'].map((u) =>
    state === 'rest'
      ? { id: u, label: `${u} · a941a4c4…`, tone: 'neutral' }
      : { id: `${u}-pw`, label: `${u}: sunshine`, tone: 'webapi', h: 0.5, ring: u === 'ana' },
  )
const saltedRows = (active?: 'ana'): Item[] => [
  { id: 'ana-k', label: 'ana · s1 · k1', tone: 'micro', h: 0.45, active: active === 'ana' },
  { id: 'ben-k', label: 'ben · s2 · k2', tone: 'micro', h: 0.45 },
]
const O1 = ['ana → sunshine', 'ben → sunshine', 'guesses: 7 · same: true']
const O2 = [...O1, 'same key: false', 'one guess: false > 10 ms']

export const steps: Step[] = [
  {
    title: 'A leaked table',
    caption:
      'A database dump: user names and an unsalted SHA-256 of each password. ana and ben chose the same password, so their rows hold the same hash.',
    line: 7,
    left: [],
    mid: [SHA],
    right: leakedRows('rest'),
    out: [],
  },
  {
    title: 'A list of likely passwords',
    caption:
      'The attacker brings a dictionary. Real lists hold billions of leaked passwords; seven are enough to show the idea.',
    line: 10,
    left: [{ id: 'dict', label: '7 words', tone: 'stack', h: 0.6 }],
    mid: [SHA],
    right: leakedRows('rest'),
    out: [],
  },
  {
    title: 'Hash every word once',
    caption:
      'SHA-256 is built to be fast: a GPU computes billions a second. The attacker hashes each word once and keeps a map from hash to word.',
    line: 14,
    left: [{ id: 'dict', label: '7 words', tone: 'neutral', h: 0.6 }],
    mid: [SHA, { id: 'map', label: '7 hashes', tone: 'stack', h: 0.45 }],
    right: leakedRows('rest'),
    out: [],
  },
  {
    title: 'Look each user up',
    caption:
      'Every leaked hash is now one map lookup. Both passwords fall, and the attack does not get slower with more users: one table serves the whole dump.',
    line: 16,
    left: [{ id: 'dict', label: '7 words', tone: 'neutral', h: 0.6 }],
    mid: [SHA, { id: 'map', label: '7 hashes', tone: 'stack', h: 0.45 }],
    right: leakedRows('cracked'),
    out: O1.slice(0, 2),
  },
  {
    title: 'Equal passwords, equal hashes',
    caption:
      'Seven guesses in total, and the matching hashes gave away that ana and ben share a password before anyone cracked it. The same hash on another site matches too.',
    line: 18,
    left: [{ id: 'dict', label: '7 words', tone: 'neutral', h: 0.6 }],
    mid: [SHA, { id: 'map', label: '7 hashes', tone: 'stack', h: 0.45 }],
    right: [...leakedRows('cracked'), { id: 'same', label: 'same hash', tone: 'webapi' }],
    out: O1,
  },
  {
    title: 'A salt per user',
    caption:
      'hash() draws 16 random bytes for each user and feeds them into scrypt with the password. The salt is stored next to the key; it is not a secret, only unique.',
    line: 26,
    left: [],
    mid: [SCRYPT, SALT],
    right: saltedRows(),
    out: O1,
  },
  {
    title: 'Same password, different keys',
    caption:
      'ana and ben still share sunshine, but their keys differ, so the table no longer says so. A precomputed map is useless: every guess must be hashed again for each salt.',
    line: 35,
    left: [],
    mid: [SCRYPT, SALT],
    right: saltedRows(),
    out: [...O1, 'same key: false'],
  },
  {
    title: 'Each guess costs',
    caption:
      'Trying one word against ana takes more than 10 ms here, by design: N sets how much memory and time scrypt needs. Billions per second become about a hundred per core.',
    line: 37,
    left: [{ id: 'g1', label: '123456', tone: 'stack', h: 0.5 }],
    mid: [SCRYPT, SALT, { id: 'cost', label: '> 10 ms a guess', tone: 'micro' }],
    right: saltedRows('ana'),
    out: O2,
  },
  {
    title: 'Logging in still works',
    caption:
      'verify() reruns scrypt with ana’s stored salt and compares with timingSafeEqual, which takes the same time wherever the bytes differ. The right password gives true.',
    line: 30,
    left: [{ id: 'g2', label: 'sunshine', tone: 'stack', h: 0.5 }],
    mid: [SCRYPT, SALT, { id: 'eq', label: 'timingSafeEqual', tone: 'micro' }],
    right: saltedRows('ana'),
    out: [...O2, 'verify: true'],
  },
  {
    title: 'Slow on purpose',
    caption:
      'Use a password KDF: scrypt from node:crypto, or argon2id or bcrypt from a maintained library. Tune it so one login takes tens of milliseconds on your server.',
    line: 21,
    left: [],
    mid: [SCRYPT, SALT],
    right: saltedRows(),
    out: [...O2, 'verify: true'],
  },
]
