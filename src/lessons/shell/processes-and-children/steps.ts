import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/processes-and-children --linux`: bash on
 * GitHub Actions Ubuntu, a fresh empty folder). Output copied verbatim; identical over three runs. Process ids change on
 * every run, so the sample compares them instead of printing them. The job sleeps 0.1 s so it clearly finishes after the
 * parent's next line.
 */
export const code = `me=$BASHPID

# ( ) runs in a child process.
( [ "$BASHPID" != "$me" ] && echo "new process: yes"
  [ "$$" = "$me" ] && echo "\\$\\$: parent's id" )

# The child can't change the parent's variables.
n=1; ( n=2 ); echo "n=$n"

# Each part of a pipeline is its own process,
# all running at the same time.
yes | head -n 3
echo "statuses: \${PIPESTATUS[*]}"

# & starts a job and doesn't wait for it.
( sleep 0.1; echo "job done" ) &
echo "started the job, still going"
wait
echo "after wait"

# wait hands back the job's exit code.
( exit 7 ) &
wait $!
echo "wait got $?"`

/**
 * A plate in the scene. focus: the process or line in focus · held: a process or value at rest · ok: done, as meant ·
 * cost: killed, or a change lost with its process · idle: exited, gone. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The parent shell. */
  left: Plate[]
  /** The child processes it started. */
  mid: Plate[]
  /** What reaches the terminal. */
  right: Plate[]
}

const at = (s: string) => code.split('\n').findIndex((l) => l.includes(s)) + 1

const OUT = [
  'new process: yes',
  "$$: parent's id",
  'n=1',
  'y',
  'y',
  'y',
  'statuses: 141 0',
  'started the job, still going',
  'job done',
  'after wait',
  'wait got 7',
]
const upTo = (n: number) => OUT.slice(0, n)

const P = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const parent = (label: string) => P('l-sh', label, 'focus')

export const steps: Step[] = [
  {
    title: 'Your shell is a process',
    caption:
      'The script runs in one bash process. $BASHPID is its process id. The sample saves it in me so it can compare ids instead of printing numbers that change every run.',
    line: at('me=$BASHPID'),
    left: [parent('bash: me')],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: '( ) starts a child',
    caption:
      'Parentheses run their commands in a subshell: bash forks a copy of itself. Inside, $BASHPID is a new id. $$ still says the parent’s id, because $$ is fixed when the script starts.',
    line: at('( [ "$BASHPID"'),
    left: [parent('bash: me'), P('l-pid', '$$ = me', 'held')],
    mid: [P('m-sub', 'subshell: new', 'focus')],
    right: [P('r-1', 'new process', 'ok'), P('r-2', '$$ = parent', 'held')],
    out: upTo(2),
  },
  {
    title: 'The copy dies with the child',
    caption:
      'n=2 runs in the subshell and changes its copy. When the subshell exits, that copy is gone. The parent still has n=1.',
    line: at('n=1;'),
    left: [parent('bash: n=1')],
    mid: [P('m-sub', 'subshell: n=2', 'cost')],
    right: [P('r-n', 'n=1', 'ok')],
    out: upTo(3),
  },
  {
    title: 'A pipeline is several processes',
    caption:
      'yes | head starts both at once, joined by a pipe. yes would print y forever. head reads three lines, prints them and exits, and the pipeline ends anyway.',
    line: at('yes | head'),
    left: [parent('bash: waits')],
    mid: [P('m-yes', 'yes: running', 'focus'), P('m-head', 'head: running', 'focus')],
    right: [P('r-y', 'y y y', 'ok')],
    out: upTo(6),
  },
  {
    title: 'The writer was killed',
    caption:
      'When head exited, the pipe had no reader. yes’s next write got the SIGPIPE signal, which killed it: status 141 is 128 + 13, signal 13. head exited normally with 0.',
    line: at('PIPESTATUS'),
    left: [parent('bash: PIPESTATUS')],
    mid: [P('m-yes', 'yes: 141', 'cost', true), P('m-head', 'head: 0', 'ok')],
    right: [P('r-s', '141 0', 'held')],
    out: upTo(7),
  },
  {
    title: '& doesn’t wait',
    caption:
      'A trailing & starts the subshell as a background job and moves on at once. The parent prints its line while the job is still sleeping.',
    line: at('started the job'),
    left: [parent('bash: going on')],
    mid: [P('m-job', 'job: sleeping', 'held')],
    right: [P('r-1', 'still going', 'ok')],
    out: upTo(8),
  },
  {
    title: 'wait blocks until jobs end',
    caption:
      'wait with no arguments blocks until every background job has finished. The job prints job done, then the parent continues. A script that skips wait can exit before its jobs finish.',
    line: at('after wait'),
    left: [parent('bash: wait')],
    mid: [P('m-job', 'job: exited', 'idle')],
    right: [P('r-1', 'job done', 'ok'), P('r-2', 'after wait', 'ok')],
    out: upTo(10),
  },
  {
    title: 'wait $! returns the job’s status',
    caption:
      '$! is the id of the last background job. wait $! waits for that one job and returns its exit status, here 7. Plain wait with no ids returns 0, whatever the jobs did.',
    line: at('wait got'),
    left: [parent('bash: wait $!')],
    mid: [P('m-job2', 'job: exit 7', 'cost')],
    right: [P('r-1', 'wait got 7', 'ok')],
    out: OUT,
  },
]
