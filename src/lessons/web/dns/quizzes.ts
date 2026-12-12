/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-web.mjs, plain Node mode);
 * answers are the printed output, verbatim, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const dns = require('node:dns').promises

async function main() {
  const a = await dns.lookup('127.0.0.1')
  const b = await dns.lookup('::1')
  console.log(a.address, a.family)
  console.log(b.address, b.family)
}
main()`,
    answer: '127.0.0.1 4 · ::1 6',
  },
  {
    code: `const cache = new Map()
let now = 0

function lookup(name) {
  const hit = cache.get(name)
  if (hit && hit.expires > now) return 'hit'
  cache.set(name, { expires: now + 300 }) // ttl 300
  return 'miss'
}

const seen = []
for (const t of [0, 100, 299, 300, 450]) {
  now = t
  seen.push(lookup('shop.test'))
}
console.log(seen.join(' '))`,
    answer: 'miss hit hit miss hit',
  },
  {
    code: `const dgram = require('node:dgram')
const { Resolver } = require('node:dns').promises

const free = dgram.createSocket('udp4')
free.bind(0, '127.0.0.1', async () => {
  const { port } = free.address()
  free.close() // nobody listens on this port now
  const r = new Resolver({ timeout: 200, tries: 1 })
  r.setServers([\`127.0.0.1:\${port}\`])
  try {
    await r.resolve4('shop.test')
  } catch (err) {
    console.log(err.code)
  }
})`,
    answer: 'ECONNREFUSED',
  },
]
