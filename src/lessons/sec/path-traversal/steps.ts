import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 (`node scripts/check-pg-lesson.mjs src/lessons/sec/path-traversal`). Output copied verbatim;
 * identical over repeated runs. Run on Windows, where execSync uses cmd.exe; a POSIX sh treats && the same way.
 * The files live in a fresh temp folder that the sample deletes; the second command only echoes a marker.
 */
export const code = `const fs = require('fs')
const os = require('os')
const path = require('path')
const cp = require('child_process')

// Uploads live in files/, a secret one folder up.
const base = fs.mkdtempSync(
  path.join(os.tmpdir(), 'dl-'))
const root = path.join(base, 'files')
fs.mkdirSync(root)
fs.writeFileSync(path.join(root, 'a.txt'), 'report')
fs.writeFileSync(path.join(base, 'key.txt'),
  'sk_live_42')

// 1. join() follows .. wherever it leads.
const download = (name) =>
  fs.readFileSync(path.join(root, name), 'utf8')

// 2. Resolve, then check where it landed.
function downloadSafe(name) {
  const full = path.resolve(root, name)
  const inside = full.startsWith(root + path.sep)
  return inside ? fs.readFileSync(full, 'utf8')
    : 'refused'
}

console.log('join:', download('a.txt'))
console.log('join:', download('../key.txt'))
console.log('safe:', downloadSafe('a.txt'))
console.log('safe:', downloadSafe('../key.txt'))
fs.rmSync(base, { recursive: true })

// 3. A shell parses the whole string: && starts
// a second command. An args array has no shell.
const show = 'console.log(process.argv[1])'
const name = 'a.txt && echo INJECTED'
const out = (b) => String(b).trim().split(/\\r?\\n/)
console.log('shell:', out(cp.execSync(
  \`node -e "\${show}" \${name}\`)))
console.log('array:', out(cp.execFileSync(
  process.execPath, ['-e', show, name])))`

/**
 * One piece of the path or command line as it is interpreted. code: written by the developer · data: a plain name ·
 * inject: input that changed where it points or what runs · dead: cancelled by a `..`.
 */
export interface Token {
  kind: 'code' | 'data' | 'inject' | 'dead'
  label: string
}

/** A file on disk or a process that ran: untouched, used as intended, or reached by the attack. */
export interface Thing {
  id: string
  label: string
  state: 'rest' | 'ok' | 'leak'
}

export interface Step extends BaseStep {
  input?: string
  /** How the input is used: joined into a path, resolved and checked, glued into a shell string, or an args array. */
  mode: 'join' | 'check' | 'shell' | 'array'
  parts: Token[]
  /** The containment check (check mode): did the resolved path stay inside files/? */
  inside?: boolean
  /** The input passed whole as one argument (array mode). */
  value?: string
  /** What the right pad shows: the disk, or the processes that ran. */
  place: 'disk' | 'processes'
  things: Thing[]
}

const disk = (a: Thing['state'] = 'rest', key: Thing['state'] = 'rest'): Thing[] => [
  { id: 'a', label: 'files/a.txt', state: a },
  { id: 'key', label: 'key.txt', state: key },
]
const UP = '../key.txt'
const CMD = 'a.txt && echo…'
const J = ['join: report', 'join: sk_live_42']
const S = ['safe: report', 'safe: refused']
const SH = "shell: [ 'a.txt', 'INJECTED' ]"
const AR = "array: [ 'a.txt && echo INJECTED' ]"
const traversal: Token[] = [
  { kind: 'dead', label: 'files/' },
  { kind: 'inject', label: '..' },
  { kind: 'data', label: 'key.txt' },
]
const shellParts: Token[] = [
  { kind: 'code', label: 'node -e show' },
  { kind: 'data', label: 'a.txt' },
  { kind: 'inject', label: '&&' },
  { kind: 'inject', label: 'echo INJECTED' },
]
const arrayParts: Token[] = [
  { kind: 'code', label: 'execPath' },
  { kind: 'code', label: "'-e', show" },
]

