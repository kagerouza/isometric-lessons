import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with Node 20.11 on Windows (`node graceful-shutdown.js`, several runs, same order, exit status 0).
// The sample emits SIGTERM itself: process.kill(process.pid, 'SIGTERM') on Windows ends the process
// at once without running handlers, so the demo calls the same listener through process.emit.
export const code = `const http = require('http');
const db = { close: () => console.log('db closed') };

const server = http.createServer((req, res) => {
  console.log('request started');
  setTimeout(() => {
    res.end('done');
    console.log('response sent');
  }, 500);
});

function shutdown(signal) {
  console.log(\`\${signal}: stop accepting\`);
  server.close(() => {
    console.log('server closed');
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGTERM', shutdown);
process.on('exit', (c) => console.log('exit', c));
server.listen(0, () => {
  const { port } = server.address();
  http.get({ port, agent: false });
  setTimeout(() => {
    process.emit('SIGTERM', 'SIGTERM');
    http.get({ port }).on('error', (e) =>
      console.log('new request:', e.code));
  }, 100);
});`

export type Zone = 'client' | 'server' | 'inflight' | 'db' | 'main' | 'timers' | 'plan'
export type Phase = 'stop' | 'drain' | 'db' | 'exit'
export type PhaseState = 'todo' | 'now' | 'done'

export interface Item {
  id: string
  label: string
  /** OS-originated (a signal): drawn coral. */
  os?: boolean
  /** Carries an error: coral ring. */
  err?: boolean
}

export interface Conn extends Item {
  state: 'running' | 'waiting' | 'sent'
}

export interface Step extends BaseStep {
  listener: 'none' | 'listening' | 'closed'
  inflight: Conn[]
  /** Requests bounced back to the client side. */
  client: Item[]
  /** Frames on the main thread, bottom first. */
  main: Item[]
  timers: Item[]
  db: 'open' | 'closed'
  plan: Record<Phase, PhaseState>
  focus?: Zone[]
}

const script: Item = { id: 'script', label: 'script' }
const handler: Item = { id: 'handler', label: 'handler' }
const sigterm: Item = { id: 'sigterm', label: 'SIGTERM', os: true }
const shutdownFrame: Item = { id: 'shutdown', label: 'shutdown()' }
const timerCb: Item = { id: 'timercb', label: 'timer cb' }
const closeCb: Item = { id: 'closecb', label: 'close cb' }
const exitListener: Item = { id: 'exitl', label: "on 'exit'" }
const resTimer: Item = { id: 'res', label: 'res 500ms' }
const hardExit: Item = { id: 'hard', label: 'exit(1) 5s' }
const refused: Item = { id: 'refused', label: 'refused', err: true }

const req = (state: Conn['state']): Conn => ({ id: 'req', label: state === 'sent' ? 'sent' : 'GET /', state })

const todo: Record<Phase, PhaseState> = { stop: 'todo', drain: 'todo', db: 'todo', exit: 'todo' }

const O1 = 'request started'
const O2 = 'SIGTERM: stop accepting'
const O3 = 'new request: ECONNREFUSED'
const O4 = 'response sent'
const O5 = 'server closed'
const O6 = 'db closed'
const O7 = 'exit 0'

