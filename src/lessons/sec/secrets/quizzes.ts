/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26.15), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// "Fail the build if any file contains a live key."
const KEY = /sk_live_\\w+/g
const files = [
  'a.js: sk_live_1',
  'b.js: sk_live_2',
  'c.js: none here',
  'd.js: sk_live_4',
]
const leaks = files.filter((f) => KEY.test(f))
console.log(leaks.length, 'leak(s) found')`,
    answer: '2 leak(s) found',
  },
  {
    code: `class Config {
  constructor() {
    this.region = 'eu'
    this.token = 'tok_9'
  }
  // "Keep the token out of logs."
  toJSON() { return { region: this.region } }
}

const c = new Config()
console.log(JSON.stringify(c))
console.log(c)`,
    answer: `{"region":"eu"} · Config { region: 'eu', token: 'tok_9' }`,
  },
  {
    code: `const url = new URL(
  'postgres://app:s3cret@db.internal/shop')
console.log('cannot connect to', url.href)

url.password = '***'
console.log('cannot connect to', url.href)`,
    answer: 'cannot connect to postgres://app:s3cret@db.internal/shop · cannot connect to postgres://app:***@db.internal/shop',
  },
]
