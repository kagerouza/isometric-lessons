import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-rn-lesson.mjs src/lessons/rn/hermes`. hermesc is the real Hermes compiler shipped in
 * the hermes-compiler package React Native 0.89 depends on (the Windows build; compile only, there is no Hermes VM
 * here), and the preset is the real @react-native/babel-preset 0.89 run through @babel/core with its default
 * transform profile (hermes-stable). Errors are the first line of each tool's message, with the
 * temporary path cut off. Output copied verbatim; identical over three runs.
 */
export const code = `import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { transformSync } from '@babel/core'

// The real Hermes compiler React Native uses.
const hc = path.dirname(
  require.resolve('hermes-compiler/package.json'))
const hermesc = path.join(hc,
  'hermesc/win64-bin/hermesc.exe')
const tmp = path.join(os.tmpdir(), 'hermes-')
const dir = fs.mkdtempSync(tmp)
// Compile to bytecode, as a release build does.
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
// What Metro does first: RN's Babel preset.
function babel(source) {
  try {
    return transformSync(source, {
      presets: ['@react-native/babel-preset'],
      filename: 'app.js', babelrc: false,
      configFile: false,
    }).code
  } catch (e) {
    const first = e.message.split('\\n')[0]
    return 'refused: ' + first.split(': ')[1]
  }
}
const samples = {
  private: 'class A { #n = 1 }',
  async: 'const load = async () => 42',
  asyncGen: 'async function* pages() {}',
  vFlag: 'const re = /[a-z--[aeiou]]/v',
  with: 'with (user) { age }',
}
for (const name in samples) {
  const out = babel(samples[name])
  console.log(name)
  console.log('  hermesc:', compile(samples[name]))
  console.log('  babel, then hermesc:',
    out.startsWith('refused') ? out : compile(out))
}
const has = (s, bit) => babel(s).includes(bit)
console.log('# kept:', has(samples.private, '#'))
console.log('async → function*:',
  has(samples.async, 'function*'))
fs.rmSync(dir, { recursive: true })`

/** One plate in the scene. */
export interface Plate {
  id: string
  label: string
  /** run: running now, in flight · held: at rest · ok: skipped, reused, done, the fix · lost: blocked, wasted, refused · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  'private',
  '  hermesc: ok',
  '  babel, then hermesc: ok',
  'async',
  '  hermesc: ok',
  '  babel, then hermesc: ok',
  'asyncGen',
  '  hermesc: async generators are unsupported',
  '  babel, then hermesc: ok',
  'vFlag',
  '  hermesc: Invalid regular expression: Invalid flags',
  '  babel, then hermesc: Invalid regular expression: Invalid flags',
  'with',
  '  hermesc: with statement is not supported',
  "  babel, then hermesc: refused: 'with' in strict mode. (1:0)",
  '# kept: true',
  'async → function*: true',
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const hc = (state: Plate['state'] = 'held') => p('hc', 'hermesc', state)
const preset = (state: Plate['state'] = 'held') => p('preset', 'RN preset', state)

export const steps: Step[] = [
  {
    title: 'The compiler in node_modules',
    caption:
      'React Native 0.89 ships the Hermes compiler, hermesc, in its own package: hermes-compiler. A release build uses it to turn your bundle into Hermes bytecode before the app is installed.',
    line: 9,
    left: [],
    mid: [],
    right: [hc()],
    out: [],
  },
  {
    title: 'Compile ahead of time',
    caption:
      'compile writes the source to a file and runs hermesc on it. The phone then loads bytecode: no parsing and no compiling at startup. Here it prints ok or the first error.',
    line: 19,
    left: [],
    mid: [],
    right: [hc('run'), p('hbc', 'app.js.hbc', 'held')],
    out: [],
  },
  {
    title: 'Babel runs first',
    caption:
      'Metro, React Native’s bundler, runs every file through @react-native/babel-preset before hermesc sees it. The sample does both: hermesc on the source, then on Babel’s output.',
    line: 32,
    left: [],
    mid: [preset()],
    right: [hc()],
    out: [],
  },
  {
    title: 'Private fields: compiled as written',
    caption:
      'This hermesc compiles #n directly, and the preset leaves the # in place (the last line confirms it). Older Hermes refused private fields, and the preset rewrote them.',
    line: 42,
    left: [p('priv', '#n = 1', 'run')],
    mid: [preset(), p('kept', '# kept', 'ok')],
    right: [hc(), p('r', 'ok', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Async: fine, rewritten anyway',
    caption:
      'hermesc compiles the async arrow as written. The preset still turns it into a function* generator (the last line confirms it). Both versions compile.',
    line: 43,
    left: [p('async', 'async () =>', 'run')],
    mid: [preset('run'), p('helper', 'function*', 'held')],
    right: [hc(), p('r', 'ok', 'ok')],
    out: upTo(6),
  },
  {
    title: 'Async generators: Babel saves you',
    caption:
      'hermesc refuses async function* as written: “async generators are unsupported”. The preset rewrites it, and Babel’s output compiles.',
    line: 44,
    left: [p('gen', 'async gen', 'lost')],
    mid: [preset('run'), p('lowered', 'rewritten', 'ok')],
    right: [hc(), p('r', 'ok', 'ok')],
    out: upTo(9),
  },
  {
    title: 'The v flag: nobody rewrites it',
    caption:
      'The regex v flag is refused by hermesc, and the preset passes it through untouched. It fails at the hermesc step of a release build, after Babel said nothing.',
    line: 45,
    left: [p('re', '/[a-z--…]/v', 'held')],
    mid: [preset(), p('pass', 'left as is', 'held')],
    right: [hc(), p('r', 'Invalid flags', 'lost')],
    out: upTo(12),
  },
  {
    title: 'with: refused by both',
    caption:
      'with is refused by hermesc and by Babel, which treats every file as strict mode. No step of the build will turn it into something that runs.',
    line: 46,
    left: [p('with', 'with (user)', 'lost')],
    mid: [p('preset', 'strict mode', 'lost')],
    right: [hc(), p('r', 'not supported', 'lost')],
    out: upTo(15),
  },
  {
    title: 'Check against your hermesc',
    caption:
      'The # is kept, yet async still became function*: the preset doesn’t track Hermes exactly. It rewrote the async generator but passed the v flag through. Only the hermesc your React Native version ships can tell.',
    line: 56,
    left: [p('priv', '#n = 1', 'held')],
    mid: [preset(), p('kept', '# kept: true', 'ok')],
    right: [hc('ok'), p('r', 'v flag: refused', 'lost')],
    out: upTo(17),
  },
]
