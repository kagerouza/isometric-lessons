import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/orphans-and-ports --linux`: bash on GitHub
 * Actions Ubuntu, a fresh empty folder, Node and lsof installed). Output copied verbatim; identical over three runs.
 * The server is a few lines of Node on 127.0.0.1:40123; every process the script starts is stopped before it ends.
 */
export const code = `cat > serve.js <<'JS'
const v = process.argv[2]
require('http')
  .createServer((q, s) => s.end(v + '\\n'))
  .on('error', (e) => console.log(v, e.code))
  .listen(40123, '127.0.0.1')
JS
up() { until curl -s 127.0.0.1:40123
  do sleep 0.1; done; }

# A parent starts the server as its child.
bash -c 'node serve.js v1 & wait' &
parent=$!
up
kill $parent
{ wait $parent; } 2>/dev/null
echo "parent gone"
up

# The next start can't get the port.
node serve.js v2

# Who holds it?
holder=$(lsof -t -iTCP:40123 -sTCP:LISTEN)
ps -o args= -p "$holder"
kill "$holder"; sleep 0.2

# Fix: the parent takes its children with it.
bash -c 'trap "kill \\$(jobs -p); exit" TERM
  node serve.js v3 & wait' &
parent=$!
up
kill $parent
{ wait $parent; } 2>/dev/null
sleep 0.2
curl -s 127.0.0.1:40123 || echo "port free"`

/**
 * A plate in the scene. focus: in focus this step · held: running or at rest · ok: answered, stopped cleanly ·
 * cost: killed, orphaned, refused · idle: gone, free. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The command the script runs this step. */
  left: Plate[]
  /** The processes: parent and child. */
  mid: Plate[]
  /** Port 40123: who listens, who was refused. */
  right: Plate[]
  labels?: [string, string, string]
}

const OUT = ['v1', 'parent gone', 'v1', 'v2 EADDRINUSE', 'node serve.js v1', 'v3', 'port free']
const upTo = (n: number) => OUT.slice(0, n)

const cmd = (label: string): Plate => ({ id: 'l-cmd', label, state: 'focus' })
const proc = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id: `m-${id}`, label, state, alert })
const port = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id: `r-${id}`, label, state, alert })
const L = (r: string): [string, string, string] => ['script', 'processes', r]

export const steps: Step[] = [
  {
    title: 'A parent and its child',
    caption:
      'bash -c is the parent, like a start script or a dev tool. It starts node in the background and waits for it. node opens port 40123 and holds it.',
    line: 12,
    left: [cmd('bash -c … &')],
    mid: [proc('p1', 'bash (parent)', 'held'), proc('v1', '└ node v1', 'held')],
    right: [port('v1', 'node v1', 'held')],
    labels: L('port 40123'),
    out: [],
  },
  {
    title: 'The server answers',
    caption: 'up polls with curl until the server answers, instead of guessing a sleep. It prints v1: the child is serving.',
    line: 14,
    left: [cmd('up')],
    mid: [proc('p1', 'bash (parent)', 'held'), proc('v1', '└ node v1', 'held')],
    right: [port('v1', 'node v1', 'ok')],
    labels: L('port 40123'),
    out: upTo(1),
  },
  {
    title: 'Kill the parent',
    caption:
      'kill $parent sends TERM to bash, and bash dies. Signals go to one process, not to its children. Nothing told node to stop.',
    line: 15,
    left: [cmd('kill $parent')],
    mid: [proc('p1', 'bash: exit 143', 'idle'), proc('v1', 'node v1', 'held')],
    right: [port('v1', 'node v1', 'held')],
    labels: L('port 40123'),
    out: upTo(1),
  },
  {
    title: 'An orphan keeps serving',
    caption:
      'node lost its parent and was adopted by PID 1 (or the nearest subreaper). It is an orphan: still running, still holding the port. The old version answers.',
    line: 18,
    left: [cmd('up')],
    mid: [proc('v1', 'node v1 orphan', 'cost', true)],
    right: [port('v1', 'node v1', 'held')],
    labels: L('port 40123'),
    out: upTo(3),
  },
  {
    title: 'Address already in use',
    caption:
      'The new version starts and asks for the same port. Only one process can listen on an address, so listen fails with EADDRINUSE and v2 never serves.',
    line: 21,
    left: [cmd('node … v2')],
    mid: [proc('v1', 'node v1 orphan', 'cost'), proc('v2', 'node v2', 'focus')],
    right: [port('v1', 'node v1', 'held'), port('v2', 'v2: EADDRINUSE', 'cost', true)],
    labels: L('port 40123'),
    out: upTo(4),
  },
  {
    title: 'Find who holds the port',
    caption:
      'lsof -t -iTCP:40123 -sTCP:LISTEN prints the pid listening there, and ps shows its command line: the old node serve.js v1. ss -ltnp shows the same.',
    line: 25,
    left: [cmd('lsof · ps')],
    mid: [proc('v1', 'node v1 orphan', 'focus')],
    right: [port('v1', 'node v1', 'held')],
    labels: L('port 40123'),
    out: upTo(5),
  },
  {
    title: 'Stop the orphan',
    caption: 'kill the pid lsof found. The listener is gone, and the port is free for the next start straight away.',
    line: 26,
    left: [cmd('kill "$holder"')],
    mid: [proc('v1', 'node v1: gone', 'idle')],
    right: [port('free', 'free', 'idle')],
    labels: L('port 40123'),
    out: upTo(5),
  },
  {
    title: 'A parent that cleans up',
    caption:
      'This parent traps TERM and kills its background jobs, listed by jobs -p, before it exits. It starts v3, which serves.',
    line: 32,
    left: [cmd('up')],
    mid: [proc('p3', 'bash + trap', 'held'), proc('v3', '└ node v3', 'held')],
    right: [port('v3', 'node v3', 'ok')],
    labels: L('port 40123'),
    out: upTo(6),
  },
  {
    title: 'Kill the parent again',
    caption: 'Same kill as before. This time the trap runs first: it sends TERM to node, then exits. Both processes end.',
    line: 33,
    left: [cmd('kill $parent')],
    mid: [proc('p3', 'trap: kill jobs', 'ok'), proc('v3', 'node v3: gone', 'idle')],
    right: [port('v3', 'node v3', 'idle')],
    labels: L('port 40123'),
    out: upTo(6),
  },
  {
    title: 'The port is free',
    caption:
      'curl gets no answer, so the port is free and nothing is left running. A parent that starts children should stop them, or run them in a group you can kill as one.',
    line: 36,
    left: [cmd('curl …')],
    mid: [],
    right: [port('free', 'free', 'ok')],
    labels: L('port 40123'),
    out: OUT,
  },
]
