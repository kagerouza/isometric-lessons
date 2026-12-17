import type { BaseStep } from '../../../components/LessonPlayer'
import type { ShadeName } from '../../../iso'

// Verified with Node 26.15 on Windows (node child-processes.js, run 15+ times: same output every time).
// The output matches POSIX too: the killed child has no SIGTERM handler, so both report null, SIGTERM.
export const code = `const { spawn, exec } = require('child_process');
const node = process.execPath;
const show = (tag) => (chunk) =>
  console.log(tag, String(chunk).trim());

const child = spawn(node, ['-e', \`console.log('one');
  setTimeout(() => console.error('oops'), 50);
  setTimeout(() => { console.log('two');
    process.exitCode = 3; }, 100);\`]);
child.stdout.on('data', show('stdout chunk:'));
child.stderr.on('data', show('stderr chunk:'));
child.on('exit', (code, signal) => {
  console.log('exit:', code, signal);
  runExec();
});

function runExec() {
  const cmd = \`"\${node}" -e "console.log(6 * 7)"\`;
  exec(cmd, (err, stdout, stderr) => {
    console.log('exec:', JSON.stringify(stdout));
    runKill();
  });
}

function runKill() {
  const idle = 'setInterval(() => {}, 1000)';
  const sleeper = spawn(node, ['-e', idle]);
  sleeper.on('exit', (code, signal) => {
    console.log('killed:', code, signal);
  });
  sleeper.kill();
}`

export type Zone = 'parent' | 'pipes' | 'child' | 'buffer' | 'status'

/** A thin plate in a zone. The id stays the same across steps (and zones) so it glides instead of re-mounting. */
export interface Plate {
  id: string
  label: string
  tone: ShadeName
  active?: boolean
  /** Zone it flies in from when it first appears. */
  from?: Zone
}

export interface Step extends BaseStep {
  zones: Partial<Record<Zone, Plate[]>>
  focus?: Zone[]
  arrow?: { from: Zone; to: Zone; tone: ShadeName }
  /** Open handles (a child, its pipes) keep the parent's event loop turning. */
  loop: boolean
}

const L1 = 'stdout chunk: one'
const L2 = 'stderr chunk: oops'
const L3 = 'stdout chunk: two'
const L4 = 'exit: 3 null'
const L5 = 'exec: "42\\n"'
const L6 = 'killed: null SIGTERM'

const stdin: Plate = { id: 'stdin', label: 'stdin', tone: 'neutral' }
const stdout: Plate = { id: 'stdout', label: 'stdout', tone: 'neutral' }
const stderr: Plate = { id: 'stderr', label: 'stderr', tone: 'neutral' }
const pipes = [stdin, stdout, stderr]
const onOut: Plate = { id: 'on-out', label: 'on stdout', tone: 'neutral' }
const onErr: Plate = { id: 'on-err', label: 'on stderr', tone: 'neutral' }
const child1: Plate = { id: 'child-1', label: 'node -e', tone: 'webapi' }

