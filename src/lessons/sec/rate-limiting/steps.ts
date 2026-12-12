import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Plain Node, no database (`node scripts/check-pg-lesson.mjs src/lessons/sec/rate-limiting` runs it the same way).
 * Output copied verbatim; identical over repeated runs. Time is a fake clock in milliseconds: the attacker's guesses
 * and the bucket's refill are computed, nothing sleeps, so 14.9 hours of attack take a fraction of a second.
 */
export const code = `// A fake clock: nothing really waits.
let now = 0 // ms
const PASSWORD = 'sunshine' // ana's: guess #900

// A token bucket per key: \`size\` tries at once,
// then \`perMin\` more each minute.
function limiter(size, perMin) {
  const buckets = new Map()
  return (key) => {
    const b = buckets.get(key)
      ?? { n: size, at: now }
    b.n = Math.min(size,
      b.n + ((now - b.at) / 60000) * perMin)
    b.at = now
    buckets.set(key, b)
    if (b.n < 1) return false
    b.n -= 1
    return true
  }
}

// The attacker sends 10 guesses a second at ana.
function attack(allow) {
  now = 0
  let tries = 0, refused = 0
  for (let i = 1; ; i++) {
    const guess = i === 900 ? 'sunshine' : \`pw\${i}\`
    while (allow && !allow('ana')) {
      refused++
      now += 100
    }
    tries++
    now += 100
    if (guess === PASSWORD) break
  }
  const t = now < 3.6e6 ? \`\${now / 1000} s\`
    : \`\${(now / 3.6e6).toFixed(1)} h\`
  return \`\${tries} tries, \${refused} refused, \${t}\`
}

console.log('no limit:', attack(null))
console.log('per account:', attack(limiter(5, 1)))`

export interface Step extends BaseStep {
  /** The guess in flight, shown on the attacker's pad. */
  guess?: string
  /** Tries that reached the password check so far. */
  tries: number
  /** The fake clock, as the scene prints it. */
  clock: string
  /** Tokens left in ana's bucket; null when there is no limiter. */
  tokens: number | null
  /** What happened to the guess this step. */
  verdict?: 'wrong' | 'refused' | 'hit'
}

const L1 = 'no limit: 900 tries, 0 refused, 90 s'
const L2 = 'per account: 900 tries, 536101 refused, 14.9 h'

export const steps: Step[] = [
  {
    title: 'A login and a word list',
    caption:
      'ana\u2019s password is sunshine, number 900 in the attacker\u2019s list. Real lists hold millions of leaked passwords, and common ones come first. The attacker sends 10 guesses a second.',
    line: 3,
    tries: 0,
    clock: 't = 0 s',
    tokens: null,
    out: [],
  },
  {
    title: 'Nothing says no',
    caption:
      'Guess 1, pw1, reaches the password check and is wrong. The login answers right away, and nothing remembers that this account just failed.',
    line: 34,
    guess: '#1 pw1',
    tries: 1,
    clock: 't = 0.1 s',
    tokens: null,
    verdict: 'wrong',
    out: [],
  },
  {
    title: 'Found in 90 seconds',
    caption:
      'Guess 900 is sunshine. Every one of the 900 tries was checked, and the account fell in a minute and a half. Without a limit, a login form is a password-guessing API.',
    line: 41,
    guess: '#900 sunshine',
    tries: 900,
    clock: 't = 90 s',
    tokens: null,
    verdict: 'hit',
    out: [L1],
  },
  {
    title: 'A bucket of tokens',
    caption:
      'limiter(5, 1) gives each key a bucket of 5 tokens that refills at 1 a minute. A try spends a token; an empty bucket means no. The key here is the account, ana.',
    line: 7,
    tries: 0,
    clock: 't = 0 s',
    tokens: 5,
    out: [L1],
  },
  {
    title: 'Five quick tries',
    caption:
      'The first five guesses each take a token and reach the password check. A person who mistypes a few times never notices the limiter.',
    line: 17,
    guess: '#5 pw5',
    tries: 5,
    clock: 't = 0.5 s',
    tokens: 0,
    verdict: 'wrong',
    out: [L1],
  },
  {
    title: 'The sixth is refused',
    caption:
      'The bucket is empty, so allow() returns false before the password is even looked at. The attacker keeps sending every 100 ms; each one is refused and costs the server almost nothing.',
    line: 16,
    guess: '#6 pw6',
    tries: 5,
    clock: 't = 0.5 s',
    tokens: 0,
    verdict: 'refused',
    out: [L1],
  },
  {
    title: 'One more each minute',
    caption:
      'Line 13 adds back the time passed times the rate. At t = 60 s there is one whole token, so guess 6 gets through, then the bucket is empty again. Speed no longer matters, only time.',
    line: 13,
    guess: '#6 pw6',
    tries: 6,
    clock: 't = 60 s',
    tokens: 0,
    verdict: 'wrong',
    out: [L1],
  },
  {
    title: '14.9 hours instead of 90 s',
    caption:
      'The same 900 guesses now take 14.9 hours and 536,101 refusals. The password still falls in the end: the limit buys time for the alert, the lockout email or the second factor to work.',
    line: 42,
    guess: '#900 sunshine',
    tries: 900,
    clock: 't = 14.9 h',
    tokens: 0,
    verdict: 'hit',
    out: [L1, L2],
  },
  {
    title: 'Per account, per IP, shared',
    caption:
      'A bucket per account stops this attack; one per IP stops one password tried on every account. And this Map lives in one process: with several servers, keep the counters in a shared store.',
    line: 8,
    tries: 900,
    clock: 't = 14.9 h',
    tokens: 0,
    out: [L1, L2],
  },
]
