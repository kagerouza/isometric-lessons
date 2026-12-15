import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/reviewing-pasted-commands --linux`: bash on
 * GitHub Actions Ubuntu, a fresh empty folder and HOME, /bin/sh is dash). Output copied verbatim; identical over three
 * runs. Nothing is downloaded: install.sh is a local file standing in for what curl would fetch, and every "step" in
 * it only echoes. HOME is a throwaway folder, so ~/.bashrc is too.
 */
export const code = `# install.sh stands in for what curl downloads.
printf '%s\\n' 'echo step 1: copy files' \\
  'echo step 2: clean old version' \\
  'echo step 3: fix permissions' > install.sh
cat install.sh | sh

# The connection drops after 40 bytes.
head -c 40 install.sh | sh

# Wrapped in a function called on the last line.
printf '%s\\n' 'main() {' \\
  '  echo step 1: copy files' \\
  '  echo step 2: clean old version' '}' 'main' \\
  > safe.sh
head -c 40 safe.sh | sh
echo "exit $?"

# eval runs whatever the input says.
name='Ana; echo PWNED'
eval "echo hello $name"
printf 'hello %s\\n' "$name"

# Appending to ~/.bashrc, run twice.
line='export PATH="$HOME/.app/bin:$PATH"'
add() { echo "$line" >> ~/.bashrc; }
add; add
grep -c app/bin ~/.bashrc
# Only add it if it isn't there yet.
add() { grep -qxF "$line" ~/.bashrc ||
  echo "$line" >> ~/.bashrc; }
: > ~/.bashrc
add; add
grep -c app/bin ~/.bashrc`

/**
 * A plate in the scene. focus: in focus this step · held: text at rest · ok: ran as meant, safe · cost: ran when it
 * shouldn't, injected, duplicated · idle: never ran. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** What you pasted or what arrived. */
  left: Plate[]
  /** What the shell makes of it. */
  mid: Plate[]
  /** What actually ran, or what changed. */
  right: Plate[]
  labels?: [string, string, string]
}

const OUT = [
  'step 1: copy files',
  'step 2: clean old version',
  'step 3: fix permissions',
  'step 1: copy files',
  'step 2: cle',
  'sh: 3: Syntax error: end of file unexpected (expecting "}")',
  'exit 2',
  'hello Ana',
  'PWNED',
  'hello Ana; echo PWNED',
  '2',
  '1',
]
const upTo = (n: number) => OUT.slice(0, n)

const pl = (side: string, id: string, label: string, state: Plate['state'], alert = false): Plate => ({
  id: `${side}-${id}`,
  label,
  state,
  alert,
})
const P: [string, string, string] = ['arrived', 'sh reads', 'ran']

export const steps: Step[] = [
  {
    title: 'A script is just text',
    caption:
      'What curl would download is a text file of commands. Saved to disk, you can read it before anything runs: what it deletes, what it asks sudo for, what it adds to your shell setup.',
    line: 2,
    left: [pl('l', 's1', 'step 1', 'held'), pl('l', 's2', 'step 2', 'held'), pl('l', 's3', 'step 3', 'held')],
    mid: [],
    right: [],
    labels: P,
    out: [],
  },
  {
    title: 'curl | sh, without the network',
    caption:
      'curl … | sh runs a script straight from the network, line by line as it arrives. Here install.sh stands in for the download. All three steps arrive, all three run.',
    line: 5,
    left: [pl('l', 's1', 'step 1', 'held'), pl('l', 's2', 'step 2', 'held'), pl('l', 's3', 'step 3', 'held')],
    mid: [pl('m', 'rule', 'line by line', 'held')],
    right: [pl('r', 's1', 'step 1', 'ok'), pl('r', 's2', 'step 2', 'ok'), pl('r', 's3', 'step 3', 'ok')],
    labels: P,
    out: upTo(3),
  },
  {
    title: 'A download cut short',
    caption:
      'The connection drops after 40 bytes. sh doesn’t know the rest is missing: it runs step 1 and then a cut-off step 2. Had that line been rm -rf /tmp/app_old, it could have stopped at rm -rf /.',
    line: 8,
    left: [pl('l', 's1', 'step 1', 'held'), pl('l', 's2', 'step 2: cle', 'cost')],
    mid: [pl('m', 'rule', 'runs what came', 'cost')],
    right: [pl('r', 's1', 'step 1', 'ok'), pl('r', 's2', 'step 2: cle', 'cost', true)],
    labels: P,
    out: upTo(5),
  },
  {
    title: 'main on the last line',
    caption:
      'Careful installers put everything in a function and call it on the very last line. A cut-off download is now an unfinished function: sh can’t parse it and runs nothing.',
    line: 15,
    left: [pl('l', 'main', 'main() { …', 'cost')],
    mid: [pl('m', 'rule', 'syntax error', 'ok')],
    right: [pl('r', 'none', 'nothing ran', 'idle')],
    labels: P,
    out: upTo(7),
  },
  {
    title: 'eval: data becomes code',
    caption:
      'eval joins its arguments into a string and runs it as a command. The name contains ; echo PWNED, so after the greeting a second command runs. Any input that reaches eval can run anything.',
    line: 20,
    left: [pl('l', 'name', 'Ana; echo PWNED', 'focus')],
    mid: [pl('m', 'c1', 'echo hello Ana', 'held'), pl('m', 'c2', 'echo PWNED', 'cost')],
    right: [pl('r', 'r1', 'hello Ana', 'ok'), pl('r', 'r2', 'PWNED', 'cost', true)],
    labels: ['input', 'eval runs', 'ran'],
    out: upTo(9),
  },
  {
    title: 'Pass it as data instead',
    caption:
      'printf with "$name" as an argument prints the text, semicolon and all. Nothing is parsed twice. There is almost always a way to do it without eval.',
    line: 21,
    left: [pl('l', 'name', 'Ana; echo PWNED', 'focus')],
    mid: [pl('m', 'c1', 'one argument', 'ok')],
    right: [pl('r', 'r1', 'hello Ana; ech…', 'ok')],
    labels: ['input', 'printf gets', 'ran'],
    out: upTo(10),
  },
  {
    title: 'Appending on every run',
    caption:
      'Install scripts often add a PATH line to ~/.bashrc. Run the installer twice and the line is there twice. Every update adds another, and each one runs in every new terminal.',
    line: 27,
    left: [pl('l', 'add', 'add; add', 'focus')],
    mid: [pl('m', 'l1', 'export PATH=…', 'held'), pl('m', 'l2', 'export PATH=…', 'cost')],
    right: [pl('r', 'n', '2 copies', 'cost', true)],
    labels: ['script', '~/.bashrc', 'count'],
    out: upTo(11),
  },
  {
    title: 'Add it only if missing',
    caption:
      'grep -qxF checks for the exact line first and adds it only when it isn’t there. Running the installer twice now leaves one copy. Scripts you rerun should be safe to rerun.',
    line: 33,
    left: [pl('l', 'add', 'add; add', 'focus')],
    mid: [pl('m', 'l1', 'export PATH=…', 'ok')],
    right: [pl('r', 'n', '1 copy', 'ok')],
    labels: ['script', '~/.bashrc', 'count'],
    out: OUT,
  },
]
