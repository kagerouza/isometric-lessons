/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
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

const hc = path.dirname(
  require.resolve('hermes-compiler/package.json'))
const hermesc = path.join(hc,
  'hermesc/win64-bin/hermesc.exe')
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
const feed = \`class Feed {
  static size = 20
  #page = 0
  async *pages() { yield this.#page++ }
}\`
console.log(compile(feed))
fs.rmSync(dir, { recursive: true })`,
    answer: 'async generators are unsupported',
  },
  {
    code: `import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'

const hc = path.dirname(
  require.resolve('hermes-compiler/package.json'))
const hermesc = path.join(hc,
  'hermesc/win64-bin/hermesc.exe')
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
console.log(compile('class Pin { static #k = 1 }'))
console.log(compile('const f = async () => 1'))
console.log(compile('async function* g() {}'))
fs.rmSync(dir, { recursive: true })`,
    answer: 'ok · ok · async generators are unsupported',
  },
  {
    code: `import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { transformSync } from '@babel/core'

const hc = path.dirname(
  require.resolve('hermes-compiler/package.json'))
const hermesc = path.join(hc,
  'hermesc/win64-bin/hermesc.exe')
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
const out = babel('const re = /[a-z--[aeiou]]/v')
console.log(out.includes('/v'), compile(out))
fs.rmSync(dir, { recursive: true })`,
    answer: 'true Invalid regular expression: Invalid flags',
  },
]
