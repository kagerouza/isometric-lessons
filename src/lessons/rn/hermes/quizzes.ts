/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.80 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Hermes runs modern JS, so skip Babel in
// release builds and hand hermesc our code."
import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'

const rn = path.dirname(
  require.resolve('react-native/package.json'))
const hermesc = path.join(rn,
  'sdks/hermesc/win64-bin/hermesc.exe')
const dir = fs.mkdtempSync(
  path.join(os.tmpdir(), 'h'))
function compile(source) {
  const file = path.join(dir, 'app.js')
  fs.writeFileSync(file, source)
  try {
    execFileSync(hermesc,
      ['-emit-binary', '-out', file + '.hbc', file],
      { stdio: 'pipe' })
    return 'ok'
  } catch (e) {
    const first = String(e.stderr).split('\\n')[0]
    return first.replace(/^.*error: /, '')
  }
}
const cart = \`class Cart {
  static tax = 0.18
  total(items) { return items.length }
}\`
console.log(compile(cart))
fs.rmSync(dir, { recursive: true })`,
    answer: 'invalid statement encountered.',
  },
  {
    code: `import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'

const rn = path.dirname(
  require.resolve('react-native/package.json'))
const hermesc = path.join(rn,
  'sdks/hermesc/win64-bin/hermesc.exe')
const dir = fs.mkdtempSync(
  path.join(os.tmpdir(), 'h'))
function compile(source) {
  const file = path.join(dir, 'app.js')
  fs.writeFileSync(file, source)
  try {
    execFileSync(hermesc,
      ['-emit-binary', '-out', file + '.hbc', file],
      { stdio: 'pipe' })
    return 'ok'
  } catch (e) {
    const first = String(e.stderr).split('\\n')[0]
    return first.replace(/^.*error: /, '')
  }
}
console.log(compile('const a = b?.c ?? 1'))
console.log(compile('const f = async () => 1'))
console.log(compile('async function g() { }'))
fs.rmSync(dir, { recursive: true })`,
    answer: 'ok · async functions are unsupported · ok',
  },
  {
    code: `import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { transformSync } from '@babel/core'

const rn = path.dirname(
  require.resolve('react-native/package.json'))
const hermesc = path.join(rn,
  'sdks/hermesc/win64-bin/hermesc.exe')
const dir = fs.mkdtempSync(
  path.join(os.tmpdir(), 'h'))
function compile(source) {
  const file = path.join(dir, 'app.js')
  fs.writeFileSync(file, source)
  try {
    execFileSync(hermesc,
      ['-emit-binary', '-out', file + '.hbc', file],
      { stdio: 'pipe' })
    return 'ok'
  } catch (e) {
    const first = String(e.stderr).split('\\n')[0]
    return first.replace(/^.*error: /, '')
  }
}
const babel = (source) => transformSync(source, {
  presets: ['@react-native/babel-preset'],
  filename: 'app.js', babelrc: false,
  configFile: false,
}).code
const out = babel('class Pin { #code = 1234 }')
console.log(out.includes('#'), compile(out))
fs.rmSync(dir, { recursive: true })`,
    answer: 'false ok',
  },
]
