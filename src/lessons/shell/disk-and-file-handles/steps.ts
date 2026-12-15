import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/disk-and-file-handles --linux`: bash on
 * GitHub Actions Ubuntu, a fresh empty folder). Output copied verbatim; identical over three runs. df and du totals
 * change with everything else on the machine, so the sample prints the file's own size through /proc instead. On Windows a
 * file that is open usually can’t be deleted at all, so this only happens on Linux and macOS.
 */
export const code = `# A process opens app.log and keeps it open.
sleep 30 3>>app.log &
pid=$!
until [ -e /proc/$pid/fd/3 ]; do sleep 0.05; done
head -c 1000000 /dev/zero >> app.log
stat -c '%s bytes %n' app.log

# Delete it: the name goes, the data stays.
rm app.log
ls -A | wc -l
readlink /proc/$pid/fd/3
stat -L -c '%s bytes still held' /proc/$pid/fd/3

# Empty it through the open handle instead.
: > /proc/$pid/fd/3
stat -L -c '%s bytes still held' /proc/$pid/fd/3
kill $pid; wait $pid 2>/dev/null

# Each process may hold only so many files.
touch a b c
( ulimit -n 5; paste a b && echo "2 files: ok" )
( ulimit -n 5; paste a b c )
echo "exit $?"`

/**
 * A plate in the scene. focus: the name, data or handle in focus · held: at rest · ok: freed, allowed, the fix ·
 * cost: space still used, a limit hit · idle: gone or closed. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Names in the folder. */
  folder: Plate[]
  /** The data on disk. */
  disk: Plate[]
  /** Open file descriptors of a process, or the limit on them. */
  handles: Plate[]
}

const OUT = [
  '1000000 bytes app.log',
  '0',
  '~/app.log (deleted)',
  '1000000 bytes still held',
  '0 bytes still held',
  '2 files: ok',
  'paste: Too many open files',
  'exit 1',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const fd3 = (label: string, s: Plate['state'] = 'held') => p('h-3', label, s)
const std = (s: Plate['state'] = 'held'): Plate[] => [p('h-012', 'fd 0 1 2: std', s)]

export const steps: Step[] = [
  {
    title: 'A process holds the log open',
    caption:
      'sleep stands in for a running app: it opens app.log as file descriptor 3 and keeps it open. Then 1 MB is appended. One name, one open handle, 1 MB on disk.',
    line: 6,
    folder: [p('f-log', 'app.log', 'focus')],
    disk: [p('d-log', '1 MB of data', 'held')],
    handles: [fd3('fd 3 → app.log')],
    out: upTo(1),
  },
  {
    title: 'rm removes the name',
    caption:
      'rm deletes the name, and ls finds nothing. That’s all rm can do: a file’s data is freed only when it has no names left and no process has it open. The process still does.',
    line: 10,
    folder: [p('f-none', '0 names', 'idle')],
    disk: [p('d-log', '1 MB of data', 'cost')],
    handles: [fd3('fd 3 → app.log', 'focus')],
    out: upTo(2),
  },
  {
    title: 'Open, but deleted',
    caption:
      '/proc/<pid>/fd lists a process’s open files. fd 3 still leads to app.log, marked (deleted). lsof +L1 finds every file like this on a machine.',
    line: 11,
    folder: [p('f-none', '0 names', 'idle')],
    disk: [p('d-log', '1 MB of data', 'cost')],
    handles: [fd3('(deleted)', 'focus')],
    out: upTo(3),
  },
  {
    title: 'The space is still used',
    caption:
      'The data is all still there, 1000000 bytes. du adds up names, so it no longer counts it; df counts used blocks, so the disk stays full. That is why du and df disagree.',
    line: 12,
    folder: [p('f-none', '0 names', 'idle')],
    disk: [p('d-log', '1000000 bytes', 'cost', true)],
    handles: [fd3('(deleted)')],
    out: upTo(4),
  },
  {
    title: 'Empty it through the handle',
    caption:
      'Truncating the file through the open descriptor frees the space without stopping the process. On a server, truncating a big log (: > app.log) is safer than deleting it.',
    line: 16,
    folder: [p('f-none', '0 names', 'idle')],
    disk: [p('d-log', '0 bytes', 'ok')],
    handles: [fd3('(deleted)')],
    out: upTo(5),
  },
  {
    title: 'Closing frees it for good',
    caption:
      'When the process exits, its descriptors close. The inode now has no names and no handles, and the kernel releases it. Restarting the app has the same effect.',
    line: 17,
    folder: [p('f-none', '0 names', 'idle')],
    disk: [p('d-log', 'freed', 'ok')],
    handles: [fd3('closed', 'idle')],
    out: upTo(5),
  },
  {
    title: 'A limit on open files',
    caption:
      'Each process may hold a limited number of descriptors (ulimit -n). Here it’s 5, and 0, 1 and 2 are stdin, stdout and stderr. paste opens a and b as fds 3 and 4: fine.',
    line: 21,
    folder: [p('f-a', 'a', 'held'), p('f-b', 'b', 'held'), p('f-c', 'c', 'held')],
    disk: [p('d-limit', 'ulimit -n 5', 'held')],
    handles: [...std(), p('h-a', 'fd 3 → a', 'ok'), p('h-b', 'fd 4 → b', 'ok')],
    out: upTo(6),
  },
  {
    title: 'Too many open files',
    caption:
      'A third file would need fd 5, past the limit, so the open fails and paste stops with status 1. Servers hit this with sockets: every connection is a descriptor too.',
    line: 23,
    folder: [p('f-a', 'a', 'held'), p('f-b', 'b', 'held'), p('f-c', 'c', 'focus')],
    disk: [p('d-limit', 'ulimit -n 5', 'cost')],
    handles: [...std(), p('h-a', 'fd 3 → a', 'held'), p('h-b', 'fd 4 → b', 'held'), p('h-c', 'fd 5: refused', 'cost', true)],
    out: OUT,
  },
]