export const steps: Step[] = [
  {
    title: 'A listener for SIGTERM',
    caption:
      'Orchestrators (Docker, Kubernetes, systemd) stop a process by sending SIGTERM, then SIGKILL if it is still alive after a grace period. A SIGTERM listener replaces Node’s default, which is to die on the spot.',
    line: 21,
    listener: 'none',
    inflight: [],
    client: [],
    main: [script],
    timers: [],
    db: 'open',
    plan: todo,
    focus: ['main'],
    out: [],
  },
  {
    title: 'The server listens',
    caption: 'The listening socket accepts new connections. The database is open. This is the state shutdown has to unwind, in order.',
    line: 23,
    listener: 'listening',
    inflight: [],
    client: [],
    main: [script],
    timers: [],
    db: 'open',
    plan: todo,
    focus: ['server', 'db'],
    out: [],
  },
  {
    title: 'A slow request arrives',
    caption: 'A client connects and the handler starts. This request is in flight: shutting down now would cut it off mid-response.',
    line: 5,
    listener: 'listening',
    inflight: [req('running')],
    client: [],
    main: [handler],
    timers: [],
    db: 'open',
    plan: todo,
    focus: ['inflight'],
    out: [O1],
  },
  {
    title: 'It needs 500 ms',
    caption: 'The handler sets a timer and returns. The connection stays open, waiting for res.end().',
    line: 6,
    listener: 'listening',
    inflight: [req('waiting')],
    client: [],
    main: [],
    timers: [resTimer],
    db: 'open',
    plan: todo,
    focus: ['inflight', 'timers'],
    out: [O1],
  },
  {
    title: 'SIGTERM arrives',
    caption:
      'In production the signal comes from outside. Here process.emit calls the same listener, because on Windows process.kill(pid, "SIGTERM") ends the process at once without running it.',
    line: 13,
    listener: 'listening',
    inflight: [req('waiting')],
    client: [],
    main: [sigterm, shutdownFrame],
    timers: [resTimer],
    db: 'open',
    plan: { ...todo, stop: 'now' },
    focus: ['main'],
    out: [O1, O2],
  },
  {
    title: 'server.close(): stop accepting',
    caption:
      'close() shuts the listening socket at once, so no new connection can get in. Open connections are left alone. Its callback waits until the last one has ended.',
    line: 14,
    listener: 'closed',
    inflight: [req('waiting')],
    client: [],
    main: [sigterm, shutdownFrame],
    timers: [resTimer],
    db: 'open',
    plan: { ...todo, stop: 'done', drain: 'now' },
    focus: ['server'],
    out: [O1, O2],
  },
  {
    title: 'A deadline that won’t hold the process',
    caption:
      'If a connection never ends, close() never calls back. This timer forces exit(1) after 5 s. unref() means the timer alone won’t keep Node alive, so it can’t delay a clean exit.',
    line: 19,
    listener: 'closed',
    inflight: [req('waiting')],
    client: [],
    main: [sigterm, shutdownFrame],
    timers: [resTimer, hardExit],
    db: 'open',
    plan: { ...todo, stop: 'done', drain: 'now' },
    focus: ['timers'],
    out: [O1, O2],
  },
  {
    title: 'New connections bounce',
    caption: 'A second request tries to connect. Nothing is listening any more, so the OS refuses it: ECONNREFUSED. A load balancer would send it to another instance.',
    line: 28,
    listener: 'closed',
    inflight: [req('waiting')],
    client: [refused],
    main: [],
    timers: [resTimer, hardExit],
    db: 'open',
    plan: { ...todo, stop: 'done', drain: 'now' },
    focus: ['client', 'server'],
    out: [O1, O2, O3],
  },
  {
    title: 'The in-flight request finishes',
    caption: 'The 500 ms timer fires and the response goes out in full. Shutdown waited for it instead of dropping it.',
    line: 8,
    listener: 'closed',
    inflight: [req('sent')],
    client: [refused],
    main: [timerCb],
    timers: [hardExit],
    db: 'open',
    plan: { ...todo, stop: 'done', drain: 'now' },
    focus: ['inflight'],
    out: [O1, O2, O3, O4],
  },
  {
    title: 'Last connection gone',
    caption: 'The client used a non-keep-alive connection, so the socket closes after the response. No connections are left: close()’s callback runs.',
    line: 15,
    listener: 'closed',
    inflight: [],
    client: [],
    main: [closeCb],
    timers: [hardExit],
    db: 'open',
    plan: { stop: 'done', drain: 'done', db: 'now', exit: 'todo' },
    focus: ['main', 'inflight'],
    out: [O1, O2, O3, O4, O5],
  },
  {
    title: 'Close the database',
    caption: 'Only now, with no request that could still need it, is the database closed. Closing it first would fail the request that was still running.',
    line: 16,
    listener: 'closed',
    inflight: [],
    client: [],
    main: [closeCb],
    timers: [hardExit],
    db: 'closed',
    plan: { stop: 'done', drain: 'done', db: 'done', exit: 'now' },
    focus: ['db'],
    out: [O1, O2, O3, O4, O5, O6],
  },
  {
    title: 'process.exit(0)',
    caption: 'Everything is released, so exit with 0. The 5 s timer never fires; with unref() it would not have kept the process alive anyway.',
    line: 17,
    listener: 'closed',
    inflight: [],
    client: [],
    main: [closeCb],
    timers: [],
    db: 'closed',
    plan: { stop: 'done', drain: 'done', db: 'done', exit: 'now' },
    focus: ['main'],
    out: [O1, O2, O3, O4, O5, O6],
  },
  {
    title: "The 'exit' listener",
    caption: 'Node emits exit with code 0 and stops. Total time is about 0.6 s: the 500 ms request plus the 100 ms before the signal.',
    line: 22,
    listener: 'closed',
    inflight: [],
    client: [],
    main: [exitListener],
    timers: [],
    db: 'closed',
    plan: { stop: 'done', drain: 'done', db: 'done', exit: 'done' },
    focus: ['plan'],
    out: [O1, O2, O3, O4, O5, O6, O7],
  },
]
