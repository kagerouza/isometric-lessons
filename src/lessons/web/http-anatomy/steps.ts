import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node: `node scripts/check-web.mjs http-anatomy.js` (or check-web-lesson.mjs). Output copied
 * verbatim. The sample speaks HTTP/1.1 by hand over a plain TCP socket (node:net), so every byte is visible.
 */
export const code = `const net = require('node:net')
const show = (who, buf) => {
  const text = String(buf).replace(/\\r\\n$/, '')
  for (const line of text.split('\\r\\n'))
    console.log(who, '|', line || '(blank)')
}

const server = net.createServer((sock) => {
  sock.once('data', (buf) => {
    show('req', buf)
    sock.end('HTTP/1.1 201 Created\\r\\n' +
      'Content-Type: text/plain\\r\\n' +
      'Transfer-Encoding: chunked\\r\\n' +
      '\\r\\n' +
      '5\\r\\nsaved\\r\\n' +
      '6\\r\\n notes\\r\\n' +
      '0\\r\\n\\r\\n')
  })
})

server.listen(0, () => {
  const sock = net.connect(server.address().port)
  sock.write('POST /notes HTTP/1.1\\r\\n' +
    'Host: localhost\\r\\n' +
    'Content-Length: 5\\r\\n' +
    '\\r\\n' +
    'hello')
  let raw = ''
  sock.on('data', (d) => (raw += d))
  sock.on('end', () => {
    show('res', raw)
    server.close()
  })
})`

export type Side = 'client' | 'server'

/** One line of an HTTP message, drawn as a thin plate. */
export interface Line {
  id: string
  text: string
}

export interface Step extends BaseStep {
  /** Lines sitting on the client's side, top to bottom. */
  client: Line[]
  /** Lines sitting on the server's side, top to bottom. */
  server: Line[]
  /** The line(s) this step adds or reads (amber). */
  focus: string[]
  /** A message is crossing the network this step. */
  sending?: 'request' | 'response'
  /** The response has been read by the client (green). */
  delivered?: boolean
  /** A short note on the front row under one side. */
  note?: { side: Side; text: string }
}

const R1 = { id: 'r1', text: 'POST /notes HTTP/1.1' }
const R2 = { id: 'r2', text: 'Host: localhost' }
const R3 = { id: 'r3', text: 'Content-Length: 5' }
const R4 = { id: 'r4', text: '(blank line)' }
const R5 = { id: 'r5', text: 'hello' }
const REQ = [R1, R2, R3, R4, R5]

const S1 = { id: 's1', text: 'HTTP/1.1 201 Created' }
const S2 = { id: 's2', text: 'Content-Type: text/plain' }
const S3 = { id: 's3', text: 'Transfer-Encoding: chunked' }
const S4 = { id: 's4', text: '(blank line)' }
const S5 = { id: 's5', text: '5 → saved' }
const S6 = { id: 's6', text: '6 → " notes"' }
const S7 = { id: 's7', text: '0 → (blank line)' }
const RES = [S1, S2, S3, S4, S5, S6, S7]

const REQ_OUT = [
  'req | POST /notes HTTP/1.1',
  'req | Host: localhost',
  'req | Content-Length: 5',
  'req | (blank)',
  'req | hello',
]
const RES_OUT = [
  'res | HTTP/1.1 201 Created',
  'res | Content-Type: text/plain',
  'res | Transfer-Encoding: chunked',
  'res | (blank)',
  'res | 5',
  'res | saved',
  'res | 6',
  'res |  notes',
  'res | 0',
  'res | (blank)',
]

