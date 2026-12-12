import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Cluster as pure data. Verified with Node 20.11 on Windows (`node cluster.js`), run about 45 times. Most
 * runs printed exactly the console below; in about one in five, worker 2 started listening first, so it got the
 * first request and was the one that crashed (ids 1 and 2 swap). Worker pids change on every run,
 * so the sample prints cluster ids only. The sample ends by itself: the primary disconnects.
 */
export const code = `const cluster = require('node:cluster');
const http = require('node:http');
cluster.schedulingPolicy = cluster.SCHED_RR;

const get = (path) => new Promise((ok) =>
  http.get({ port: 8123, path, agent: false },
    (res) => res.on('data', (d) => ok(\`\${d}\`))));

async function ask(...paths) {
  for (const p of paths) console.log(p, await get(p));
}

if (cluster.isPrimary) {
  for (let i = 0; i < 2; i++) cluster.fork();
  let up = 0;
  cluster.on('listening', async () => {
    if (++up === 2) ask('/', '/', '/crash');
    if (up < 3) return;
    await ask('/', '/');
    cluster.disconnect(() => console.log('all gone'));
  });
  cluster.on('exit', (w, code) => {
    if (w.exitedAfterDisconnect) return;
    console.log(\`worker \${w.id} exited (\${code})\`);
    cluster.fork();
  });
} else {
  const { id } = cluster.worker;
  http.createServer((req, res) => {
    res.end(\`-> worker \${id}\`, () => {
      if (req.url === '/crash') process.exit(1);
    });
  }).listen(8123);
}`

export type Zone = 'primary' | 'port' | 'workers'

/** boot: process starting · idle: listening, no request · busy: handling one · dead: crashed · closing: disconnecting. */
export type WorkerState = 'boot' | 'idle' | 'busy' | 'dead' | 'closing'

export interface WorkerBox {
  /** cluster.worker.id: 1, 2, then 3 for the replacement. */
  id: number
  slot: number
  state: WorkerState
}

export interface Request {
  /** Stable per request, so the block glides from the port to its worker. */
  id: string
  path: string
  /** 'port': queued at the primary's socket; a number: the worker slot handling it. */
  at: 'port' | number
}

export interface Step extends BaseStep {
  /** The primary is running JavaScript now (amber) or idle (slate). */
  primaryBusy: boolean
  /** The primary holds the listening socket on 8123. */
  port: boolean
  workers: WorkerBox[]
  req?: Request
  focus?: Zone[]
}

const O = [
  '/ -> worker 1',
  '/ -> worker 2',
  '/crash -> worker 1',
  'worker 1 exited (1)',
  '/ -> worker 2',
  '/ -> worker 3',
  'all gone',
]

const w = (id: number, state: WorkerState): WorkerBox => ({ id, slot: id - 1, state })

