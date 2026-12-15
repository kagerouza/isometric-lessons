import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/path-lookup --linux`: bash on GitHub Actions
 * Ubuntu, a fresh empty folder). Output copied verbatim; identical over three runs. `type -a` is cut to two lines because
 * the third, the runner's own node, depends on the machine.
 */
export const code = `# Two folders, each with a program called node.
mkdir bin1 bin2
printf '#!/bin/sh\\necho node from bin1\\n' > bin1/node
printf '#!/bin/sh\\necho node from bin2\\n' > bin2/node
chmod +x bin1/node bin2/node

# PATH is searched left to right.
PATH="$PWD/bin2:$PWD/bin1:$PATH"
node
type -a node | head -n 2

# A function comes before PATH.
node() { echo "node the function"; }
node
type -t node
command node
unset -f node

# bash remembers where it found node.
rm bin2/node
node
hash -r
node`

/**
 * A plate in the scene. focus: the command or entry in focus · held: an entry at rest · ok: what runs · cost: shadowing,
 * stale or missing · idle: skipped, not reached. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** What you typed. */
  left: Plate[]
  /** Where bash looks, in order. */
  mid: Plate[]
  /** The program that runs, or what bash reports. */
  right: Plate[]
}

const at = (s: string) => code.split('\n').findIndex((l) => l.includes(s)) + 1

const OUT = [
  'node from bin2',
  'node is ~/bin2/node',
  'node is ~/bin1/node',
  'node the function',
  'function',
  'node from bin2',
  'script.sh: line 21: ~/bin2/node: No such file or directory',
  'node from bin1',
]
const upTo = (n: number) => OUT.slice(0, n)

const P = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const cmd = (label: string) => P('l-cmd', label, 'focus')
const b2 = (state: Plate['state'] = 'held', alert = false) => P('m-b2', '1. ~/bin2', state, alert)
const b1 = (state: Plate['state'] = 'held') => P('m-b1', '2. ~/bin1', state)
const sys = (state: Plate['state'] = 'idle') => P('m-sys', '3. /usr/local/bin…', state)

export const steps: Step[] = [
  {
    title: 'Two programs, one name',
    caption:
      'Two folders each get a tiny script called node, made executable. Which one runs when you type node depends only on where bash looks first.',
    line: at('chmod +x'),
    left: [cmd('chmod +x …')],
    mid: [P('m-f1', 'bin1/node', 'held'), P('m-f2', 'bin2/node', 'held')],
    right: [],
    out: [],
  },
  {
    title: 'PATH is an ordered list',
    caption:
      'PATH is a colon-separated list of folders. Putting bin2 first, then bin1, then the old PATH, means bash will check them in exactly that order.',
    line: at('PATH="$PWD'),
    left: [cmd('PATH=bin2:bin1:…')],
    mid: [b2(), b1(), sys()],
    right: [],
    out: [],
  },
  {
    title: 'The first match wins',
    caption:
      'bash walks PATH left to right and runs the first executable named node it finds. bin2 comes first, so bin2’s node runs and the search stops there.',
    line: at('type -a') - 1,
    left: [cmd('node')],
    mid: [b2('ok'), b1('idle'), sys()],
    right: [P('r-run', 'bin2/node runs', 'ok')],
    out: upTo(1),
  },
  {
    title: 'type -a shows every match',
    caption:
      'type -a lists every node bash could find, in order. The first line is the one that runs. When the wrong version of a tool runs, this is the first thing to check.',
    line: at('type -a'),
    left: [cmd('type -a node')],
    mid: [b2('ok'), b1('held'), sys()],
    right: [P('r-1', '~/bin2/node', 'ok'), P('r-2', '~/bin1/node', 'held')],
    out: upTo(3),
  },
  {
    title: 'A function comes first',
    caption:
      'Before PATH, bash checks aliases, then functions, then builtins. A function called node now wins over every file, whatever PATH says.',
    line: at('node() {') + 1,
    left: [cmd('node')],
    mid: [P('m-fn', 'function node', 'cost'), b2('idle'), b1('idle')],
    right: [P('r-run', 'the function', 'cost')],
    out: upTo(4),
  },
  {
    title: 'type -t names the kind',
    caption:
      'type -t prints what a name is: alias, function, builtin, file or keyword. Here it says function, which explains why no file ran.',
    line: at('type -t'),
    left: [cmd('type -t node')],
    mid: [P('m-fn', 'function node', 'cost'), b2('idle'), b1('idle')],
    right: [P('r-kind', 'function', 'held')],
    out: upTo(5),
  },
  {
    title: 'command skips functions',
    caption:
      'command node skips aliases and functions and goes straight to builtins and PATH. Scripts use it to call the real program when something may have wrapped it.',
    line: at('command node'),
    left: [cmd('command node')],
    mid: [P('m-fn', 'function node', 'idle'), b2('ok'), b1('idle')],
    right: [P('r-run', 'bin2/node runs', 'ok')],
    out: upTo(6),
  },
  {
    title: 'bash remembers the path',
    caption:
      'After the first search, bash stored node’s full path in a hash table. bin2/node is now deleted, but bash goes straight to the old path and fails, though bin1/node is right there.',
    line: at('rm bin2/node') + 1,
    left: [cmd('node')],
    mid: [P('m-hash', 'hash: ~/bin2', 'cost'), b2('idle', true), b1('idle')],
    right: [P('r-err', 'No such file', 'cost', true)],
    out: upTo(7),
  },
  {
    title: 'hash -r forgets',
    caption:
      'hash -r empties the table, so the next node searches PATH again and finds bin1. Assigning PATH also clears it. A new terminal starts with an empty table.',
    line: at('hash -r') + 1,
    left: [cmd('hash -r; node')],
    mid: [P('m-hash', 'hash: empty', 'idle'), b2('idle'), b1('ok')],
    right: [P('r-run', 'bin1/node runs', 'ok')],
    out: OUT,
  },
]
