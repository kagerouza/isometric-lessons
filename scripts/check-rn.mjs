/**
 * Run a React Native sample with React Native's real JavaScript and print what it logs.
 *
 *   node scripts/check-rn.mjs sample.jsx
 *
 * React Native 0.80 runs under Jest with its official test setup (react-native/jest/setup.js): components, FlatList,
 * Animated, AppState, Platform and the renderer are the real JavaScript; the native side (views on screen, native
 * modules) is React Native's own mocks. There is no phone: say so in the lesson.
 *
 * A sample is one listing. Its column-0 `import` lines stay at the top; everything else runs inside one async test,
 * so the sample can `await`. Import what you need (`render`, `screen`, `fireEvent`, `act` from
 * '@testing-library/react-native'). A `// @platform: android` line runs it as Android (default iOS).
 *
 * Output: console.log lines as they are; console.warn / console.error as `warn · ` / `error · ` (first line only, so
 * React's and React Native's warnings stay short); a failure as `error · <message>`. Jest's own report is left out.
 * Loading React Native's components takes several seconds on first touch, so the test itself may run 50 s (Jest's
 * default is 5 s); the whole run is killed by PID after 60 s.
 */
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const nm = join(root, 'node_modules').replace(/\\/g, '/')
const rn = `${nm}/react-native`
// React Native 0.81+ keeps its Jest setup (mocks, environment, resolver) in a separate package.
const preset = `${nm}/@react-native/jest-preset`
const src = readFileSync(resolve(process.argv[2]), 'utf8').replace(/\r\n/g, '\n')
const platform = src.match(/^\/\/ @platform: (ios|android)\s*$/m)?.[1] ?? 'ios'
const dir = mkdtempSync(join(tmpdir(), 'check-rn-'))
const d = dir.replace(/\\/g, '/')

const lines = src.split('\n')
const imports = []
const body = []
for (let i = 0; i < lines.length; i++) {
  const l = lines[i]
  if (/^import\s/.test(l)) {
    // An import can span lines until its `from '…'`.
    let full = l
    while (!/from\s+['"][^'"]+['"]\s*;?\s*$/.test(full) && !/^import\s+['"]/.test(full) && i + 1 < lines.length) full += '\n' + lines[++i]
    imports.push(full)
  } else body.push(l)
}
writeFileSync(
  join(dir, 'sample.test.js'),
  `${imports.join('\n')}\n\ntest('sample', async () => {\n${body.join('\n')}\n}, 50_000)\n`,
)
writeFileSync(
  join(dir, 'setup.js'),
  `const util = require('util')
const out = (s) => process.stdout.write(s + '\\n')
console.log = (...a) => out(util.format(...a))
console.info = console.log
console.warn = (...a) => out('warn · ' + util.format(...a).split('\\n')[0])
console.error = (...a) => out('error · ' + util.format(...a).split('\\n')[0])
`,
)
writeFileSync(join(dir, 'babel.config.js'), `module.exports = { presets: [${JSON.stringify(`${nm}/@react-native/babel-preset`)}] }\n`)
writeFileSync(
  join(dir, 'jest.config.js'),
  `module.exports = {
  rootDir: ${JSON.stringify(d)},
  haste: { defaultPlatform: ${JSON.stringify(platform)}, platforms: ['android', 'ios', 'native'] },
  // React Native's own preset (resolver, module aliases, mocks, environment); the lines below adjust it.
  preset: ${JSON.stringify(preset)},
  moduleDirectories: ['node_modules', ${JSON.stringify(nm)}],
  transform: { '^.+\\\\.(js|jsx|ts|tsx)$': [${JSON.stringify(`${nm}/babel-jest`)}, { configFile: ${JSON.stringify(`${d}/babel.config.js`)} }] },
  transformIgnorePatterns: ['node_modules/(?!((jest-)?react-native|@react-native(-community)?|@testing-library)/)'],
  setupFiles: [${JSON.stringify(`${preset}/jest/setup.js`)}, ${JSON.stringify(`${d}/setup.js`)}],
  // Inside this run's temp folder: Jest keys its cache by rootDir, which is new every run, so a shared cache
  // was never reused and grew by ~4 MB a run.
  cacheDirectory: ${JSON.stringify(`${d}/.jest-cache`)},
}
`,
)

const report = join(dir, 'report.json')
const child = spawn(
  process.execPath,
  [join(root, 'node_modules/jest/bin/jest.js'), '-c', join(dir, 'jest.config.js'), '--runInBand', '--ci', '--json', `--outputFile=${report}`],
  { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] },
)
let stdout = ''
child.stdout.on('data', (d) => (stdout += d))
let timedOut = false
const timer = setTimeout(() => {
  timedOut = true
  try {
    if (process.platform === 'win32') execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
    else child.kill('SIGKILL')
  } catch {}
}, 60_000)

child.on('close', () => {
  clearTimeout(timer)
  // Jest prints a few lines of its own on stdout with --json; keep only what the sample wrote.
  let text = stdout.replace(/\r\n/g, '\n').replace(/^\{"numFailedTestSuites"[\s\S]*$/m, '').trimEnd()
  if (existsSync(report)) {
    const r = JSON.parse(readFileSync(report, 'utf8'))
    for (const s of r.testResults) {
      const msgs = s.assertionResults.flatMap((a) => a.failureMessages)
      if (!s.assertionResults.length && s.message) msgs.push(s.message)
      for (const m of msgs) {
        const first = m.replace(/\x1b\[[0-9;]*m/g, '').split('\n').map((l) => l.trim()).find((l) => l && !l.startsWith('●'))
        text += `\nerror · ${first}`
      }
    }
  }
  process.stdout.write(text.replace(/^\n+/, '').trimEnd() + '\n')
  if (timedOut) console.log('timeout')
  rmSync(dir, { recursive: true, force: true })
})
