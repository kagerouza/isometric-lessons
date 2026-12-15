import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/xargs-and-many-files --linux`: bash and GNU
 * xargs on GitHub Actions Ubuntu, a fresh empty folder). Output copied verbatim; identical over three runs. The -P3
 * order depends on the sleeps (0.2 s apart), not on luck. The batch count (26) comes from GNU xargs' default command
 * line size on that machine.
 */
export const code = `touch 'my notes.txt' todo.txt

# One name per line, but xargs splits on spaces.
find . -name '*.txt' | sort | xargs printf '[%s]'
echo
# NUL-separated names are never split.
find . -name '*.txt' -print0 | sort -z |
  xargs -0 printf '[%s]'
echo
# A quote in a name trips it too.
touch "it's.txt"
ls | xargs printf '[%s]'

# One job at a time, in input order.
printf '%s\\n' 6 2 4 |
  xargs -n1 sh -c 'sleep 0.$1; echo "done $1"' _
# -P3: three at once; the first to finish prints.
printf '%s\\n' 6 2 4 |
  xargs -n1 -P3 sh -c 'sleep 0.$1; echo "done $1"' _

# Too many arguments for one command.
/bin/echo $(seq 500000) > /dev/null
seq 500000 | xargs /bin/echo | wc -l`

/**
 * A plate in the scene. focus: in focus this step · held: input at rest · ok: arrived whole, done · cost: split,
 * refused, too long · idle: never ran. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The input: file names or numbers on stdin. */
  left: Plate[]
  /** What xargs (or the kernel) does with it. */
  mid: Plate[]
  /** What the command receives or prints. */
  right: Plate[]
  labels?: [string, string, string]
}

const OUT = [
  '[./my][notes.txt][./todo.txt]',
  '[./my notes.txt][./todo.txt]',
  'xargs: unmatched single quote; by default quotes are special to xargs unless you use the -0 option',
  'done 6',
  'done 2',
  'done 4',
  'done 2',
  'done 4',
  'done 6',
  'script.sh: line 22: /bin/echo: Argument list too long',
  '26',
]
const upTo = (n: number) => OUT.slice(0, n)

const pl = (side: string, id: string, label: string, state: Plate['state'], alert = false): Plate => ({
  id: `${side}-${id}`,
  label,
  state,
  alert,
})
const files = [pl('l', 'f1', './my notes.txt', 'held'), pl('l', 'f2', './todo.txt', 'held')]
const nums = [pl('l', 'n6', '6', 'held'), pl('l', 'n2', '2', 'held'), pl('l', 'n4', '4', 'held')]
const L = (m: string, r: string): [string, string, string] => ['stdin', m, r]

export const steps: Step[] = [
  {
    title: 'Two files, one with a space',
    caption:
      'Two names in the folder. find will print them one per line, and xargs turns lines on stdin into arguments for a command. The question is where it cuts.',
    line: 1,
    left: files,
    mid: [],
    right: [],
    labels: L('xargs', 'printf gets'),
    out: [],
  },
  {
    title: 'xargs splits on spaces',
    caption:
      'By default xargs splits its input on any whitespace, not just newlines. "./my notes.txt" arrives as two arguments, so a command would look for ./my and notes.txt.',
    line: 4,
    left: files,
    mid: [pl('m', 'rule', 'split on blanks', 'cost')],
    right: [pl('r', 'a', './my', 'cost', true), pl('r', 'b', 'notes.txt', 'cost'), pl('r', 'c', './todo.txt', 'ok')],
    labels: L('xargs', 'printf gets'),
    out: upTo(1),
  },
  {
    title: '-print0 and -0',
    caption:
      'find -print0 ends each name with a NUL byte, the one character a file name can’t contain, and xargs -0 splits only there. Each name arrives whole.',
    line: 8,
    left: files,
    mid: [pl('m', 'rule', 'split on NUL', 'ok')],
    right: [pl('r', 'd', './my notes.txt', 'ok'), pl('r', 'c', './todo.txt', 'ok')],
    labels: L('xargs -0', 'printf gets'),
    out: upTo(2),
  },
  {
    title: 'A quote stops it cold',
    caption:
      'Without -0, xargs also treats quotes as quoting. A name with an apostrophe opens a quote that never closes, so xargs refuses the whole input and runs nothing.',
    line: 12,
    left: [pl('l', 'q', "it's.txt", 'focus'), ...files],
    mid: [pl('m', 'rule', "unmatched '", 'cost', true)],
    right: [pl('r', 'none', 'nothing ran', 'idle')],
    labels: L('xargs', 'printf gets'),
    out: upTo(3),
  },
  {
    title: 'One job at a time',
    caption:
      '-n1 runs the command once per argument. Without -P, xargs waits for each run before starting the next, so the output follows the input: 6, 2, 4.',
    line: 16,
    left: nums,
    mid: [pl('m', 'rule', '-n1: one by one', 'held')],
    right: [pl('r', 'd6', 'done 6', 'ok'), pl('r', 'd2', 'done 2', 'ok'), pl('r', 'd4', 'done 4', 'ok')],
    labels: L('xargs -n1', 'output'),
    out: upTo(6),
  },
  {
    title: '-P runs jobs in parallel',
    caption:
      '-P3 starts up to three at once. Each prints when it finishes, so the shortest sleep prints first. Faster, but output order is finishing order, not input order.',
    line: 19,
    left: nums,
    mid: [pl('m', 'rule', '-P3: 3 at once', 'focus')],
    right: [pl('r', 'd2', 'done 2', 'ok'), pl('r', 'd4', 'done 4', 'ok'), pl('r', 'd6', 'done 6', 'ok')],
    labels: L('xargs -P3', 'output'),
    out: upTo(9),
  },
  {
    title: 'Argument list too long',
    caption:
      'Half a million numbers as arguments to one program is more than the kernel accepts for a single exec (ARG_MAX, about 2 MB here). The program never starts.',
    line: 22,
    left: [pl('l', 'seq', '500000 numbers', 'held')],
    mid: [pl('m', 'rule', 'exec: too long', 'cost', true)],
    right: [pl('r', 'none', 'never started', 'idle')],
    labels: L('kernel', '/bin/echo'),
    out: upTo(10),
  },
  {
    title: 'xargs splits it into batches',
    caption:
      'Piped through xargs, the same numbers are cut into command lines that fit. echo runs 26 times here, each with a share of the list. That’s the other job of xargs.',
    line: 23,
    left: [pl('l', 'seq', '500000 numbers', 'held')],
    mid: [pl('m', 'rule', 'fit in batches', 'ok')],
    right: [pl('r', 'runs', '26 runs', 'ok')],
    labels: L('xargs', '/bin/echo'),
    out: OUT,
  },
]
