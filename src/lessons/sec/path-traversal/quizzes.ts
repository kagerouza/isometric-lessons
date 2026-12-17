/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26.15), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const fs = require('fs')
const os = require('os')
const path = require('path')

const base = fs.mkdtempSync(
  path.join(os.tmpdir(), 'dl-'))
const root = path.join(base, 'files')
fs.mkdirSync(root)
fs.mkdirSync(root + '-old')
fs.writeFileSync(path.join(root + '-old', 'db.bak'),
  'all users')

// "Resolve, then make sure it is under root."
function download(name) {
  const full = path.resolve(root, name)
  if (!full.startsWith(root)) return 'refused'
  return fs.readFileSync(full, 'utf8')
}

console.log(download('../secret.txt'))
console.log(download('../files-old/db.bak'))
fs.rmSync(base, { recursive: true })`,
    answer: 'refused · all users',
  },
  {
    code: `const path = require('path').posix
const root = '/srv/files'

const name = '/etc/passwd'
console.log(path.join(root, name))
console.log(path.resolve(root, name))`,
    answer: '/srv/files/etc/passwd · /etc/passwd',
  },
  {
    code: `const path = require('path').posix
const root = '/srv/files'

// The check runs on the raw query string value.
function open(raw) {
  if (raw.includes('..')) return 'refused'
  const name = decodeURIComponent(raw)
  return path.join(root, name)
}

console.log(open('../etc/passwd'))
console.log(open('%2e%2e/etc/passwd'))`,
    answer: 'refused · /srv/etc/passwd',
  },
]