export const steps: Step[] = [
  {
    title: 'spawn starts a second process',
    caption:
      'spawn asks the OS for a new process: another node running the -e script. It returns a ChildProcess at once. Three pipes join the child\'s stdin, stdout and stderr to the parent.',
    line: 6,
    zones: {
      parent: [{ id: 'spawn-1', label: 'spawn(node)', tone: 'stack', active: true }],
      pipes,
      child: [{ ...child1, active: true, from: 'parent' }],
    },
    focus: ['parent', 'child'],
    arrow: { from: 'parent', to: 'child', tone: 'webapi' },
    loop: true,
    out: [],
  },
  {
    title: 'Two Readable streams',
    caption:
      "child.stdout and child.stderr are Readable streams on the parent's end of two separate pipes. A 'data' listener switches each one to flowing mode.",
    line: 11,
    zones: { parent: [onOut, onErr], pipes, child: [child1] },
    focus: ['parent', 'pipes'],
    loop: true,
    out: [],
  },
  {
    title: 'First chunk: one',
    caption:
      "The child's console.log writes \"one\\n\" into its stdout pipe. The parent gets it as a Buffer on 'data'; show turns it into a string and trims the newline.",
    line: 10,
    zones: {
      parent: [{ ...onOut, tone: 'stack', active: true }, onErr],
      pipes: [stdin, { ...stdout, label: 'stdout: one', tone: 'macro' }, stderr],
      child: [child1],
    },
    focus: ['pipes'],
    arrow: { from: 'child', to: 'parent', tone: 'macro' },
    loop: true,
    out: [L1],
  },
  {
    title: 'stderr is its own pipe',
    caption:
      '50 ms later console.error writes to a different pipe. The parent reads the two pipes independently; here the order is fixed only because the timers space the writes apart.',
    line: 11,
    zones: {
      parent: [onOut, { ...onErr, tone: 'stack', active: true }],
      pipes: [stdin, stdout, { ...stderr, label: 'stderr: oops', tone: 'macro' }],
      child: [child1],
    },
    focus: ['pipes'],
    arrow: { from: 'child', to: 'parent', tone: 'macro' },
    loop: true,
    out: [L1, L2],
  },
  {
    title: 'A later write, a new chunk',
    caption:
      'Chunks follow when bytes arrive, not where lines end. Two writes 100 ms apart give two chunks; quick writes can merge into one chunk or split a line across two.',
    line: 10,
    zones: {
      parent: [{ ...onOut, tone: 'stack', active: true }, onErr],
      pipes: [stdin, { ...stdout, label: 'stdout: two', tone: 'macro' }, stderr],
      child: [child1],
    },
    focus: ['pipes'],
    arrow: { from: 'child', to: 'parent', tone: 'macro' },
    loop: true,
    out: [L1, L2, L3],
  },
  {
    title: "'exit' with code 3",
    caption:
      "process.exitCode = 3 lets the child finish its own loop and exit normally. 'exit' gets (code, signal): 3, and null because nothing killed it.",
    line: 13,
    zones: {
      parent: [{ id: 'on-exit', label: "'exit'", tone: 'stack', active: true }],
      status: [{ id: 'code-3', label: 'code 3', tone: 'micro', from: 'child' }],
    },
    focus: ['status'],
    arrow: { from: 'status', to: 'parent', tone: 'micro' },
    loop: true,
    out: [L1, L2, L3, L4],
  },
  {
    title: 'exec runs a shell',
    caption:
      'exec hands the whole string to a shell: /bin/sh on Linux and macOS, cmd.exe on Windows. That is why the path is quoted. The shell starts node, which prints 42.',
    line: 19,
    zones: {
      parent: [{ id: 'exec', label: 'exec(cmd)', tone: 'stack', active: true }],
      pipes,
      child: [{ id: 'child-2', label: 'shell: node', tone: 'webapi', active: true, from: 'parent' }],
    },
    focus: ['parent', 'child'],
    arrow: { from: 'parent', to: 'child', tone: 'webapi' },
    loop: true,
    out: [L1, L2, L3, L4],
  },
  {
    title: 'exec buffers the output',
    caption:
      'exec listens to the pipes for you and appends every chunk to a string. Your callback gets nothing yet. maxBuffer (1 MiB by default) caps the total; past it the child is killed.',
    line: 19,
    zones: {
      parent: [{ id: 'exec', label: 'exec(cmd)', tone: 'neutral' }],
      pipes: [stdin, { ...stdout, label: 'stdout: 42', tone: 'macro' }, stderr],
      child: [{ id: 'child-2', label: 'shell: node', tone: 'webapi' }],
      buffer: [{ id: 'buf', label: 'buf: "42\\n"', tone: 'macro', from: 'pipes' }],
    },
    focus: ['buffer'],
    arrow: { from: 'pipes', to: 'buffer', tone: 'macro' },
    loop: true,
    out: [L1, L2, L3, L4],
  },
  {
    title: 'One callback, all at once',
    caption:
      'When the child has exited and its pipes have closed, the callback runs once with err, the whole stdout and the whole stderr. A non-zero exit code would arrive as err.',
    line: 20,
    zones: {
      parent: [
        { id: 'exec', label: 'callback', tone: 'stack', active: true },
        { id: 'buf', label: 'got "42\\n"', tone: 'micro' },
      ],
      status: [{ id: 'code-0', label: 'code 0', tone: 'micro', from: 'child' }],
    },
    focus: ['parent'],
    arrow: { from: 'buffer', to: 'parent', tone: 'micro' },
    loop: true,
    out: [L1, L2, L3, L4, L5],
  },
  {
    title: 'A child that never ends',
    caption:
      'This child starts an interval, so its own loop always has a timer waiting. Left alone it would never exit, and the open child would keep the parent alive too.',
    line: 27,
    zones: {
      parent: [{ id: 'spawn-3', label: 'spawn(node)', tone: 'stack', active: true }],
      pipes,
      child: [{ id: 'child-3', label: 'setInterval', tone: 'webapi', active: true, from: 'parent' }],
    },
    focus: ['child'],
    arrow: { from: 'parent', to: 'child', tone: 'webapi' },
    loop: true,
    out: [L1, L2, L3, L4, L5],
  },
  {
    title: 'kill() sends SIGTERM',
    caption:
      "kill() with no argument sends SIGTERM. On Linux and macOS the child could catch it with process.on('SIGTERM'). Windows has no such signals: Node ends the process outright.",
    line: 31,
    zones: {
      parent: [{ id: 'kill', label: 'kill()', tone: 'stack', active: true }],
      pipes,
      child: [{ id: 'child-3', label: 'setInterval', tone: 'webapi' }],
      status: [{ id: 'sig', label: 'SIGTERM', tone: 'webapi', active: true, from: 'parent' }],
    },
    focus: ['status', 'child'],
    arrow: { from: 'status', to: 'child', tone: 'webapi' },
    loop: true,
    out: [L1, L2, L3, L4, L5],
  },
  {
    title: "'exit' names the signal",
    caption:
      'code is null because the child never set one; signal says what ended it. Windows reports the same pair, although no handler in the child could have run.',
    line: 29,
    zones: {
      parent: [{ id: 'on-exit-3', label: "'exit'", tone: 'stack', active: true }],
      status: [{ id: 'sig', label: 'sig SIGTERM', tone: 'micro' }],
    },
    focus: ['status', 'parent'],
    arrow: { from: 'status', to: 'parent', tone: 'micro' },
    loop: true,
    out: [L1, L2, L3, L4, L5, L6],
  },
  {
    title: 'Nothing left: the parent exits',
    caption:
      "All three children are gone and their pipes are closed. The parent's loop has no handles left, so the script ends with exit code 0.",
    zones: {},
    loop: false,
    out: [L1, L2, L3, L4, L5, L6],
  },
]
