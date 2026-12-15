import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/quoting-and-expansion --linux`: bash on
 * GitHub Actions Ubuntu, a fresh empty folder). Output copied verbatim; identical over three runs and in Git Bash.
 * `args` stands in for any command: it prints each word it receives in brackets, so nothing is ever deleted.
 */
export const code = `# args prints each word a command receives.
args() { printf '[%s]' "$@"; echo; }
touch 'my file.txt' a.log b.log

# A space inside a variable.
f='my file.txt'
args $f
args "$f"
ls $f
ls "$f"

# A glob inside a variable.
pat='*.log'
args $pat
args "$pat"
args '$pat'

# An empty variable.
DIR=
args rm -rf $DIR/
args rm -rf "$DIR/"

# Stop if it is empty or unset.
( args rm -rf "\${DIR:?is empty}/" )
echo "exit $?"
DIR=build
args rm -rf "\${DIR:?is empty}/"`

/**
 * A plate in the scene. focus: this step's line or word · held: a variable or file at rest · ok: one word, as meant ·
 * cost: split, globbed or dangerous · idle: kept literal, not used. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** What you typed: the line in focus and the variables it uses. */
  typed: Plate[]
  /** What bash does to it: the rule that fires, the files a glob matched. */
  bash: Plate[]
  /** The words the command receives (its argv). */
  argv: Plate[]
}

const OUT = [
  '[my][file.txt]',
  '[my file.txt]',
  "ls: cannot access 'my': No such file or directory",
  "ls: cannot access 'file.txt': No such file or directory",
  'my file.txt',
  '[a.log][b.log]',
  '[*.log]',
  '[$pat]',
  '[rm][-rf][/]',
  '[rm][-rf][/]',
  'script.sh: line 24: DIR: is empty',
  'exit 1',
  '[rm][-rf][build/]',
]
const upTo = (n: number) => OUT.slice(0, n)

const cmd = (label: string): Plate => ({ id: 'l-cmd', label, state: 'focus' })
const fVar: Plate = { id: 'l-f', label: 'f=my file.txt', state: 'held' }
const patVar: Plate = { id: 'l-pat', label: 'pat=*.log', state: 'held' }
const dirVar = (value = ''): Plate => ({ id: 'l-dir', label: `DIR=${value || '(empty)'}`, state: value ? 'held' : 'cost' })
const rule = (label: string, state: Plate['state'] = 'cost'): Plate => ({ id: `b-${label}`, label, state })
const word = (label: string, state: Plate['state'], alert = false): Plate => ({ id: `a-${label}`, label, state, alert })
const files: Plate[] = [
  { id: 'b-f1', label: 'my file.txt', state: 'held' },
  { id: 'b-f2', label: 'a.log', state: 'held' },
  { id: 'b-f3', label: 'b.log', state: 'held' },
]

export const steps: Step[] = [
  {
    title: 'Three names in a folder',
    caption:
      'touch makes three files. One has a space in its name. The quotes around it are for bash, not for touch: they keep my file.txt together as one word.',
    line: 3,
    typed: [cmd('touch 3 files')],
    bash: files,
    argv: [],
    out: [],
  },
  {
    title: 'Unquoted: split into words',
    caption:
      'bash replaces $f with its value, then splits the result wherever there is a space, tab or newline. args receives two words, my and file.txt.',
    line: 7,
    typed: [cmd('args $f'), fVar],
    bash: [rule('split on spaces')],
    argv: [word('my', 'cost'), word('file.txt', 'cost')],
    out: upTo(1),
  },
  {
    title: 'Quoted: one word',
    caption:
      'Inside double quotes the value is still substituted, but never split. args receives exactly one word, space included. That’s almost always what you meant.',
    line: 8,
    typed: [cmd('args "$f"'), fVar],
    bash: [rule('no split', 'ok')],
    argv: [word('my file.txt', 'ok')],
    out: upTo(2),
  },
  {
    title: 'ls looks for two files',
    caption:
      'A real command gets the same two words. ls looks for a file called my and one called file.txt, finds neither, and fails twice. The file was right there.',
    line: 9,
    typed: [cmd('ls $f'), fVar],
    bash: [rule('split on spaces')],
    argv: [word('my', 'cost', true), word('file.txt', 'cost')],
    out: upTo(4),
  },
  {
    title: 'Quote it and it’s found',
    caption: 'With quotes, ls receives one name and finds the file. Quote every variable you expand unless you want it split.',
    line: 10,
    typed: [cmd('ls "$f"'), fVar],
    bash: [rule('no split', 'ok')],
    argv: [word('my file.txt', 'ok')],
    out: upTo(5),
  },
  {
    title: 'A glob in a variable expands',
    caption:
      'Storing *.log in a variable doesn’t make it plain text. Unquoted, the value goes through globbing, which turns it into every matching file name in the folder.',
    line: 14,
    typed: [cmd('args $pat'), patVar],
    bash: [rule('glob *.log'), files[1], files[2]],
    argv: [word('a.log', 'cost'), word('b.log', 'cost')],
    out: upTo(6),
  },
  {
    title: 'Double quotes and single quotes',
    caption:
      'In double quotes, $pat becomes *.log and stays one word, no globbing. In single quotes nothing is substituted at all: args gets the four characters $pat.',
    line: 16,
    typed: [cmd('"$pat" \'$pat\''), patVar],
    bash: [rule('no glob', 'ok'), rule('no $ inside \'\'', 'idle')],
    argv: [word('*.log', 'ok'), word('$pat', 'idle')],
    out: upTo(8),
  },
  {
    title: 'An empty variable',
    caption:
      'DIR is empty, maybe a typo or a variable that was never set. $DIR/ becomes just /. The command now reads rm -rf /, the root of the whole machine.',
    line: 20,
    typed: [cmd('rm -rf $DIR/'), dirVar()],
    bash: [rule('$DIR → nothing')],
    argv: [word('rm', 'held'), word('-rf', 'held'), word('/', 'cost', true)],
    out: upTo(9),
  },
  {
    title: 'Quotes don’t save you here',
    caption:
      'Quoting keeps words together, but an empty string plus / is still /. The quoted version gets the same three words. You need to check the value, not quote it.',
    line: 21,
    typed: [cmd('rm -rf "$DIR/"'), dirVar()],
    bash: [rule('"" + / = /')],
    argv: [word('rm', 'held'), word('-rf', 'held'), word('/', 'cost', true)],
    out: upTo(10),
  },
  {
    title: 'The guard stops the line',
    caption:
      '${DIR:?msg} stops if DIR is empty or unset: bash prints the message and the command never runs. Run in ( ) here so the script can carry on and show exit 1.',
    line: 24,
    typed: [cmd('"${DIR:?…}/"'), dirVar()],
    bash: [rule('DIR: is empty')],
    argv: [],
    out: upTo(12),
  },
  {
    title: 'With a value, it passes',
    caption:
      'Once DIR holds a value, the guard steps aside and the command gets build/, one word. Quote the variable and guard anything that deletes or overwrites.',
    line: 27,
    typed: [cmd('"${DIR:?…}/"'), dirVar('build')],
    bash: [rule('DIR is set', 'ok')],
    argv: [word('rm', 'held'), word('-rf', 'held'), word('build/', 'ok')],
    out: OUT,
  },
]
