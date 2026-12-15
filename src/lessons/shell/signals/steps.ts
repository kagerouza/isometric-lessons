import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/signals --linux`: bash on GitHub Actions
 * Ubuntu, a fresh empty folder). Output copied verbatim; identical over three runs. Git Bash on Windows differs here.
 * `{ wait $pid; } 2>/dev/null` hides bash's "Terminated" / "Killed" job notices, which print the pid.
 */
export const code = `# work: holds a lock file until it is stopped.
work() {
  trap 'echo "TERM: removing lock"; rm -f lock
        exit 143' TERM
  touch lock
  while :; do sleep 0.1; done
}
gone() { [ -e lock ] && echo "lock left behind" ||
  echo "lock removed"; }

# 1. No trap: TERM just ends it.
( touch lock; while :; do sleep 0.1; done ) &
pid=$!; sleep 0.3
kill $pid
{ wait $pid; } 2>/dev/null
echo "exit $?"; gone; rm -f lock

# 2. A trap catches TERM and cleans up.
work & pid=$!; sleep 0.3
kill $pid
wait $pid
echo "exit $?"; gone

# 3. kill -9 can't be caught.
work & pid=$!; sleep 0.3
kill -9 $pid
{ wait $pid; } 2>/dev/null
echo "exit $?"; gone

# The exit code is 128 + the signal number.
echo "TERM=$(kill -l TERM) KILL=$(kill -l KILL)"`

/**
 * A plate in the scene. focus: in focus this step · held: running or at rest · ok: handled, cleaned up · cost: killed,
 * left behind · idle: never ran. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The script sending the signal. */
  left: Plate[]
  /** The signal the kernel delivers. */
  mid: Plate[]
  /** The worker process: its trap, its lock file, how it ended. */
  right: Plate[]
  labels?: [string, string, string]
}

const OUT = [
  'exit 143',
  'lock left behind',
  'TERM: removing lock',
  'exit 143',
  'lock removed',
  'exit 137',
  'lock left behind',
  'TERM=15 KILL=9',
]
const upTo = (n: number) => OUT.slice(0, n)

const send = (label: string): Plate => ({ id: 'l-cmd', label, state: 'focus' })
const sig = (label: string, state: Plate['state']): Plate => ({ id: `m-${label}`, label, state })
const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id: `r-${id}`, label, state, alert })
const running = (n: string) => p('proc', `${n}: running`, 'held')
const lock = (state: Plate['state'] = 'held', alert = false) => p('lock', 'lock', state, alert)
const R = (s: string): [string, string, string] => ['script', 'signal', s]

export const steps: Step[] = [
  {
    title: 'A worker holding a lock',
    caption:
      'The first worker runs in the background with &. It creates a lock file and loops. Anything that stops it should also remove the lock, or the next run will think it is still busy.',
    line: 12,
    left: [send('( … ) &')],
    mid: [],
    right: [running('worker'), p('trap', 'no trap', 'idle'), lock()],
    labels: R('worker'),
    out: [],
  },
  {
    title: 'kill sends SIGTERM',
    caption:
      'kill with no option sends SIGTERM, signal 15: a polite request to stop. The kernel delivers it; what happens next depends on what the process set up.',
    line: 14,
    left: [send('kill $pid')],
    mid: [sig('SIGTERM (15)', 'focus')],
    right: [running('worker'), p('trap', 'no trap', 'idle'), lock()],
    labels: R('worker'),
    out: [],
  },
  {
    title: 'No trap: the default action',
    caption:
      'This worker never asked to hear about TERM, so the default action runs: the process ends on the spot. Exit 143 is 128 + 15. Nothing removed the lock.',
    line: 16,
    left: [send('wait $pid')],
    mid: [sig('SIGTERM (15)', 'held')],
    right: [p('proc', 'exit 143', 'cost'), p('trap', 'no trap', 'idle'), lock('cost', true)],
    labels: R('worker: gone'),
    out: upTo(2),
  },
  {
    title: 'A worker with a trap',
    caption:
      'work sets trap … TERM: a handler bash runs when TERM arrives. Inside it, the worker removes its lock and exits with 143 itself, so callers still see "killed by TERM".',
    line: 19,
    left: [send('work &')],
    mid: [],
    right: [running('work'), p('trap', 'trap … TERM', 'ok'), lock()],
    labels: R('work'),
    out: upTo(2),
  },
  {
    title: 'TERM runs the handler',
    caption:
      'Same kill, same signal. This time bash finishes the current sleep 0.1, then runs the trap: it prints its message and deletes the lock.',
    line: 20,
    left: [send('kill $pid')],
    mid: [sig('SIGTERM (15)', 'focus')],
    right: [running('work'), p('trap', 'trap runs', 'focus'), lock('ok')],
    labels: R('work'),
    out: upTo(3),
  },
  {
    title: 'Cleaned up, same exit code',
    caption:
      'The worker exits 143 and the lock is gone. That is graceful shutdown: the signal is a request, and the process decides how to finish.',
    line: 22,
    left: [send('wait $pid')],
    mid: [sig('SIGTERM (15)', 'held')],
    right: [p('proc', 'exit 143', 'ok'), p('trap', 'trap ran', 'ok')],
    labels: R('work: gone'),
    out: upTo(5),
  },
  {
    title: 'kill -9 sends SIGKILL',
    caption:
      'kill -9 sends SIGKILL. A process can’t trap it, ignore it or delay it: the kernel removes the process without running any of its code.',
    line: 26,
    left: [send('kill -9 $pid')],
    mid: [sig('SIGKILL (9)', 'cost')],
    right: [running('work'), p('trap', 'trap … TERM', 'idle'), lock()],
    labels: R('work'),
    out: upTo(5),
  },
  {
    title: 'No cleanup, exit 137',
    caption:
      'The trap never ran, so the lock is left behind. Exit 137 is 128 + 9. Use kill -9 only after TERM had its chance, and expect to clean up after it.',
    line: 28,
    left: [send('wait $pid')],
    mid: [sig('SIGKILL (9)', 'held')],
    right: [p('proc', 'exit 137', 'cost'), p('trap', 'never ran', 'idle'), lock('cost', true)],
    labels: R('work: gone'),
    out: upTo(7),
  },
  {
    title: '128 + the signal number',
    caption:
      'kill -l turns names into numbers. When a process dies from a signal, the shell reports 128 + its number: 130 for Ctrl+C (INT, 2), 143 for TERM, 137 for KILL.',
    line: 31,
    left: [send('kill -l')],
    mid: [sig('TERM = 15', 'held'), sig('KILL = 9', 'held')],
    right: [p('t', '128+15 = 143', 'ok'), p('k', '128+9 = 137', 'cost')],
    labels: R('exit codes'),
    out: OUT,
  },
]
