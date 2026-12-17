import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 and node:crypto only (`node scripts/check-pg-lesson.mjs src/lessons/sec/crypto-mixups`). Output
 * copied verbatim; identical over repeated runs. The PRNG is a Lehmer generator seeded with a fake clock, standing
 * in for any non-cryptographic generator (V8's Math.random is xorshift128+, also recoverable from its outputs). Keys
 * and IVs are random each run; the recovered plaintext is not.
 */
export const code = `const crypto = require('crypto')

// 1. A reset token from a PRNG seeded with the
// clock. Math.random is a PRNG too: not secret.
const prng = (seed) => () =>
  (seed = (seed * 48271) % 2147483647)
const tokenAt = (sec) => prng(sec)().toString(36)
const issued = tokenAt(1765000000) // server's clock

let tries = 0
for (let s = 1765000000 - 60; ; s++) {
  tries++
  if (tokenAt(s) === issued) break
}
console.log('token guessed in', tries, 'tries')
const good = crypto.randomBytes(32).toString('hex')
console.log('randomBytes:', good.length, 'chars')

// 2. A loop compare stops at the first difference,
// so its time tells an attacker how much was right.
function steps(secret, guess) {
  let n = 0
  for (let i = 0; i < secret.length; i++) {
    n++
    if (secret[i] !== guess[i]) break
  }
  return n
}
const key = 'k9x2m7'
console.log('steps:', steps(key, 'a00000'),
  steps(key, 'k9x000'), steps(key, 'k9x2m0'))

// 3. AES-GCM with the same key and IV twice.
const k = crypto.randomBytes(32)
const ALG = 'aes-256-gcm'
const iv = crypto.randomBytes(12)
function seal(text) {
  const c = crypto.createCipheriv(ALG, k, iv)
  return Buffer.concat([c.update(text), c.final()])
}
const a = seal('pay ana 10'), b = seal('pay ben 99')
const known = Buffer.from('pay ana 10')
const out = a.map((x, i) => x ^ b[i] ^ known[i])
console.log('recovered:', out.toString())`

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

const PRNG: Item = { id: 'prng', label: 'PRNG(clock)', tone: 'macro' }
const TOKEN: Item = { id: 'tok', label: 'reset token', tone: 'macro', h: 0.5 }
const SECRET: Item = { id: 'key', label: "'k9x2m7'", tone: 'macro', h: 0.5 }
const LOOP: Item = { id: 'loop', label: 'loop compare', tone: 'macro' }
const GCM: Item = { id: 'gcm', label: 'AES-256-GCM', tone: 'macro' }
const REUSE: Item = { id: 'reuse', label: 'same key + IV', tone: 'webapi' }
const C1 = 'token guessed in 61 tries'
const C2 = 'randomBytes: 64 chars'
const C3 = 'steps: 1 4 6'
const OUT = [C1, C2, C3, 'recovered: pay ben 99']

export const steps: Step[] = [
  {
    title: 'A token from the clock',
    caption:
      'A password-reset token made by a pseudo-random generator seeded with the time. It looks random, but every value follows from the seed.',
    line: 8,
    left: [],
    mid: [PRNG],
    right: [TOKEN],
    out: [],
  },
  {
    title: 'Try every second',
    caption:
      'The attacker asked for the reset, so they know the time to within a minute. They run the same generator for each second in that window.',
    line: 11,
    left: [{ id: 'win', label: '60 s window', tone: 'stack', h: 0.5 }],
    mid: [PRNG],
    right: [TOKEN],
    out: [],
  },
  {
    title: 'Found in 61 tries',
    caption:
      'One of the seconds reproduces the token exactly. Math.random is the same kind of generator: fast, statistically fine, and predictable from a few outputs.',
    line: 15,
    left: [{ id: 'win', label: '61 tries', tone: 'webapi', h: 0.5 }],
    mid: [PRNG],
    right: [{ id: 'tok', label: 'reset token', tone: 'webapi', h: 0.5, ring: true }],
    out: [C1],
  },
  {
    title: 'Use the system’s CSPRNG',
    caption:
      'crypto.randomBytes reads the operating system’s cryptographic generator. 32 bytes is 256 bits no one can reproduce; randomUUID is fine for ids.',
    line: 16,
    left: [],
    mid: [{ id: 'csprng', label: 'randomBytes(32)', tone: 'micro' }],
    right: [{ id: 'tok2', label: '256 random bits', tone: 'micro', h: 0.5 }],
    out: [C1, C2],
  },
  {
    title: 'A compare that stops early',
    caption:
      'steps() compares like === does: character by character, stopping at the first difference. A guess that is wrong from the start costs one step.',
    line: 25,
    left: [{ id: 'g1', label: "'a00000'", tone: 'stack', h: 0.45 }],
    mid: [LOOP, { id: 's1', label: '1 step', tone: 'neutral' }],
    right: [SECRET],
    out: [C1, C2],
  },
  {
    title: 'Time leaks progress',
    caption:
      'Three right characters cost four steps, five cost six. Measured over many requests, that difference lets an attacker find a secret one character at a time.',
    line: 30,
    left: [
      { id: 'g2', label: "'k9x000'", tone: 'stack' },
      { id: 'g3', label: "'k9x2m0'", tone: 'stack', h: 0.45 },
    ],
    mid: [
      LOOP,
      { id: 's2', label: '4 steps', tone: 'webapi' },
      { id: 's3', label: '6 steps', tone: 'webapi' },
    ],
    right: [{ id: 'key', label: "'k9x2m7'", tone: 'webapi', h: 0.5, ring: true }],
    out: [C1, C2, C3],
  },
  {
    title: 'Same key, same IV',
    caption:
      'seal() encrypts two messages with AES-GCM under one key and one IV. GCM turns key and IV into a keystream and XORs it with the text, so both share the stream.',
    line: 38,
    left: [],
    mid: [GCM, REUSE],
    right: [
      { id: 'm1', label: 'pay ana 10', tone: 'macro' },
      { id: 'm2', label: 'pay ben 99', tone: 'macro', h: 0.45 },
    ],
    out: [C1, C2, C3],
  },
  {
    title: 'XOR cancels the key',
    caption:
      'a ⊕ b removes the keystream and leaves the two plaintexts XORed together. Knowing one message, here a guessable template, gives the other without the key.',
    line: 43,
    left: [{ id: 'known', label: 'pay ana 10', tone: 'stack', h: 0.45 }],
    mid: [GCM, REUSE, { id: 'xor', label: 'a ⊕ b ⊕ known', tone: 'stack' }],
    right: [
      { id: 'm1', label: 'pay ana 10', tone: 'macro' },
      { id: 'm2', label: 'pay ben 99', tone: 'webapi', h: 0.45, ring: true },
    ],
    out: OUT,
  },
  {
    title: 'Use the tools as designed',
    caption:
      'A fresh random IV for every message, crypto.randomBytes for anything secret, timingSafeEqual for secrets, and HMAC, not a plain hash, to sign data.',
    line: 36,
    left: [],
    mid: [GCM, { id: 'iv', label: 'IV per message', tone: 'micro' }],
    right: [
      { id: 'm1', label: 'pay ana 10', tone: 'micro' },
      { id: 'm2', label: 'pay ben 99', tone: 'micro', h: 0.45 },
    ],
    out: OUT,
  },
]