export const steps: Step[] = [
  {
    title: 'A download folder',
    caption:
      'Uploads live in files/. One folder up sits key.txt, which the server needs but must never serve. The download endpoint takes a file name from the request.',
    line: 12,
    mode: 'join',
    parts: [],
    place: 'disk',
    things: disk(),
    out: [],
  },
  {
    title: 'An ordinary download',
    caption:
      'download() joins the name onto the folder: files/ + a.txt. The name is one plain piece, so the path points where it should and the report comes back.',
    line: 27,
    input: 'a.txt',
    mode: 'join',
    parts: [
      { kind: 'code', label: 'files/' },
      { kind: 'data', label: 'a.txt' },
    ],
    place: 'disk',
    things: disk('ok'),
    out: [J[0]],
  },
  {
    title: '.. walks out',
    caption:
      'The name ../key.txt has a piece of its own: .. means the parent folder. path.join() applies it as it builds the path, so files/ is cancelled and the path leaves the folder.',
    line: 17,
    input: UP,
    mode: 'join',
    parts: traversal,
    place: 'disk',
    things: disk(),
    out: [J[0]],
  },
  {
    title: 'The key is served',
    caption:
      'readFileSync() opens whatever the path says. The server reads key.txt and sends it back. Encoded forms like %2e%2e work too once the name is decoded.',
    line: 28,
    input: UP,
    mode: 'join',
    parts: traversal,
    place: 'disk',
    things: disk('rest', 'leak'),
    out: J,
  },
  {
    title: 'Resolve, then check',
    caption:
      'downloadSafe() first resolves the name into one absolute path, with every .. applied. Then it checks the result: it must start with the folder plus a separator.',
    line: 29,
    input: 'a.txt',
    mode: 'check',
    parts: [
      { kind: 'code', label: 'files/' },
      { kind: 'data', label: 'a.txt' },
    ],
    inside: true,
    place: 'disk',
    things: disk('ok'),
    out: [...J, S[0]],
  },
  {
    title: 'Outside means refused',
    caption:
      'For ../key.txt the resolved path is the parent folder\u2019s key.txt. It does not start with files/, so the read never happens. Checking the final path catches every spelling of ..',
    line: 30,
    input: UP,
    mode: 'check',
    parts: traversal,
    inside: false,
    place: 'disk',
    things: disk(),
    out: [...J, ...S],
  },
  {
    title: 'A name on a command line',
    caption:
      'Now the name goes into a shell command. execSync() hands the whole string to a shell, which splits it into its own pieces. && is one of them: when this succeeds, run the next.',
    line: 39,
    input: CMD,
    mode: 'shell',
    parts: shellParts,
    place: 'processes',
    things: [],
    out: [...J, ...S],
  },
  {
    title: 'Two commands ran',
    caption:
      'node prints a.txt, then the shell runs echo INJECTED. Here it only prints a word; the same gap runs anything the server\u2019s user can run.',
    line: 38,
    input: CMD,
    mode: 'shell',
    parts: shellParts,
    place: 'processes',
    things: [
      { id: 'node', label: 'node', state: 'ok' },
      { id: 'echo', label: 'echo INJECTED', state: 'leak' },
    ],
    out: [...J, ...S, SH],
  },
  {
    title: 'An args array, no shell',
    caption:
      'execFileSync() starts the program directly and passes each array item as one argument. Nothing splits the name, so && is just two characters inside it.',
    line: 41,
    input: CMD,
    mode: 'array',
    parts: arrayParts,
    value: CMD,
    place: 'processes',
    things: [{ id: 'node', label: 'node', state: 'ok' }],
    out: [...J, ...S, SH, AR],
  },
  {
    title: 'Interpret, then check',
    caption:
      'Both holes are the same mistake: input reached something that splits text into parts. Check the final path after resolving it, and pass arguments as an array.',
    line: 22,
    mode: 'check',
    parts: [],
    place: 'disk',
    things: disk(),
    out: [...J, ...S, SH, AR],
  },
]
