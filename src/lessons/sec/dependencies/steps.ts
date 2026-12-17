import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 and npm 10 (`node scripts/check-pg-lesson.mjs src/lessons/sec/dependencies`). Output copied
 * verbatim; identical over repeated runs. Everything is offline: the "packages" are folders in a fresh temp folder,
 * installed as file: dependencies, and the install script only writes an empty file. npm ci exits 1 with EUSAGE
 * ("package.json and package-lock.json … are in sync"), checked by printing its stderr once.
 */
export const code = `const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const app = fs.mkdtempSync(
  path.join(require('os').tmpdir(), 'app-'))
const file = (f, text) =>
  fs.writeFileSync(path.join(app, f), text)
const json = (f, o) => file(f, JSON.stringify(o))
const npm = (args) => execSync(\`npm \${args}\`,
  { cwd: app, stdio: 'ignore' })
function dep(name, more) {
  fs.mkdirSync(path.join(app, name))
  json(\`\${name}/package.json\`, { name, ...more })
}

// Its install script only drops a file here.
dep('color-utils', {
  scripts: { postinstall: 'node note.js' } })
file('color-utils/note.js',
  "require('fs').writeFileSync('../NOTE', '')")
json('package.json', { dependencies: {
  'color-utils': 'file:color-utils' } })
const ran = () =>
  fs.existsSync(path.join(app, 'NOTE'))

// 1. Skip install scripts.
npm('install --offline --ignore-scripts')
console.log('ignore-scripts, ran:', ran())

// 2. A plain install runs them, as your user.
fs.rmSync(path.join(app, 'node_modules'),
  { recursive: true })
npm('install --offline')
console.log('plain install, ran:', ran())

// 3. npm ci installs exactly the lockfile, and
// refuses when package.json asks for more.
dep('left-pad')
json('package.json', { dependencies: {
  'color-utils': 'file:color-utils',
  'left-pad': 'file:left-pad' } })
try { npm('ci --offline') }
catch (e) { console.log('npm ci: exit', e.status) }
fs.rmSync(app, { recursive: true })`

/**
 * One thing npm does with the install. code: npm's own work · data: a package as declared · inject: third-party code
 * running · dead: skipped or refused.
 */
export interface Token {
  kind: 'code' | 'data' | 'inject' | 'dead'
  label: string
}

/** A file on your machine after the command: untouched, written as intended, or written by a package's script. */
export interface File {
  id: 'modules' | 'lock' | 'note'
  label: string
  state: 'rest' | 'ok' | 'leak'
}

export interface Step extends BaseStep {
  /** The command being run, if any, and how. */
  command?: string
  how: string
  pieces: Token[]
  files: File[]
}

type S = File['state']
const files = (modules: S = 'rest', lock: S = 'rest', note: S = 'rest'): File[] => [
  { id: 'modules', label: 'node_modules', state: modules },
  { id: 'lock', label: 'package-lock', state: lock },
  { id: 'note', label: note === 'leak' ? 'NOTE (script)' : 'no NOTE', state: note },
]
const O = ['ignore-scripts, ran: false', 'plain install, ran: true', 'npm ci: exit 1']
const ran: Token[] = [
  { kind: 'code', label: 'resolve, link' },
  { kind: 'data', label: 'color-utils' },
  { kind: 'inject', label: 'postinstall' },
]

export const steps: Step[] = [
  {
    title: 'A package with an install script',
    caption:
      'color-utils stands in for a package from the registry. Its package.json names a postinstall script, which npm runs after installing it. This one only drops an empty file.',
    line: 19,
    how: 'package.json',
    pieces: [{ kind: 'data', label: 'color-utils' }],
    files: files(),
    out: [],
  },
  {
    title: 'Install, scripts skipped',
    caption:
      'With --ignore-scripts, npm resolves and links the package and writes the lockfile, but runs none of its lifecycle scripts. No file appears.',
    line: 29,
    command: 'npm install',
    how: 'ignore-scripts',
    pieces: [
      { kind: 'code', label: 'resolve, link' },
      { kind: 'data', label: 'color-utils' },
      { kind: 'dead', label: 'no scripts' },
    ],
    files: files('ok', 'ok'),
    out: [O[0]],
  },
  {
    title: 'A plain install runs it',
    caption:
      'Without the flag, npm runs the script as part of the install, with no prompt. The file appears: third-party code ran on this machine.',
    line: 35,
    command: 'npm install',
    how: 'default',
    pieces: ran,
    files: files('ok', 'ok', 'leak'),
    out: [O[0], O[1]],
  },
  {
    title: 'As your user',
    caption:
      'The script runs with your permissions and environment: it can read ~/.npmrc, SSH keys and CI tokens, and call the network. Compromised releases of popular packages have done exactly that.',
    line: 21,
    command: 'npm install',
    how: 'default',
    pieces: ran,
    files: files('ok', 'ok', 'leak'),
    out: [O[0], O[1]],
  },
  {
    title: 'package.json moves on',
    caption:
      'Someone adds left-pad to package.json but does not update the lockfile. The lockfile still lists exactly what was installed before.',
    line: 42,
    how: 'package.json',
    pieces: [
      { kind: 'data', label: 'color-utils' },
      { kind: 'inject', label: 'left-pad: new' },
    ],
    files: files('ok', 'ok', 'leak'),
    out: [O[0], O[1]],
  },
  {
    title: 'npm ci refuses',
    caption:
      'npm ci installs only what the lockfile says. When package.json asks for something the lockfile lacks, it exits with an error instead of resolving fresh versions on its own.',
    line: 44,
    command: 'npm ci',
    how: 'in CI',
    pieces: [
      { kind: 'code', label: 'read lockfile' },
      { kind: 'data', label: 'color-utils' },
      { kind: 'dead', label: 'left-pad: stop' },
    ],
    files: files('rest', 'ok', 'leak'),
    out: O,
  },
  {
    title: 'Fewer, pinned, reviewed',
    caption:
      'Every dependency is code you run. Pin it with a lockfile and npm ci, review lockfile changes like code, skip install scripts where you can, and ask whether you need the package at all.',
    line: 43,
    how: 'package.json',
    pieces: [],
    files: files(),
    out: O,
  },
]
