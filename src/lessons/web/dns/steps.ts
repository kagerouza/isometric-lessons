import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-web.mjs dns.js`, plain Node mode). Output copied verbatim.
 * The sample is its own authoritative DNS server on 127.0.0.1 (a random UDP port) and a Resolver pointed at it.
 * Answer bytes: flags 0x8180 (response, no error) or 0x8183 (NXDOMAIN); the record is
 * name pointer c0 0c, type A 00 01, class IN 00 01, ttl 00 00 01 2c (300 s), length 00 04, then the address.
 */
export const code = `const dgram = require('node:dgram')
const { Resolver } = require('node:dns').promises
const zone = { 'shop.test': [10, 0, 0, 7] }
let asked = 0
const server = dgram.createSocket('udp4')
server.on('message', (q, from) => {
  asked++
  const end = q.indexOf(0, 12) + 5
  const name = q.toString('latin1', 13, end - 5)
    .replace(/[\\x00-\\x1f]/g, '.')
  const ip = zone[name]
  const res = Buffer.from(q.subarray(0, end))
  res.writeUInt16BE(ip ? 0x8180 : 0x8183, 2)
  res.writeUInt32BE(ip ? 1 << 16 : 0, 6)
  const rr = [192, 12, 0, 1, 0, 1, 0, 0, 1, 44, 0, 4]
  const body = Buffer.from(ip ? [...rr, ...ip] : [])
  server.send(Buffer.concat([res, body]), from.port)
})

server.bind(0, '127.0.0.1', async () => {
  const { port } = server.address()
  const r = new Resolver()
  r.setServers([\`127.0.0.1:\${port}\`])
  const cache = new Map()
  const ask = (n) => r.resolve4(n, { ttl: true })
    .then(([a]) => \`\${a.address} ttl \${a.ttl}\`)
    .catch((err) => err.code)
  const names = ['shop.test', 'shop.test', 'x.test']
  for (const name of names) {
    const hit = cache.has(name) ? ' (cache)' : ''
    if (!hit) cache.set(name, ask(name))
    const ans = await cache.get(name)
    console.log(name, '→', ans + hit)
  }
  console.log('server asked', asked, 'times')
  server.close()
})`

export interface Packet {
  id: string
  label: string
  at: 'client' | 'lane' | 'server'
  dir: 'out' | 'back'
  /** An error answer (NXDOMAIN): drawn coral. */
  bad?: boolean
}

export interface Step extends BaseStep {
  packets: Packet[]
  focus?: 'client' | 'server'
  /** Names in the client's cache. */
  cache: string[]
  /** The cache entry just read (lit green). */
  hit?: string
  /** The zone row the server is looking at: found (green) or missing (coral ring). */
  zone?: 'found' | 'missing'
  asked: number
}

const L = [
  'shop.test → 10.0.0.7 ttl 300',
  'shop.test → 10.0.0.7 ttl 300 (cache)',
  'x.test → ENOTFOUND',
  'server asked 2 times',
]
const upto = (n: number) => L.slice(0, n)

export const steps: Step[] = [
  {
    title: 'A tiny DNS server',
    caption:
      'The sample runs its own DNS server over UDP. Its zone knows one name: shop.test is 10.0.0.7. It is authoritative for that name: it does not ask anyone else.',
    line: 3,
    packets: [],
    focus: 'server',
    cache: [],
    asked: 0,
    out: [],
  },
  {
    title: 'Point a resolver at it',
    caption:
      'Normally your machine asks a recursive resolver, which walks root → .test → the authoritative server for you. Here the Resolver goes straight to 127.0.0.1 on our port.',
    line: 23,
    packets: [],
    focus: 'client',
    cache: [],
    asked: 0,
    out: [],
  },
  {
    title: 'First lookup: the cache is empty',
    caption:
      'shop.test is not in the cache, so the client sends a question: one small UDP datagram asking for the A record (an IPv4 address) of shop.test.',
    line: 31,
    packets: [{ id: 'q1', label: 'shop.test?', at: 'lane', dir: 'out' }],
    focus: 'client',
    cache: [],
    asked: 0,
    out: [],
  },
  {
    title: 'The question arrives as bytes',
    caption:
      'A 12-byte header, then the name as length-prefixed labels: 4 shop 4 test 0. The server counts the query and turns the labels back into shop.test.',
    line: 9,
    packets: [{ id: 'q1', label: 'shop.test?', at: 'server', dir: 'out' }],
    focus: 'server',
    cache: [],
    asked: 1,
    out: [],
  },
  {
    title: 'Found in the zone',
    caption: 'zone["shop.test"] is [10, 0, 0, 7]. The server will answer with a record instead of an error.',
    line: 11,
    packets: [{ id: 'q1', label: 'shop.test?', at: 'server', dir: 'out' }],
    focus: 'server',
    zone: 'found',
    cache: [],
    asked: 1,
    out: [],
  },
  {
    title: 'The answer carries a TTL',
    caption:
      'The reply copies the question and adds one A record: type, class, a TTL of 300 seconds (bytes 0 0 1 44) and the 4-byte address. TTL says how long anyone may cache it.',
    line: 15,
    packets: [{ id: 'a1', label: '10.0.0.7', at: 'client', dir: 'back' }],
    focus: 'client',
    zone: 'found',
    cache: [],
    asked: 1,
    out: [],
  },
  {
    title: 'Printed, and cached',
    caption:
      'The client prints the address and its TTL and keeps the answer in its cache. Browsers, the OS and every resolver on the way do the same, each up to the TTL.',
    line: 33,
    packets: [],
    focus: 'client',
    cache: ['shop.test'],
    asked: 1,
    out: upto(1),
  },
  {
    title: 'Second lookup: no packet at all',
    caption:
      'shop.test is cached, so nothing goes on the network. The answer is instant, and the server never hears about it. This is why the second visit to a site skips DNS.',
    line: 30,
    packets: [],
    focus: 'client',
    cache: ['shop.test'],
    hit: 'shop.test',
    asked: 1,
    out: upto(2),
  },
  {
    title: 'x.test: ask again',
    caption: 'x.test is not cached, so a new question goes out. The server counts its second query.',
    line: 31,
    packets: [{ id: 'q2', label: 'x.test?', at: 'server', dir: 'out' }],
    focus: 'server',
    cache: ['shop.test'],
    asked: 2,
    out: upto(2),
  },
  {
    title: 'Not in the zone: NXDOMAIN',
    caption:
      'The zone has no x.test. The server answers with no records and response code 3, NXDOMAIN: “this name does not exist”. That is a real answer, not a timeout.',
    line: 13,
    packets: [{ id: 'a2', label: 'NXDOMAIN', at: 'client', dir: 'back', bad: true }],
    focus: 'client',
    zone: 'missing',
    cache: ['shop.test'],
    asked: 2,
    out: upto(2),
  },
  {
    title: 'Node calls it ENOTFOUND',
    caption:
      'resolve4 rejects with code ENOTFOUND. The sample does not cache the failure; real resolvers do cache NXDOMAIN, for a time the zone sets.',
    line: 33,
    packets: [],
    focus: 'client',
    cache: ['shop.test'],
    asked: 2,
    out: upto(3),
  },
  {
    title: 'Three lookups, two questions',
    caption:
      'The server answered twice for three lookups. Every layer of caching works this way: until the TTL runs out, the next lookup costs nothing and the server never sees it.',
    line: 35,
    packets: [],
    cache: ['shop.test'],
    asked: 2,
    out: upto(4),
  },
]