export const steps: Step[] = [
  {
    title: 'The primary starts',
    caption:
      'The first run of the file is the primary. SCHED_RR means the primary accepts every connection and deals them out in turn. It is the default everywhere except Windows, so the sample sets it.',
    line: 3,
    primaryBusy: true,
    port: false,
    workers: [],
    out: [],
    focus: ['primary'],
  },
  {
    title: 'fork() twice',
    caption:
      'Each fork starts a new Node process that runs this same file from the top, linked to the primary by an IPC channel. Real apps fork one per core; 2 keeps the output stable.',
    line: 14,
    primaryBusy: true,
    port: false,
    workers: [w(1, 'boot'), w(2, 'boot')],
    out: [],
    focus: ['workers'],
  },
  {
    title: 'listen() goes through the primary',
    caption:
      'In a worker, isPrimary is false, so it builds a server. Its listen(8123) does not bind anything: it asks the primary over IPC. The primary opens the one real socket and keeps it.',
    line: 33,
    primaryBusy: false,
    port: true,
    workers: [w(1, 'idle'), w(2, 'idle')],
    out: [],
    focus: ['port'],
  },
  {
    title: 'Both listening: start asking',
    caption:
      'listening fires once per worker. At two, the primary sends three requests in a row. agent: false opens a fresh connection each time, so each one can land on a different worker.',
    line: 17,
    primaryBusy: true,
    port: true,
    workers: [w(1, 'idle'), w(2, 'idle')],
    req: { id: 'r1', path: 'GET /', at: 'port' },
    out: [],
    focus: ['primary', 'port'],
  },
  {
    title: 'Round-robin: worker 1',
    caption: 'The primary accepts the connection and passes the socket to the next worker in turn. Worker 1 answers.',
    line: 30,
    primaryBusy: false,
    port: true,
    workers: [w(1, 'busy'), w(2, 'idle')],
    req: { id: 'r1', path: 'GET /', at: 0 },
    out: O.slice(0, 1),
    focus: ['workers'],
  },
  {
    title: 'Next one: worker 2',
    caption: 'Same port, same code, different process. Each worker has its own memory, so anything kept in a variable is per worker.',
    line: 30,
    primaryBusy: false,
    port: true,
    workers: [w(1, 'idle'), w(2, 'busy')],
    req: { id: 'r2', path: 'GET /', at: 1 },
    out: O.slice(0, 2),
    focus: ['workers'],
  },
  {
    title: '/crash hits worker 1',
    caption: 'The turn comes back to worker 1. It sends its answer, and once the response is flushed it calls process.exit(1).',
    line: 31,
    primaryBusy: false,
    port: true,
    workers: [w(1, 'busy'), w(2, 'idle')],
    req: { id: 'r3', path: '/crash', at: 0 },
    out: O.slice(0, 3),
    focus: ['workers'],
  },
  {
    title: 'Worker 1 dies',
    caption:
      'The primary gets an exit event with code 1. exitedAfterDisconnect is false, so this was a crash. The port never closed: the primary owns it, and worker 2 can still take requests.',
    line: 24,
    primaryBusy: true,
    port: true,
    workers: [w(1, 'dead'), w(2, 'idle')],
    out: O.slice(0, 4),
    focus: ['primary', 'workers'],
  },
  {
    title: 'A replacement is forked',
    caption:
      'cluster.fork() starts worker 3: ids keep counting, never reused. It is a fresh process with empty memory. Pids change every run, which is why the sample prints ids.',
    line: 25,
    primaryBusy: true,
    port: true,
    workers: [w(1, 'dead'), w(2, 'idle'), w(3, 'boot')],
    out: O.slice(0, 4),
    focus: ['workers'],
  },
  {
    title: 'Worker 3 is listening',
    caption: 'Its listen() joins the same shared socket. The third listening event starts two more requests.',
    line: 19,
    primaryBusy: true,
    port: true,
    workers: [w(1, 'dead'), w(2, 'idle'), w(3, 'idle')],
    req: { id: 'r4', path: 'GET /', at: 'port' },
    out: O.slice(0, 4),
    focus: ['port'],
  },
  {
    title: 'Worker 2 answers',
    caption: 'The rotation now has two live workers, 2 and 3. Worker 2 is first in line.',
    line: 30,
    primaryBusy: false,
    port: true,
    workers: [w(1, 'dead'), w(2, 'busy'), w(3, 'idle')],
    req: { id: 'r4', path: 'GET /', at: 1 },
    out: O.slice(0, 5),
    focus: ['workers'],
  },
  {
    title: 'Worker 3 answers',
    caption: 'The replacement serves traffic on the same port as if nothing happened. A client never saw the crash.',
    line: 30,
    primaryBusy: false,
    port: true,
    workers: [w(1, 'dead'), w(2, 'idle'), w(3, 'busy')],
    req: { id: 'r5', path: 'GET /', at: 2 },
    out: O.slice(0, 6),
    focus: ['workers'],
  },
  {
    title: 'disconnect()',
    caption:
      'The primary tells every worker to close its server and IPC channel. They exit with exitedAfterDisconnect set, so the exit handler returns early: no re-fork this time.',
    line: 20,
    primaryBusy: true,
    port: true,
    workers: [w(2, 'closing'), w(3, 'closing')],
    out: O.slice(0, 6),
    focus: ['primary', 'workers'],
  },
  {
    title: 'All gone',
    caption:
      'With no workers left the primary closes the socket, prints, and exits. In about one run in five, worker 2 started listening first, so ids 1 and 2 swap in the output.',
    line: 20,
    primaryBusy: true,
    port: false,
    workers: [],
    out: O,
    focus: ['primary'],
  },
]
