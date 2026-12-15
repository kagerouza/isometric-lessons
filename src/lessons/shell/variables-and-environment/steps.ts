import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/variables-and-environment --linux`: bash on
 * GitHub Actions Ubuntu, a fresh empty folder named w). Output copied verbatim; identical over three runs.
 * TOKEN's value is a made-up placeholder.
 */
export const code = `# A plain variable stays in this shell.
NAME=ana
bash -c 'echo "child sees NAME=[$NAME]"'

# export puts it in the environment.
export NAME
bash -c 'echo "child sees NAME=[$NAME]"'

# Set it for one command only.
MODE=dev bash -c 'echo "child sees MODE=[$MODE]"'
echo "after: MODE=[$MODE]"

# The child gets a copy.
bash -c 'NAME=ben; echo "child set NAME=$NAME"'
echo "parent still has NAME=$NAME"

# A script can't change your shell.
mkdir app
echo 'cd app; export TOKEN=t0k3n' > setup.sh
bash setup.sh
echo "dir: $(basename "$PWD") TOKEN=[$TOKEN]"

# source runs it in this shell instead.
source ./setup.sh
echo "dir: $(basename "$PWD") TOKEN=[$TOKEN]"`

/**
 * A plate in the scene. focus: the line or value in focus · held: a variable or setting at rest · ok: arrived as meant ·
 * cost: missing, lost or changed only in a copy · idle: unset, gone. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The parent shell: the line in focus and its variables. */
  left: Plate[]
  /** The environment: exported variables handed to a child. */
  mid: Plate[]
  /** What the child process sees. */
  right: Plate[]
}

const at = (s: string) => code.split('\n').findIndex((l) => l.includes(s)) + 1

const OUT = [
  'child sees NAME=[]',
  'child sees NAME=[ana]',
  'child sees MODE=[dev]',
  'after: MODE=[]',
  'child set NAME=ben',
  'parent still has NAME=ana',
  'dir: w TOKEN=[]',
  'dir: app TOKEN=[t0k3n]',
]
const upTo = (n: number) => OUT.slice(0, n)

const P = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const cmd = (label: string) => P('l-cmd', label, 'focus')
const name = P('l-name', 'NAME=ana', 'held')

export const steps: Step[] = [
  {
    title: 'A variable in this shell',
    caption:
      'NAME=ana makes a shell variable. It lives inside this one bash process, in its own memory. Nothing else on the machine can see it yet.',
    line: at('NAME=ana'),
    left: [cmd('NAME=ana')],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'The child sees nothing',
    caption:
      'bash -c starts a new process. A child starts with a copy of the parent’s environment, and a plain variable isn’t in it. The child prints an empty NAME.',
    line: at("bash -c 'echo \"child sees NAME"),
    left: [cmd('bash -c …'), name],
    mid: [P('m-empty', 'NAME not here', 'idle')],
    right: [P('r-name', 'NAME=[]', 'cost', true)],
    out: upTo(1),
  },
  {
    title: 'export hands it down',
    caption:
      'export marks NAME for the environment. Every child started from now on gets NAME=ana in its copy, so the same command now prints ana.',
    line: at('export NAME'),
    left: [cmd('export NAME'), name],
    mid: [P('m-name', 'NAME=ana', 'ok')],
    right: [P('r-name', 'NAME=[ana]', 'ok')],
    out: upTo(2),
  },
  {
    title: 'A variable for one command',
    caption:
      'MODE=dev before a command puts MODE in that one child’s environment. The child sees dev. Your shell never gets a MODE variable at all.',
    line: at('MODE=dev bash'),
    left: [cmd('MODE=dev bash …'), name],
    mid: [P('m-name', 'NAME=ana', 'held'), P('m-mode', 'MODE=dev', 'ok')],
    right: [P('r-mode', 'MODE=[dev]', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Gone afterwards',
    caption: 'Back in the parent, MODE is empty. That’s handy for one-off settings like LANG=C sort or NODE_ENV=test node app.js.',
    line: at('echo "after'),
    left: [cmd('echo $MODE'), name, P('l-mode', 'MODE unset', 'idle')],
    mid: [P('m-name', 'NAME=ana', 'held')],
    right: [],
    out: upTo(4),
  },
  {
    title: 'The child changes its copy',
    caption:
      'The child sets NAME=ben and prints it. That changes the child’s own copy, in the child’s memory. There is no way for it to reach back into its parent.',
    line: at("NAME=ben"),
    left: [cmd('bash -c …'), name],
    mid: [P('m-name', 'NAME=ana', 'held')],
    right: [P('r-name', 'NAME=ben', 'cost')],
    out: upTo(5),
  },
  {
    title: 'The parent keeps its value',
    caption:
      'When the child exits, its copy goes with it. The parent still has ana. Environment flows one way: down, at the moment the child starts.',
    line: at('parent still'),
    left: [cmd('echo $NAME'), P('l-name', 'NAME=ana', 'ok')],
    mid: [P('m-name', 'NAME=ana', 'held')],
    right: [P('r-gone', 'child exited', 'idle')],
    out: upTo(6),
  },
  {
    title: 'Running a script starts a child',
    caption:
      'bash setup.sh runs the script in a new process. Inside it, cd app and export TOKEN both work, but only for that child.',
    line: at('bash setup.sh'),
    left: [cmd('bash setup.sh'), P('l-dir', 'dir: w', 'held')],
    mid: [P('m-name', 'NAME=ana', 'held')],
    right: [P('r-cd', 'cd app', 'held'), P('r-token', 'TOKEN=t0k3n', 'held')],
    out: upTo(6),
  },
  {
    title: 'Nothing comes back',
    caption:
      'The script ended and took its folder and its TOKEN with it. Your shell is still in w with no TOKEN. This is why a setup script that only exports seems to do nothing.',
    line: at('echo "dir:'),
    left: [cmd('echo $TOKEN'), P('l-dir', 'dir: w', 'held'), P('l-token', 'TOKEN=[]', 'cost', true)],
    mid: [P('m-name', 'NAME=ana', 'held')],
    right: [P('r-gone', 'child exited', 'idle')],
    out: upTo(7),
  },
  {
    title: 'source runs it here',
    caption:
      'source (or .) reads the file into the current shell, with no child. Its cd and export now change this shell: you are in app and TOKEN is set. That is how .env and activate scripts work.',
    line: at('source ./setup.sh'),
    left: [cmd('source setup.sh'), P('l-dir', 'dir: app', 'ok'), P('l-token', 'TOKEN=t0k3n', 'ok')],
    mid: [P('m-name', 'NAME=ana', 'held'), P('m-token', 'TOKEN=t0k3n', 'ok')],
    right: [],
    out: OUT,
  },
]
