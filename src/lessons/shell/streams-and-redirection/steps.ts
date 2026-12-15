import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/streams-and-redirection --linux`: bash on
 * GitHub Actions Ubuntu, a fresh empty folder). Output copied verbatim; identical over three runs. The checker sends the
 * script's own stdout and stderr to the same terminal, in order, as an interactive shell would.
 */
export const code = `# speak writes one line to each stream.
speak() { echo "out"; echo "err" >&2; }

speak > out.txt
echo "out.txt: $(cat out.txt)"

speak 2> err.txt
echo "err.txt: $(cat err.txt)"

# Both into one file: order matters.
speak > all.txt 2>&1
echo "all.txt: $(paste -sd' ' all.txt)"
speak 2>&1 > only.txt
echo "only.txt: $(paste -sd' ' only.txt)"

# A pipe carries stdout only.
speak | wc -l
speak 2>&1 | wc -l

# Throw stderr away.
speak 2>/dev/null`

/**
 * A plate in the scene. focus: the redirection in focus · held: a stream or file at rest · ok: landed where meant ·
 * cost: landed somewhere unexpected · idle: discarded. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The command and what it writes. */
  left: Plate[]
  /** Its file descriptors and where each points. */
  mid: Plate[]
  /** Where the output lands. */
  right: Plate[]
}

const at = (s: string) => code.split('\n').findIndex((l) => l.includes(s)) + 1

const OUT = [
  'err',
  'out.txt: out',
  'out',
  'err.txt: err',
  'all.txt: out err',
  'err',
  'only.txt: out',
  'err',
  '1',
  '2',
  'out',
]
const upTo = (n: number) => OUT.slice(0, n)

const P = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const cmd = (label: string) => P('l-cmd', label, 'focus')
const writes = [P('l-o', 'out → fd 1', 'held'), P('l-e', 'err → fd 2', 'held')]
const fd1 = (to: string, state: Plate['state'] = 'held') => P('m-1', `fd 1 → ${to}`, state)
const fd2 = (to: string, state: Plate['state'] = 'held') => P('m-2', `fd 2 → ${to}`, state)

export const steps: Step[] = [
  {
    title: 'Two streams, not one',
    caption:
      'Every process starts with numbered file descriptors: 0 is stdin, 1 is stdout, 2 is stderr. speak writes out to 1 and err to 2. Both point at the terminal, so they look like one stream.',
    line: at('speak() {'),
    left: [cmd('speak'), ...writes],
    mid: [fd1('terminal'), fd2('terminal')],
    right: [P('r-t', 'terminal', 'held')],
    out: [],
  },
  {
    title: '> moves stdout only',
    caption:
      '> out.txt points fd 1 at the file before speak starts. stderr still points at the terminal, so err appears on screen and only out goes into the file.',
    line: at('speak > out.txt'),
    left: [cmd('speak > out.txt'), ...writes],
    mid: [fd1('out.txt', 'focus'), fd2('terminal')],
    right: [P('r-t', 'terminal: err', 'cost'), P('r-f', 'out.txt: out', 'ok')],
    out: upTo(2),
  },
  {
    title: '2> moves stderr',
    caption: '2> err.txt does the same for fd 2. Now out reaches the screen and err goes into the file.',
    line: at('speak 2> err.txt'),
    left: [cmd('2> err.txt'), ...writes],
    mid: [fd1('terminal'), fd2('err.txt', 'focus')],
    right: [P('r-t', 'terminal: out', 'held'), P('r-f', 'err.txt: err', 'ok')],
    out: upTo(4),
  },
  {
    title: '> file 2>&1: both in the file',
    caption:
      'Redirections apply left to right. First fd 1 goes to all.txt. Then 2>&1 copies whatever fd 1 points at right now, the file, into fd 2. Both lines land in all.txt.',
    line: at('speak > all.txt'),
    left: [cmd('> all.txt 2>&1'), ...writes],
    mid: [fd1('all.txt', 'focus'), fd2('all.txt', 'focus')],
    right: [P('r-f', 'all.txt: both', 'ok')],
    out: upTo(5),
  },
  {
    title: '2>&1 > file: the trap',
    caption:
      'Swap the order and 2>&1 runs first, while fd 1 still points at the terminal. fd 2 gets the terminal, then fd 1 moves to the file. err never reaches only.txt.',
    line: at('speak 2>&1 > only.txt'),
    left: [cmd('2>&1 > only.txt'), ...writes],
    mid: [fd2('terminal', 'cost'), fd1('only.txt', 'focus')],
    right: [P('r-t', 'terminal: err', 'cost', true), P('r-f', 'only.txt: out', 'ok')],
    out: upTo(7),
  },
  {
    title: 'A pipe carries fd 1',
    caption:
      'cmd | next connects speak’s fd 1 to wc’s stdin. fd 2 still goes to the terminal, so err prints and wc counts one line. Error messages skip pipes by design.',
    line: at('speak | wc'),
    left: [cmd('speak | wc -l'), ...writes],
    mid: [fd1('pipe', 'focus'), fd2('terminal')],
    right: [P('r-t', 'terminal: err', 'cost'), P('r-w', 'wc: 1 line', 'ok')],
    out: upTo(9),
  },
  {
    title: '2>&1 before the pipe',
    caption:
      'The pipe is set up first, then 2>&1 copies it into fd 2. Both lines go down the pipe and wc counts 2. Use this to grep or log a command’s errors too.',
    line: at('speak 2>&1 | wc'),
    left: [cmd('2>&1 | wc -l'), ...writes],
    mid: [fd1('pipe', 'focus'), fd2('pipe', 'focus')],
    right: [P('r-w', 'wc: 2 lines', 'ok')],
    out: upTo(10),
  },
  {
    title: 'Throwing stderr away',
    caption:
      '2>/dev/null points fd 2 at a file that discards everything. Only out shows. Handy for noise, dangerous for real errors: the failure is still there, just silent.',
    line: at('2>/dev/null'),
    left: [cmd('2>/dev/null'), ...writes],
    mid: [fd1('terminal'), fd2('null', 'idle')],
    right: [P('r-t', 'terminal: out', 'ok'), P('r-n', 'err: discarded', 'idle')],
    out: OUT,
  },
]
