import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-web.mjs tcp.js`, plain Node mode). Output copied verbatim; 20 runs gave the
 * same output. What Node can observe: the server's 'connection' events and req.reusedSocket. The SYN / SYN-ACK / ACK
 * packets, FIN, the congestion window and a lost packet are explained in the scene, not observed.
 */
export const code = `const http = require('node:http')
const { once } = require('node:events')

let opened = 0
const server = http.createServer((req, res) => {
  res.end('ok')
})
server.on('connection', () => opened++)

async function get(port, path, agent) {
  const req = http.get({ port, path, agent })
  const [res] = await once(req, 'response')
  res.resume()
  await once(res, 'end')
  const how = req.reusedSocket ? 'reused' : 'new'
  console.log(path, '→', how, 'connection')
}

server.listen(0, async () => {
  const { port } = server.address()
  const fresh = new http.Agent({ keepAlive: false })
  await get(port, '/a', fresh)
  await get(port, '/b', fresh)
  const pool = new http.Agent({ keepAlive: true })
  await get(port, '/c', pool)
  await get(port, '/d', pool)
  await get(port, '/e', pool)
  console.log('handshakes:', opened)
  pool.destroy()
  server.close()
})`

export type RowId = 1 | 2 | 3
/** opening: handshake in progress; open: carrying a request; idle: open, waiting in the pool; closed: gone. */
export type RowState = 'opening' | 'open' | 'idle' | 'closed'

export interface Row {
  id: RowId
  state: RowState
  /** What the connection plate says, e.g. "conn 3 · idle in pool". */
  label: string
}

export interface Packet {
  id: string
  label: string
  row: RowId
  /** Near the client, mid-lane, or near the server. */
  at: 'client' | 'lane' | 'server'
  dir: 'out' | 'back'
  /** A lost packet (coral, with a ring). */
  lost?: boolean
  /** A packet that arrived but has to wait for an earlier one (slate). */
  waiting?: boolean
}

export interface Step extends BaseStep {
  rows: Row[]
  packets: Packet[]
  /** Which agent the client is using. */
  agent?: 'fresh' | 'pool'
  focus?: 'client' | 'server'
  handshakes: number
}

const L = [
  '/a → new connection',
  '/b → new connection',
  '/c → new connection',
  '/d → reused connection',
  '/e → reused connection',
  'handshakes: 3',
]
const upto = (n: number) => L.slice(0, n)
const R1C: Row = { id: 1, state: 'closed', label: 'conn 1 · closed' }
const R2C: Row = { id: 2, state: 'closed', label: 'conn 2 · closed' }
const R3I: Row = { id: 3, state: 'idle', label: 'conn 3 · idle in pool' }
const R3O: Row = { id: 3, state: 'open', label: 'conn 3 · reused' }

export const steps: Step[] = [
  {
    title: 'The server counts connections',
    caption:
      'Every new TCP connection fires the server’s connection event, and the sample counts them. Five GET requests follow, through two different agents.',
    line: 8,
    rows: [],
    packets: [],
    focus: 'server',
    handshakes: 0,
    out: [],
  },
  {
    title: '/a: no connection yet, so SYN',
    caption:
      'The fresh agent has keepAlive: false, and nothing is open. Before GET /a can go anywhere, the client sends SYN to open a connection.',
    line: 11,
    rows: [{ id: 1, state: 'opening', label: 'conn 1 · opening' }],
    packets: [{ id: 'syn1', label: 'SYN', row: 1, at: 'server', dir: 'out' }],
    agent: 'fresh',
    focus: 'client',
    handshakes: 0,
    out: [],
  },
  {
    title: 'SYN-ACK, ACK: one round trip',
    caption:
      'The server answers SYN-ACK and the client replies ACK. The connection is open and the server’s connection event fires: one handshake, one full round trip, zero bytes of request.',
    line: 8,
    rows: [{ id: 1, state: 'open', label: 'conn 1 · open' }],
    packets: [{ id: 'sa1', label: 'SYN-ACK', row: 1, at: 'client', dir: 'back' }],
    agent: 'fresh',
    focus: 'server',
    handshakes: 1,
    out: [],
  },
  {
    title: '/a is answered, then the connection closes',
    caption:
      'GET /a goes out and 200 comes back. Without keep-alive the agent asks for Connection: close, so after the response the connection is torn down (FIN).',
    line: 16,
    rows: [R1C],
    packets: [{ id: 'r1', label: '200', row: 1, at: 'client', dir: 'back' }],
    agent: 'fresh',
    focus: 'client',
    handshakes: 1,
    out: upto(1),
  },
  {
    title: '/b pays for a handshake again',
    caption:
      'Same server, a moment later, and still a brand-new connection: SYN, SYN-ACK, ACK, then the request, then close. Two requests, two handshakes.',
    line: 23,
    rows: [R1C, { id: 2, state: 'closed', label: 'conn 2 · closed' }],
    packets: [{ id: 'r2', label: '200', row: 2, at: 'client', dir: 'back' }],
    agent: 'fresh',
    focus: 'client',
    handshakes: 2,
    out: upto(2),
  },
  {
    title: 'A pool keeps connections open',
    caption:
      'The second agent has keepAlive: true. After a response it keeps the socket open in a pool, ready for the next request to the same host and port.',
    line: 24,
    rows: [R1C, R2C],
    packets: [],
    agent: 'pool',
    focus: 'client',
    handshakes: 2,
    out: upto(2),
  },
  {
    title: '/c opens one more connection',
    caption: 'The pool is empty, so /c still needs a handshake: conn 3. req.reusedSocket is false, and the server counts 3.',
    line: 25,
    rows: [R1C, R2C, { id: 3, state: 'open', label: 'conn 3 · open' }],
    packets: [{ id: 'r3', label: '200', row: 3, at: 'client', dir: 'back' }],
    agent: 'pool',
    focus: 'client',
    handshakes: 3,
    out: upto(3),
  },
  {
    title: 'Back to the pool, still open',
    caption:
      'This time no FIN. When the response ends, conn 3 goes back to the pool, idle but open. The handshake it paid for is not thrown away.',
    line: 14,
    rows: [R1C, R2C, R3I],
    packets: [],
    agent: 'pool',
    handshakes: 3,
    out: upto(3),
  },
  {
    title: '/d rides conn 3',
    caption:
      'GET /d goes straight onto conn 3: no SYN, no waiting a round trip. req.reusedSocket is true, and the server’s count does not move.',
    line: 26,
    rows: [R1C, R2C, R3O],
    packets: [{ id: 'get-d', label: 'GET /d', row: 3, at: 'server', dir: 'out' }],
    agent: 'pool',
    focus: 'client',
    handshakes: 3,
    out: upto(4),
  },
  {
    title: '/e too',
    caption: 'And again for /e. Three requests through the pool, one handshake between them.',
    line: 27,
    rows: [R1C, R2C, R3O],
    packets: [{ id: 'get-e', label: 'GET /e', row: 3, at: 'server', dir: 'out' }],
    agent: 'pool',
    focus: 'client',
    handshakes: 3,
    out: upto(5),
  },
  {
    title: 'Five requests, three handshakes',
    caption:
      'Without keep-alive every request paid a handshake. With it, only the first one did. Over TLS each new connection also pays the TLS handshake, so reuse saves even more.',
    line: 28,
    rows: [R1C, R2C, R3I],
    packets: [],
    agent: 'pool',
    focus: 'server',
    handshakes: 3,
    out: upto(6),
  },
  {
    title: 'A new connection also starts slow',
    caption:
      'TCP does not trust a new path. It sends about 10 packets (roughly 14 KB), waits for ACKs, then doubles: slow start. A reused connection has already grown its window. Explained, not observed here.',
    rows: [R1C, R2C, { id: 3, state: 'open', label: 'conn 3 · window 10 → 20 → 40' }],
    packets: [
      { id: 'w1', label: '10 pkts', row: 3, at: 'lane', dir: 'out' },
    ],
    agent: 'pool',
    handshakes: 3,
    out: upto(6),
  },
  {
    title: 'One lost packet holds up the rest',
    caption:
      'TCP hands bytes over strictly in order. If packet 2 is lost, packet 3 may arrive but must wait for the resend. This is head-of-line blocking; HTTP/3 avoids it by leaving TCP.',
    rows: [R1C, R2C, { id: 3, state: 'open', label: 'conn 3 · in order only' }],
    packets: [
      { id: 'p2', label: '#2 lost', row: 3, at: 'client', dir: 'out', lost: true },
      { id: 'p3', label: '#3 waits', row: 3, at: 'server', dir: 'out', waiting: true },
    ],
    agent: 'pool',
    handshakes: 3,
    out: upto(6),
  },
  {
    title: 'destroy() closes the pool',
    caption:
      'pool.destroy() closes the idle socket so the process can exit. Rule of thumb: reuse connections, and remember that the first request to a new host is always the slow one.',
    line: 29,
    rows: [R1C, R2C, { id: 3, state: 'closed', label: 'conn 3 · closed' }],
    packets: [],
    agent: 'pool',
    focus: 'client',
    handshakes: 3,
    out: upto(6),
  },
]