export const steps: Step[] = [
  {
    title: 'HTTP is text on a TCP socket',
    caption:
      'No http module here: node:net gives a raw TCP connection, and both sides write HTTP by hand. Every line ends in \\r\\n (CRLF). That is all HTTP/1.1 is on the wire.',
    line: 1,
    client: [],
    server: [],
    focus: [],
    note: { side: 'client', text: 'net: raw bytes, no parsing' },
    out: [],
  },
  {
    title: 'The request line',
    caption:
      'The first line says what to do: a method (POST), a path (/notes) and the protocol version. The server reads up to the first CRLF to learn all three.',
    line: 23,
    client: [R1],
    server: [],
    focus: ['r1'],
    note: { side: 'client', text: 'method · path · version' },
    out: [],
  },
  {
    title: 'Headers, one per line',
    caption:
      'Each header is a name, a colon and a value. Host is required in HTTP/1.1: one server can host many sites. Content-Length says how big the body will be.',
    line: 25,
    client: [R1, R2, R3],
    server: [],
    focus: ['r2', 'r3'],
    note: { side: 'client', text: 'name: value' },
    out: [],
  },
  {
    title: 'A blank line ends the headers',
    caption:
      'An empty line, so two CRLFs in a row, is how the receiver knows the headers are over. Everything after it is the body.',
    line: 26,
    client: [R1, R2, R3, R4],
    server: [],
    focus: ['r4'],
    note: { side: 'client', text: '\\r\\n\\r\\n = end of headers' },
    out: [],
  },
  {
    title: 'The body: exactly 5 bytes',
    caption:
      'hello has no CRLF after it. The server does not look for one: Content-Length: 5 told it to read exactly five bytes and stop.',
    line: 27,
    client: REQ,
    server: [],
    focus: ['r5'],
    note: { side: 'client', text: 'Content-Length: 5 → 5 bytes' },
    out: [],
  },
  {
    title: 'The server sees the same text',
    caption:
      'The bytes cross the connection unchanged. The server splits them on CRLF and prints each line: request line, two headers, the blank line, the body.',
    line: 10,
    client: [],
    server: REQ,
    focus: [],
    sending: 'request',
    note: { side: 'server', text: 'split on \\r\\n' },
    out: REQ_OUT,
  },
  {
    title: 'The status line',
    caption:
      'A response starts the same way, with one line: the version, a status code and a reason phrase. 201 means a new resource was created.',
    line: 11,
    client: [],
    server: [S1],
    focus: ['s1'],
    note: { side: 'server', text: 'version · code · reason' },
    out: REQ_OUT,
  },
  {
    title: 'No length up front: chunked',
    caption:
      'Instead of Content-Length, the server says Transfer-Encoding: chunked. It can start sending before it knows the total size, which is how streamed responses work.',
    line: 13,
    client: [],
    server: [S1, S2, S3],
    focus: ['s3'],
    note: { side: 'server', text: 'length arrives per chunk' },
    out: REQ_OUT,
  },
  {
    title: 'Blank line, then the first chunk',
    caption:
      'After the blank line comes the body in chunks. Each chunk is its size in hex on one line, then that many bytes: 5, then saved.',
    line: 15,
    client: [],
    server: [S1, S2, S3, S4, S5],
    focus: ['s4', 's5'],
    note: { side: 'server', text: 'size (hex) · CRLF · bytes' },
    out: REQ_OUT,
  },
  {
    title: 'A second chunk',
    caption:
      '6, then six bytes: a space and notes. Sizes are hexadecimal, so a chunk of 26 bytes would start with 1a.',
    line: 16,
    client: [],
    server: [S1, S2, S3, S4, S5, S6],
    focus: ['s6'],
    note: { side: 'server', text: '" notes" = 6 bytes' },
    out: REQ_OUT,
  },
  {
    title: 'A zero-size chunk ends the body',
    caption:
      'A chunk of size 0, followed by a blank line, means the body is complete. Without it, the client could not tell a finished response from a slow one.',
    line: 17,
    client: [],
    server: RES,
    focus: ['s7'],
    note: { side: 'server', text: 'body = "saved notes"' },
    out: REQ_OUT,
  },
  {
    title: 'The client reads the raw response',
    caption:
      'The client prints exactly what arrived, line by line: the status line, headers, a blank line, then size, data, size, data, 0 and a final blank line.',
    line: 31,
    client: RES,
    server: [],
    focus: [],
    sending: 'response',
    delivered: true,
    note: { side: 'client', text: 'raw: sizes and data interleaved' },
    out: [...REQ_OUT, ...RES_OUT],
  },
  {
    title: 'What node:http does for you',
    caption:
      'The http module does this parsing: it reads the start line and headers, honours Content-Length or chunked framing, and hands you a body of saved notes. On the wire it is still these lines.',
    client: RES,
    server: [],
    focus: [],
    delivered: true,
    note: { side: 'client', text: 'parsed body: "saved notes"' },
    out: [...REQ_OUT, ...RES_OUT],
  },
]
