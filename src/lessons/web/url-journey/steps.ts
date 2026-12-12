import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-web.mjs url-journey.js`, plain Node mode). Output copied verbatim.
 * family: 4 asks for one IPv4 lookup; without it Node 20 looks up both IPv6 and IPv4 and emits 'lookup' twice.
 * The TCP packets (SYN, SYN-ACK, ACK) are not visible from Node: the scene explains what happens before 'connect'.
 */
export const code = `const http = require('node:http')

const server = http.createServer((req, res) => {
  console.log('4 server: got', req.method, req.url)
  res.setHeader('content-type', 'text/html')
  res.end('<h1>hi</h1>')
})

server.listen(0, () => {
  const { port } = server.address()
  const url = { host: 'localhost', port, family: 4 }
  const req = http.get(url)
  req.on('socket', (socket) => {
    socket.on('lookup', (err, address) => {
      console.log('1 dns: localhost →', address)
    })
    socket.on('connect', () => {
      console.log('2 tcp: connected')
    })
  })
  req.on('finish', () => {
    console.log('3 http: sent')
  })
  req.on('response', (res) => {
    const type = res.headers['content-type']
    console.log('5 http:', res.statusCode, type)
    let body = ''
    res.on('data', (chunk) => (body += chunk))
    res.on('end', () => {
      console.log('6 body:', body)
      server.close()
    })
  })
})`

/** The four stages every request goes through. */
export type StageId = 'dns' | 'tcp' | 'tls' | 'http'
/** idle: not reached yet; now: happening this step; done: finished; skip: not needed for this URL. */
export type StageState = 'idle' | 'now' | 'done' | 'skip'

export interface Packet {
  /** Stable id, so a packet flies between spots instead of reappearing. */
  id: string
  label: string
  /** Where the packet is drawn: near the client, mid-lane, near the server, or at the resolver. */
  at: 'client' | 'lane' | 'server' | 'resolver'
  /** Direction it travels this step: toward the server (or resolver), or back toward the client. */
  dir: 'out' | 'back'
}

export interface Step extends BaseStep {
  stages: Record<StageId, StageState>
  packets: Packet[]
  /** The box doing the work this step. */
  focus?: 'client' | 'server' | 'resolver'
  /** Round trips made so far, shown on the front plate. */
  trips: number
}

const L = [
  '1 dns: localhost → 127.0.0.1',
  '2 tcp: connected',
  '3 http: sent',
  '4 server: got GET /',
  '5 http: 200 text/html',
  '6 body: <h1>hi</h1>',
]
const upto = (n: number) => L.slice(0, n)
const S = (dns: StageState, tcp: StageState, tls: StageState, http: StageState) => ({ dns, tcp, tls, http })

export const steps: Step[] = [
  {
    title: 'One call, four trips',
    caption:
      'http.get looks like one call. Before the server sees anything, the client has to find an address, open a connection and, for https, agree on keys. Then it can send the request.',
    line: 12,
    stages: S('idle', 'idle', 'idle', 'idle'),
    packets: [],
    focus: 'client',
    trips: 0,
    out: [],
  },
  {
    title: 'DNS: ask for the address',
    caption:
      'A name is useless to the network; it needs an IP address. The client asks a resolver “what is localhost?”. family: 4 asks for IPv4 only, so there is one lookup.',
    line: 14,
    stages: S('now', 'idle', 'idle', 'idle'),
    packets: [{ id: 'q', label: 'localhost?', at: 'resolver', dir: 'out' }],
    focus: 'resolver',
    trips: 0,
    out: [],
  },
  {
    title: 'DNS: the answer comes back',
    caption:
      'The answer is 127.0.0.1. That is one round trip before any connection exists. For localhost the machine answers itself; on the internet it can take several hops.',
    line: 15,
    stages: S('done', 'idle', 'idle', 'idle'),
    packets: [{ id: 'a', label: '127.0.0.1', at: 'client', dir: 'back' }],
    focus: 'client',
    trips: 1,
    out: upto(1),
  },
  {
    title: 'TCP: SYN',
    caption:
      'Now the client opens a TCP connection to 127.0.0.1 on the server’s port. Its first packet carries no data, just SYN: “I want to talk, here is my starting sequence number.”',
    line: 17,
    stages: S('done', 'now', 'idle', 'idle'),
    packets: [{ id: 'syn', label: 'SYN', at: 'server', dir: 'out' }],
    focus: 'server',
    trips: 1,
    out: upto(1),
  },
  {
    title: 'TCP: SYN-ACK, then ACK',
    caption:
      'The server answers SYN-ACK, and the client sends ACK. Only now does Node fire connect. A whole round trip has passed and not one byte of your request has moved.',
    line: 18,
    stages: S('done', 'done', 'idle', 'idle'),
    packets: [{ id: 'synack', label: 'SYN-ACK', at: 'client', dir: 'back' }],
    focus: 'client',
    trips: 2,
    out: upto(2),
  },
  {
    title: 'TLS: skipped for http://',
    caption:
      'This URL is plain http, so there is no TLS. With https the client and server would now trade certificates and keys: one more round trip in TLS 1.3, two in TLS 1.2.',
    line: 11,
    stages: S('done', 'done', 'skip', 'idle'),
    packets: [],
    trips: 2,
    out: upto(2),
  },
  {
    title: 'HTTP: the request goes out',
    caption:
      'At last the request itself: GET / plus headers, written into the open connection. finish means Node has handed every byte to the operating system.',
    line: 22,
    stages: S('done', 'done', 'skip', 'now'),
    packets: [{ id: 'get', label: 'GET /', at: 'lane', dir: 'out' }],
    focus: 'client',
    trips: 2,
    out: upto(3),
  },
  {
    title: 'The server finally sees it',
    caption:
      'The request handler runs. Everything before this line happened in the network stack and in Node’s client; the server code knows nothing about DNS or handshakes.',
    line: 4,
    stages: S('done', 'done', 'skip', 'now'),
    packets: [{ id: 'get', label: 'GET /', at: 'server', dir: 'out' }],
    focus: 'server',
    trips: 2,
    out: upto(4),
  },
  {
    title: 'The response comes back',
    caption:
      'The status line and headers arrive first: 200 and text/html. response fires as soon as they are parsed, before the body has been read.',
    line: 26,
    stages: S('done', 'done', 'skip', 'now'),
    packets: [{ id: 'res', label: '200 OK', at: 'client', dir: 'back' }],
    focus: 'client',
    trips: 3,
    out: upto(5),
  },
  {
    title: 'The body, then end',
    caption: 'The body streams in as data chunks; end says there is no more. This one fits in a single chunk: <h1>hi</h1>.',
    line: 30,
    stages: S('done', 'done', 'skip', 'done'),
    packets: [{ id: 'body', label: '<h1>hi</h1>', at: 'client', dir: 'back' }],
    focus: 'client',
    trips: 3,
    out: upto(6),
  },
  {
    title: 'Count the round trips',
    caption:
      'Three round trips before the first byte of the page: DNS, TCP, HTTP. Over https it is four. On a 50 ms network the https case waits 200 ms for the first byte, however fast the server is.',
    stages: S('done', 'done', 'skip', 'done'),
    packets: [],
    trips: 3,
    out: upto(6),
  },
]
