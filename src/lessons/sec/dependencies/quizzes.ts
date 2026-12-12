/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, npm 10, offline), three
 * times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const app = fs.mkdtempSync(
  path.join(require('os').tmpdir(), 'app-'))
const file = (f, text) =>
  fs.writeFileSync(path.join(app, f), text)
fs.mkdirSync(path.join(app, 'color-utils'))
file('color-utils/package.json',
  '{"name":"color-utils"}')
// Its code runs when it is loaded, not installed.
file('color-utils/index.js', "require('fs')" +
  ".writeFileSync(__dirname + '/RAN', '')")
file('package.json', JSON.stringify({ dependencies:
  { 'color-utils': 'file:color-utils' } }))
const ran = () => fs.existsSync(
  path.join(app, 'color-utils', 'RAN'))

// "CI installs with --ignore-scripts: dependencies
// can't run code on our build machines."
execSync('npm install --offline --ignore-scripts',
  { cwd: app, stdio: 'ignore' })
console.log('after install:', ran())
require(path.join(app, 'node_modules/color-utils'))
console.log('after the build loads it:', ran())
fs.rmSync(app, { recursive: true })`,
    answer: 'after install: false · after the build loads it: true',
  },
  {
    code: `// Flag names close to a popular one, but not equal.
const popular = ['lodash', 'express', 'react']

function dist(a, b) {
  let prev = [...Array(b.length + 1).keys()]
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++)
      row[j] = Math.min(prev[j] + 1,
        row[j - 1] + 1,
        prev[j - 1] + (a[i - 1] !== b[j - 1]))
    prev = row
  }
  return prev[b.length]
}

for (const name of ['lodahs', 'expresss',
  'react-dom', 'chalk']) {
  const near = popular.find((p) =>
    p !== name && dist(name, p) <= 2)
  if (near) console.log(name, '→', near)
}`,
    answer: 'lodahs → lodash · expresss → express',
  },
  {
    code: `const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const app = fs.mkdtempSync(
  path.join(require('os').tmpdir(), 'app-'))
const json = (f, o) => fs.writeFileSync(
  path.join(app, f), JSON.stringify(o))
for (const d of ['ui-kit', 'tiny-dep'])
  fs.mkdirSync(path.join(app, d))
// You add ui-kit; it has no scripts of its own.
json('ui-kit/package.json', { name: 'ui-kit',
  dependencies: {
    'tiny-dep': 'file:../tiny-dep' } })
// ui-kit depends on tiny-dep, which has one.
json('tiny-dep/package.json', { name: 'tiny-dep',
  scripts: { install: 'node -e ""' } })
json('package.json', { dependencies:
  { 'ui-kit': 'file:ui-kit' } })

execSync('npm install --offline',
  { cwd: app, stdio: 'ignore' })
const lock = require(path.join(app,
  'package-lock.json'))
const scripts = Object.entries(lock.packages)
  .filter(([, p]) => p.hasInstallScript)
  .map(([name]) => name)
console.log('install scripts:', scripts)
fs.rmSync(app, { recursive: true })`,
    answer: "install scripts: [ 'tiny-dep' ]",
  },
]
