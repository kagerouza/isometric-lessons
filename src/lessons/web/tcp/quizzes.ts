/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-web.mjs, plain Node mode);
 * answers are the printed output, verbatim, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const http = require('node:http')

let opened = 0
const server = http.createServer((req, res) => {
  res.end()
})
server.on('connection', () => opened++)
server.listen(0, async () => {
  const { port } = server.address()
  const { keepAlive } = http.globalAgent
  console.log('keepAlive:', keepAlive)
  for (const path of ['/a', '/b', '/c']) {
    await new Promise((done) => {
      http.get({ port, path }, (res) => {
        res.resume().on('end', done)
      })
    })
  }
  console.log('handshakes:', opened)
  server.close()
  http.globalAgent.destroy()
})`,
    answer: 'keepAlive: true · handshakes: 1',
  },
  {
    code: `const http = require('node:http')

let opened = 0
const server = http.createServer((req, res) => {
  res.end()
})
server.on('connection', () => opened++)
const get = (port, agent) => new Promise((done) => {
  http.get({ port, agent }, (res) => {
    res.resume().on('end', done)
  })
})
server.listen(0, async () => {
  const { port } = server.address()
  const pool = new http.Agent({ keepAlive: true })
  const three = [1, 2, 3].map(() => get(port, pool))
  await Promise.all(three)
  console.log('after 3 at once:', opened)
  await get(port, pool)
  console.log('after 1 more:', opened)
  pool.destroy()
  server.close()
})`,
    answer: 'after 3 at once: 3 · after 1 more: 3',
  },
  {
    code: `const http = require('node:http')

let opened = 0
const server = http.createServer((req, res) => {
  res.end()
})
server.on('connection', () => opened++)
const get = (port, agent) => new Promise((done) => {
  http.get({ port, agent }, (res) => {
    res.resume().on('end', done)
  })
})
server.listen(0, async () => {
  const { port } = server.address()
  const pool = new http.Agent({
    keepAlive: true,
    maxSockets: 1,
  })
  const three = [1, 2, 3].map(() => get(port, pool))
  await Promise.all(three)
  console.log('handshakes:', opened)
  pool.destroy()
  server.close()
})`,
    answer: 'handshakes: 1',
  },
]
