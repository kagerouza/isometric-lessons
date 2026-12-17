import type { BaseStep } from '../../../components/LessonPlayer'
import type { ShadeName } from '../../../iso'

// Verified with Node 26.15 (node http-request.js, run 20+ times: same output every time).
// The port changes every run (listen(0)), so the sample never prints it.
export const code = `const http = require('http');
const agent = new http.Agent({ keepAlive: true });
let n = 0;

const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => { body += chunk; });
  req.on('end', () => {
    console.log(\`request \${req.url}: \${body}\`);
    res.writeHead(200);
    res.write(\`got \${body} \`);
    res.end(\`on s\${req.socket.id}\`);
  });
});
server.on('connection', (socket) => {
  socket.id = ++n;
  console.log(\`connection s\${socket.id}\`);
});
server.listen(0, async () => {
  console.log(await post('/a', 'hi'));
  console.log(await post('/b', 'yo'));
  agent.destroy();
  server.close(() => console.log('server closed'));
});

function post(path, data) {
  const { port } = server.address();
  const opts = { port, path, agent, method: 'POST' };
  return new Promise((done) => {
    http.request(opts, async (res) => {
      let text = '';
      for await (const chunk of res) text += chunk;
      done(\`response \${res.statusCode}: \${text}\`);
    }).end(data);
  });
}`

export type Zone = 'client' | 'socket' | 'server' | 'pool' | 'handler'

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
  /** Pads lit this step. */
  focus?: Zone[]
  /** Bytes or a call travelling between zones. */
  arrow?: { from: Zone; to: Zone; tone: ShadeName }
  /** A handle (the listening server) keeps the event loop turning. */
  loop: boolean
}

const L1 = 'connection s1'
const L2 = 'request /a: hi'
const L3 = 'response 200: got hi on s1'
const L4 = 'request /b: yo'
const L5 = 'response 200: got yo on s1'
const L6 = 'server closed'

const created: Plate = { id: 'srv', label: 'server', tone: 'neutral' }
const listening: Plate = { id: 'srv', label: 'listening', tone: 'webapi' }
const parser: Plate = { id: 'parser', label: 'parser s1', tone: 'neutral' }
const parsing: Plate = { ...parser, tone: 'stack', active: true }
const s1: Plate = { id: 's1', label: 'socket s1', tone: 'webapi' }
const s1Free: Plate = { id: 's1', label: 's1 free', tone: 'macro' }

