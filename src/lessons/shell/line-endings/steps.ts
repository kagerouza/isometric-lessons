import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/line-endings --linux`: bash on GitHub
 * Actions Ubuntu, a fresh empty folder). Output copied verbatim; identical over three runs. Git Bash can't show this
 * lesson: it reads \r\n scripts without complaint. The bom.sh error line starts with the invisible BOM (U+FEFF), as
 * bash printed it.
 */
export const code = `# A script saved on Windows: \\r\\n line ends.
printf '#!/bin/bash\\r\\nname=web\\r\\n' > win.sh
printf 'echo "\${#name}"\\r\\nls\\r\\n' >> win.sh
file win.sh
bash win.sh
chmod +x win.sh
./win.sh

# cat -A shows the hidden \\r as ^M.
head -2 win.sh | cat -A

# Strip every \\r and it works.
tr -d '\\r' < win.sh > unix.sh
bash unix.sh

# A BOM: three bytes before #!.
printf '\\xef\\xbb\\xbf#!/bin/bash\\necho hi\\n' > bom.sh
chmod +x bom.sh
./bom.sh
head -c 3 bom.sh | od -An -tx1
file bom.sh`

/**
 * A plate in the scene. focus: the line or byte in focus · held: bytes or text at rest · ok: read as meant, the fix ·
 * cost: a hidden \r or BOM, a wrong name, an error · idle: not used. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The script's lines as bytes. */
  bytes: Plate[]
  /** What bash or the kernel makes of them. */
  reads: Plate[]
  /** What printed. */
  output: Plate[]
}

const OUT = [
  'win.sh: Bourne-Again shell script, ASCII text executable, with CRLF line terminators',
  '4',
  "win.sh: line 4: $'ls\\r': command not found",
  'script.sh: ./win.sh: /bin/bash^M: bad interpreter: No such file or directory',
  '#!/bin/bash^M$',
  'name=web^M$',
  '3',
  'unix.sh',
  'win.sh',
  './bom.sh: line 1: \uFEFF#!/bin/bash: No such file or directory',
  'hi',
  ' ef bb bf',
  'bom.sh: Bourne-Again shell script, Unicode text, UTF-8 (with BOM) text executable',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const win = (focus?: string): Plate[] =>
  [
    ['b-1', '#!/bin/bash\\r'],
    ['b-2', 'name=web\\r'],
    ['b-3', 'echo …\\r'],
    ['b-4', 'ls\\r'],
  ].map(([id, label]) => p(id, label, id === focus ? 'focus' : 'cost'))
const unix: Plate[] = [p('b-1', '#!/bin/bash', 'ok'), p('b-2', 'name=web', 'ok'), p('b-3', 'echo …', 'ok'), p('b-4', 'ls', 'ok')]
const bom = (s: Plate['state']): Plate[] => [p('b-bom', 'EF BB BF', s, s === 'focus'), p('b-1', '#!/bin/bash', 'held'), p('b-3', 'echo hi', 'held')]

export const steps: Step[] = [
  {
    title: 'Every line ends in \\r\\n',
    caption:
      'Windows ends lines with two bytes, \\r\\n. Linux ends them with \\n alone. Saved on Windows, this script carries an extra \\r at the end of every line. file spots it.',
    line: 4,
    bytes: win(),
    reads: [],
    output: [p('o-file', 'CRLF line ends', 'held')],
    out: upTo(1),
  },
  {
    title: 'The \\r becomes part of the value',
    caption:
      'bash splits lines on \\n only, so the \\r stays at the end of each line. name gets four characters, web plus \\r. Comparisons with "web" now quietly fail.',
    line: 5,
    bytes: win('b-2'),
    reads: [p('r-name', 'name = web\\r', 'cost')],
    output: [p('o-len', '${#name} = 4', 'cost')],
    out: upTo(2),
  },
  {
    title: 'A command named ls\\r',
    caption:
      'On the last line the \\r is glued to the command name. bash looks for a program called ls\\r and finds none. It shows the name as $\'ls\\r\' so you can see the hidden byte.',
    line: 5,
    bytes: win('b-4'),
    reads: [p('r-cmd', "command $'ls\\r'", 'cost')],
    output: [p('o-err', 'not found', 'cost', true)],
    out: upTo(3),
  },
  {
    title: 'bad interpreter',
    caption:
      'Run directly, the kernel reads the #! line to find the interpreter: /bin/bash\\r. No such program exists. The error prints the \\r as ^M, which is easy to read past.',
    line: 7,
    bytes: win('b-1'),
    reads: [p('r-int', '/bin/bash\\r', 'cost')],
    output: [p('o-err', 'bad interpreter', 'cost', true)],
    out: upTo(4),
  },
  {
    title: 'Make the byte visible',
    caption: 'cat -A prints every invisible character: ^M for \\r and $ for the end of the line. When a script fails in odd ways, look at its bytes first.',
    line: 10,
    bytes: win('b-1'),
    reads: [p('r-show', '\\r shown as ^M', 'held')],
    output: [p('o-1', '#!/bin/bash^M$', 'held'), p('o-2', 'name=web^M$', 'held')],
    out: upTo(6),
  },
  {
    title: 'Strip \\r and it works',
    caption:
      'tr -d \'\\r\' deletes every carriage return. Now name is three characters and ls is ls. dos2unix or sed -i \'s/\\r$//\' do the same; dos2unix often isn’t installed.',
    line: 14,
    bytes: unix,
    reads: [p('r-name', 'name = web', 'ok')],
    output: [p('o-len', '3', 'ok'), p('o-ls', 'unix.sh win.sh', 'ok')],
    out: upTo(9),
  },
  {
    title: 'Three bytes before #!',
    caption:
      'Some editors save UTF-8 with a byte order mark, EF BB BF, at the very start. You can’t see it, but now the file starts with those three bytes, not with #!.',
    line: 17,
    bytes: bom('focus'),
    reads: [],
    output: [],
    out: upTo(9),
  },
  {
    title: 'No #!, so bash guesses',
    caption:
      'The kernel doesn’t find #! and refuses to run it. bash falls back to reading it as a shell script, and line 1 is now a command called BOM + #!/bin/bash. systemd or Docker would fail outright.',
    line: 19,
    bytes: bom('cost'),
    reads: [p('r-cmd', 'command BOM#!…', 'cost'), p('r-echo', 'echo hi', 'held')],
    output: [p('o-err', 'not found', 'cost', true), p('o-hi', 'hi', 'held')],
    out: upTo(11),
  },
  {
    title: 'See the BOM',
    caption:
      'od shows the three bytes, and file reports UTF-8 (with BOM). Save scripts as UTF-8 without BOM, with LF line ends, and let .gitattributes enforce it.',
    line: 21,
    bytes: bom('cost'),
    reads: [p('r-od', 'ef bb bf', 'held')],
    output: [p('o-file', 'with BOM', 'held')],
    out: OUT,
  },
]
