import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/exit-codes --linux`: bash on GitHub Actions
 * Ubuntu, a fresh empty folder). Output copied verbatim; identical over three runs. `(exit 1)` is the checker reporting
 * how the whole script ended.
 */
export const code = `true;  echo "true: $?"
false; echo "false: $?"
ls nope 2>/dev/null; echo "ls nope: $?"
nosuch 2>/dev/null; echo "not found: $?"

# && runs on success, || on failure.
false && echo "never printed"
false || echo "false failed, so this ran"

# $? is replaced by every command.
false
echo "checking..."
echo "status: $?"

# A pipe reports its last command.
false | true; echo "pipe: $?"
set -o pipefail
false | true; echo "pipefail: $?"
set +o pipefail

# set -e doesn't stop inside conditions.
set -e
check() { false; echo "check kept going"; }
check || echo "check failed"
if false; then :; fi
echo "still running"
false
echo "never printed"`

/**
 * A plate in the scene. focus: the command in focus · held: a status at rest · ok: success, or a branch that ran as
 * meant · cost: a failure lost or ignored · idle: skipped. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The command that just ran. */
  left: Plate[]
  /** Its exit status. */
  mid: Plate[]
  /** What &&, ||, if or set -e do with it. */
  right: Plate[]
}

const at = (s: string) => code.split('\n').findIndex((l) => l.includes(s)) + 1

const OUT = [
  'true: 0',
  'false: 1',
  'ls nope: 2',
  'not found: 127',
  'false failed, so this ran',
  'checking...',
  'status: 0',
  'pipe: 0',
  'pipefail: 1',
  'check kept going',
  'still running',
  '(exit 1)',
]
const upTo = (n: number) => OUT.slice(0, n)

const P = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const cmd = (label: string) => P('l-cmd', label, 'focus')
const st = (code: number | string, state: Plate['state'], alert = false) => P('m-st', `$? = ${code}`, state, alert)

export const steps: Step[] = [
  {
    title: 'Every command returns a number',
    caption:
      'When a command ends it hands back an exit status from 0 to 255, and bash keeps it in $?. 0 means success. Anything else means failure: true returns 0, false returns 1.',
    line: at('false; echo'),
    left: [cmd('true · false')],
    mid: [P('m-t', 'true → 0', 'ok'), P('m-f', 'false → 1', 'cost')],
    right: [],
    out: upTo(2),
  },
  {
    title: 'The number says what went wrong',
    caption:
      'Programs pick their own codes: ls uses 2 for “no such file”. bash uses 127 for a command it couldn’t find and 126 for one it found but couldn’t run.',
    line: at('nosuch'),
    left: [cmd('ls nope · nosuch')],
    mid: [P('m-ls', 'ls → 2', 'cost'), P('m-nf', 'nosuch → 127', 'cost')],
    right: [P('r-127', '127: not found', 'held')],
    out: upTo(4),
  },
  {
    title: '&& and || branch on it',
    caption:
      'a && b runs b only if a returned 0. a || b runs b only if a failed. false && … skips the echo; false || … runs it. They are an if statement in one line.',
    line: at('false ||'),
    left: [cmd('false && / ||')],
    mid: [st(1, 'cost')],
    right: [P('r-and', '&& skipped', 'idle'), P('r-or', '|| ran', 'ok')],
    out: upTo(5),
  },
  {
    title: '$? only remembers the last one',
    caption:
      'false failed, but echo "checking..." ran next and succeeded, so $? is 0 by the time it’s read. Save it at once if you need it: false; rc=$?.',
    line: at('echo "status'),
    left: [cmd('false; echo …'), P('l-f', 'false → 1', 'cost')],
    mid: [st(0, 'cost', true)],
    right: [P('r-lost', 'failure lost', 'cost')],
    out: upTo(7),
  },
  {
    title: 'A pipe reports its last command',
    caption:
      'The status of a | b is b’s. false failed, true succeeded, and the pipe returns 0. This is how cmd | tee log hides a failing cmd.',
    line: at('false | true; echo "pipe'),
    left: [cmd('false | true'), P('l-p1', 'false → 1', 'cost'), P('l-p2', 'true → 0', 'ok')],
    mid: [st(0, 'cost', true)],
    right: [P('r-lost', 'failure lost', 'cost')],
    out: upTo(8),
  },
  {
    title: 'pipefail keeps the failure',
    caption:
      'With set -o pipefail, a pipe returns the last non-zero status of any of its commands. Now the same pipe returns 1. Turn it on in every script.',
    line: at('pipefail: $?'),
    left: [cmd('pipefail on'), P('l-p1', 'false → 1', 'cost'), P('l-p2', 'true → 0', 'ok')],
    mid: [st(1, 'ok')],
    right: [P('r-kept', 'failure kept', 'ok')],
    out: upTo(9),
  },
  {
    title: 'set -e is switched off in conditions',
    caption:
      'set -e exits on a failing command, except inside a condition: before || or &&, after if or while. check is called before ||, so the false inside it is ignored and check carries on.',
    line: at('check ||'),
    left: [cmd('check || …'), P('l-f', 'false inside', 'cost')],
    mid: [P('m-e', 'set -e: off', 'cost', true)],
    right: [P('r-go', 'kept going', 'cost')],
    out: upTo(10),
  },
  {
    title: 'if and while too',
    caption:
      'if false is a condition as well, so set -e doesn’t fire. That is by design: the script is clearly checking the result. It is also why set -e can’t replace real checks.',
    line: at('if false'),
    left: [cmd('if false'), P('l-f', 'false → 1', 'held')],
    mid: [P('m-e', 'set -e: off', 'held')],
    right: [P('r-go', 'still running', 'ok')],
    out: upTo(11),
  },
  {
    title: 'A bare failure stops the script',
    caption:
      'A failing command on its own line is not in any condition, so set -e ends the script there with its status, 1. The last echo never runs.',
    line: code.split('\n').length - 1,
    left: [cmd('false')],
    mid: [st(1, 'cost')],
    right: [P('r-stop', 'script exits 1', 'ok'), P('r-skip', 'echo skipped', 'idle')],
    out: OUT,
  },
]