export const steps: Step[] = [
  {
    title: 'An agent with keep-alive',
    caption:
      'The client side of http hands out sockets through an Agent. keepAlive: true means a socket that finishes a request goes back to a pool for the next one instead of closing.',
    line: 2,
    zones: {},
    focus: ['pool'],
    loop: false,
    out: [],
  },
  {
    title: 'createServer',
    caption:
      'createServer makes a server and adds your function as its \'request\' listener. Nothing is listening yet, so nothing keeps the process alive.',
    line: 5,
    zones: { server: [created] },
    focus: ['server'],
    loop: false,
    out: [],
  },
  {
    title: 'listen(0): the OS picks a port',
    caption:
      'Port 0 asks the OS for any free port. The listening socket is an OS handle, and while it is open the event loop keeps turning. The port changes every run, so the sample never prints it.',
    line: 19,
    zones: { server: [{ ...listening, active: true }] },
    focus: ['server'],
    loop: true,
    out: [],
  },
  {
    title: "post('/a'): no free socket",
    caption:
      'http.request asks the agent for a socket to this host and port. The pool is empty, so the agent asks the OS to open a new TCP connection.',
    line: 30,
    zones: { client: [{ id: 'post-a', label: 'POST /a', tone: 'stack', active: true }], server: [listening] },
    focus: ['client', 'pool'],
    arrow: { from: 'client', to: 'socket', tone: 'webapi' },
    loop: true,
    out: [],
  },
  {
    title: "'connection' fires once",
    caption:
      "The OS accepts the connection and the server emits 'connection' with the new socket. We tag it s1. This fires once per TCP socket, not once per request.",
    line: 17,
    zones: {
      client: [{ id: 'post-a', label: 'POST /a', tone: 'macro' }],
      socket: [{ ...s1, from: 'client' }],
      server: [listening, { id: 'conn', label: "'connection'", tone: 'stack', active: true }],
    },
    focus: ['socket', 'server'],
    loop: true,
    out: [L1],
  },
  {
    title: 'The request goes out as bytes',
    caption:
      '.end(data) writes the request line, the headers and the body "hi" into the socket. To TCP it is one stream of bytes. The server gives the socket its own HTTP parser.',
    line: 34,
    zones: {
      client: [{ id: 'post-a', label: 'POST /a', tone: 'macro' }],
      socket: [s1, { id: 'bytes-a', label: 'POST /a hi', tone: 'macro', from: 'client' }],
      server: [listening, parser],
    },
    focus: ['socket'],
    arrow: { from: 'client', to: 'server', tone: 'macro' },
    loop: true,
    out: [L1],
  },
  {
    title: "The parser emits 'request'",
    caption:
      "The parser reads the request line and headers, builds req and res, and emits 'request', which calls your handler. The body is not read yet: req is a Readable stream.",
    line: 5,
    zones: {
      client: [{ id: 'post-a', label: 'POST /a', tone: 'macro' }],
      socket: [s1, { id: 'bytes-a', label: 'body: hi', tone: 'macro' }],
      server: [listening, parsing],
      handler: [
        { id: 'req-a', label: 'req Readable', tone: 'macro', from: 'server' },
        { id: 'res-a', label: 'res Writable', tone: 'neutral', from: 'server' },
      ],
    },
    focus: ['server', 'handler'],
    loop: true,
    out: [L1],
  },
  {
    title: "The body arrives as 'data'",
    caption:
      "The parser pushes the body bytes into req, and each push is a 'data' event with a Buffer chunk. A large body comes in many chunks; this one fits in one.",
    line: 7,
    zones: {
      client: [{ id: 'post-a', label: 'POST /a', tone: 'macro' }],
      socket: [s1],
      server: [listening, parser],
      handler: [
        { id: 'req-a', label: 'req Readable', tone: 'stack', active: true },
        { id: 'res-a', label: 'res Writable', tone: 'neutral' },
        { id: 'chunk-a', label: "data 'hi'", tone: 'micro', from: 'socket' },
      ],
    },
    focus: ['handler'],
    arrow: { from: 'socket', to: 'handler', tone: 'micro' },
    loop: true,
    out: [L1],
  },
  {
    title: "'end': the body is complete",
    caption:
      "When the request's bytes are all parsed, req emits 'end'. Only now is body whole, so this is where the handler logs it and starts the response.",
    line: 9,
    zones: {
      client: [{ id: 'post-a', label: 'POST /a', tone: 'macro' }],
      socket: [s1],
      server: [listening, parser],
      handler: [
        { id: 'req-a', label: 'req ended', tone: 'micro' },
        { id: 'res-a', label: 'res Writable', tone: 'neutral' },
      ],
    },
    focus: ['handler'],
    loop: true,
    out: [L1, L2],
  },
  {
    title: 'writeHead, then write',
    caption:
      'writeHead(200) only records the status. The status line and headers go out with the first write. There is no Content-Length, so Node sends the body in chunked encoding.',
    line: 11,
    zones: {
      client: [{ id: 'post-a', label: 'POST /a', tone: 'macro' }],
      socket: [s1, { id: 'bytes-a2', label: '200 got hi', tone: 'macro', from: 'handler' }],
      server: [listening, parser],
      handler: [
        { id: 'req-a', label: 'req ended', tone: 'micro' },
        { id: 'res-a', label: 'res.write', tone: 'stack', active: true },
      ],
    },
    focus: ['handler', 'socket'],
    arrow: { from: 'server', to: 'client', tone: 'macro' },
    loop: true,
    out: [L1, L2],
  },
  {
    title: 'res.end finishes the response',
    caption:
      'end writes the last chunk and the terminating marker. res is finished, but the server does not close s1: the client asked for keep-alive, so the connection stays open.',
    line: 12,
    zones: {
      client: [{ id: 'post-a', label: 'POST /a', tone: 'macro' }],
      socket: [s1, { id: 'bytes-a2', label: 'on s1 + end', tone: 'macro' }],
      server: [listening, parser],
      handler: [
        { id: 'req-a', label: 'req ended', tone: 'micro' },
        { id: 'res-a', label: 'res ended', tone: 'micro' },
      ],
    },
    focus: ['handler', 'socket'],
    loop: true,
    out: [L1, L2],
  },
  {
    title: 'The client reads res; s1 goes free',
    caption:
      "On the client, res is a Readable too: for await collects its chunks and the promise resolves. When the response ended, the agent put s1 back in its free pool instead of closing it.",
    line: 33,
    zones: {
      client: [{ id: 'res-a-in', label: 'res 200', tone: 'stack', active: true, from: 'socket' }],
      pool: [{ ...s1Free }],
      server: [listening, parser],
    },
    focus: ['client', 'pool'],
    loop: true,
    out: [L1, L2, L3],
  },
  {
    title: "post('/b') reuses s1",
    caption:
      "The second request finds s1 in the pool and takes it. No new TCP connection, so 'connection' does not fire and there is no s2.",
    line: 21,
    zones: {
      client: [{ id: 'post-b', label: 'POST /b', tone: 'stack', active: true }],
      socket: [s1, { id: 'bytes-b', label: 'POST /b yo', tone: 'macro', from: 'client' }],
      server: [listening, parser],
    },
    focus: ['pool', 'socket'],
    arrow: { from: 'pool', to: 'socket', tone: 'macro' },
    loop: true,
    out: [L1, L2, L3],
  },
  {
    title: 'Same socket, new req and res',
    caption:
      "The parser on s1 emits 'request' again with a fresh req and res. Its 'data' and 'end' run as before, and the response says it came over s1.",
    line: 9,
    zones: {
      client: [{ id: 'post-b', label: 'POST /b', tone: 'macro' }],
      socket: [s1],
      server: [listening, parser],
      handler: [
        { id: 'req-b', label: 'req ended', tone: 'micro', from: 'server' },
        { id: 'res-b', label: 'res.write', tone: 'stack', active: true, from: 'server' },
      ],
    },
    focus: ['handler'],
    loop: true,
    out: [L1, L2, L3, L4],
  },
  {
    title: 'Second response, s1 free again',
    caption: 'The client collects the second response, and s1 goes back to the pool, ready for a third request that never comes.',
    line: 21,
    zones: {
      client: [{ id: 'res-b-in', label: 'res 200', tone: 'stack', active: true, from: 'socket' }],
      pool: [{ ...s1Free }],
      server: [listening, parser],
    },
    focus: ['client', 'pool'],
    loop: true,
    out: [L1, L2, L3, L4, L5],
  },
  {
    title: 'Close both ends, then exit',
    caption:
      "agent.destroy() closes the idle s1, and server.close() stops listening; its callback logs. With no server and no sockets left, the loop has nothing to wait for and the script exits.",
    line: 23,
    zones: {},
    focus: ['server'],
    loop: false,
    out: [L1, L2, L3, L4, L5, L6],
  },
]
