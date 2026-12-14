import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-rn-lesson.mjs src/lessons/rn/hermes`. hermesc is the real Hermes compiler shipped in
 * react-native/sdks (the Windows build; compile only, there is no Hermes VM here), and the preset is the real
 * @react-native/babel-preset run through @babel/core. Errors are the first line of each tool's message, with the
 * temporary path cut off. Output copied verbatim; identical over three runs.
 */
export const code = `import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { transformSync } from '@babel/core'

// The real Hermes compiler that ships with RN.
const rn = path.dirname(
  require.resolve('react-native/package.json'))
const hermesc = path.join(rn,
  'sdks/hermesc/win64-bin/hermesc.exe')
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
  optional: 'const n = user?.age ?? 0',
  private: 'class A { #n = 1 }',
  async: 'const load = async () => 42',
  with: 'with (user) { age }',
}
for (const name in samples) {
  const out = babel(samples[name])
  const after = out.startsWith('refused')
    ? out : compile(out)
  console.log(name)
  console.log('  hermesc:', compile(samples[name]))
  console.log('  babel, then hermesc:', after)
}
const hash = babel(samples.private).includes('#')
console.log('# left after babel:', hash)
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
  'optional',
  '  hermesc: ok',
  '  babel, then hermesc: ok',
  'private',
  '  hermesc: private properties are not supported',
  '  babel, then hermesc: ok',
  'async',
  '  hermesc: async functions are unsupported',
  '  babel, then hermesc: ok',
  'with',
  '  hermesc: invalid statement encountered.',
  "  babel, then hermesc: refused: 'with' in strict mode. (1:0)",
  '# left after babel: false',
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const hc = (state: Plate['state'] = 'held') => p('hc', 'hermesc', state)
const preset = (state: Plate['state'] = 'held') => p('preset', 'RN preset', state)

export const steps: Step[] = [
  {
    title: 'The compiler in node_modules',
    caption:
      'React Native ships the Hermes compiler, hermesc, inside the react-native package. A release build uses it to turn your bundle into Hermes bytecode before the app is installed.',
    line: 10,
    left: [],
    mid: [],
    right: [hc()],
    out: [],
  },
  {
    title: 'Compile ahead of time',
    caption:
      'compile writes the source to a file and runs hermesc on it. The phone then loads bytecode: no parsing and no compiling at startup. Here it prints ok or the first error.',
    line: 21,
    left: [],
    mid: [],
    right: [hc('run'), p('hbc', 'app.js.hbc', 'held')],
    out: [],
  },
  {
    title: 'Babel runs first',
    caption:
      'Metro, React Native’s bundler, runs every file through @react-native/babel-preset before hermesc sees it. The sample does both: hermesc on the source, then on Babel’s output.',
    line: 33,
    left: [],
    mid: [preset()],
    right: [hc()],
    out: [],
  },
  {
    title: 'Optional chaining: fine',
    caption: '?. and ?? compile as written. Hermes supports most modern syntax directly.',
    line: 53,
    left: [p('opt', 'user?.age', 'run')],
    mid: [preset()],
    right: [hc(), p('r', 'ok', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Private fields: refused',
    caption:
      'hermesc refuses #n outright: “private properties are not supported”. This Hermes can’t compile private class fields.',
    line: 53,
    left: [p('priv', '#n = 1', 'lost')],
    mid: [preset()],
    right: [hc(), p('r', 'no #private', 'lost')],
    out: upTo(5),
  },
  {
    title: 'Babel rewrites them',
    caption:
      'The preset turns #n into ordinary code with helper calls. Hermes compiles that without complaint. The class still behaves the same; the syntax is gone.',
    line: 54,
    left: [p('priv', '#n = 1', 'held')],
    mid: [preset('run'), p('helper', 'helper calls', 'ok')],
    right: [hc(), p('r', 'ok', 'ok')],
    out: upTo(6),
  },
  {
    title: 'Async arrows: the same story',
    caption:
      'An async arrow function is refused as written and compiles after Babel. An async function declaration is fine either way (quiz 2).',
    line: 54,
    left: [p('async', 'async () =>', 'held')],
    mid: [preset('run'), p('helper', 'helper calls', 'ok')],
    right: [hc(), p('r', 'ok', 'ok')],
    out: upTo(9),
  },
  {
    title: 'with: refused by both',
    caption:
      'with is refused by hermesc and by Babel, which treats every file as strict mode. No step of the build will turn it into something that runs.',
    line: 39,
    left: [p('with', 'with (user)', 'lost')],
    mid: [p('preset', 'strict mode', 'lost')],
    right: [hc(), p('r', 'invalid stmt', 'lost')],
    out: upTo(12),
  },
  {
    title: 'Hermes compiles Babel’s output',
    caption:
      'No # is left after Babel. Your source can use syntax Hermes refuses as long as the preset rewrites it; code that skips the preset, such as a file given straight to hermesc, has no such safety net.',
    line: 57,
    left: [p('priv', '#n = 1', 'held')],
    mid: [preset(), p('helper', 'no # left', 'ok')],
    right: [hc('ok'), p('r', 'ok', 'ok')],
    out: upTo(13),
  },
]
