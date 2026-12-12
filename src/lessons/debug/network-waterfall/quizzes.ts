/**
 * Quiz code and answers: language-neutral. Each was run three times with scripts/check-web.mjs (the server prints
 * `open http://…` and the checker opens that page in headless Edge over HTTP/1.1); answers are the page's logged
 * lines without the `browser · ` prefix, joined with " · ".
 */
export const quizzes = [
  {
    code: `const http = require('node:http')
const wait = (ms) =>
  new Promise((ok) => setTimeout(ok, ms))

const page = \`<script>
const r = (n) => '~' + Math.round(n / 100) * 100
async function main() {
  await (await fetch('/report')).text()
  const [e] = performance.getEntriesByName(
    location.origin + '/report')
  const start = e.responseStart
  console.log('wait', r(start - e.requestStart))
  console.log('download', r(e.responseEnd - start))
  done()
}
main()
</script>\`

http.createServer(async (req, res) => {
  if (req.url === '/') return res.end(page)
  await wait(100)
  res.write('first row\\n')
  await wait(200)
  res.end('the rest')
}).listen(0, function () {
  const { port } = this.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'wait ~100 · download ~200',
  },
  {
    code: `const http = require('node:http')

const page = \`<script>
const r = (n) => '~' + Math.round(n / 100) * 100
const get = (url) =>
  fetch(url).then((res) => res.json())
const entry = (url) => performance
  .getEntriesByName(location.origin + url)[0]

async function load() {
  const config = await get('/config')
  const user = await get('/user')
  const posts = await get('/posts')
  return { config, user, posts }
}
load().then(() => {
  const t0 = entry('/config').startTime
  const urls = ['/config', '/user', '/posts']
  for (const url of urls) {
    const start = entry(url).startTime - t0
    console.log(url, 'starts', r(start))
  }
  done()
})
</script>\`

http.createServer((req, res) => {
  if (req.url === '/') return res.end(page)
  setTimeout(() => res.end('{}'), 100)
}).listen(0, function () {
  const { port } = this.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: '/config starts ~0 · /user starts ~100 · /posts starts ~200',
  },
  {
    code: `const http = require('node:http')

const page = \`<script>
const urls = Array.from({ length: 10 },
  (_, i) => '/thumb' + (i + 1))
const get = (url) =>
  fetch(url).then((res) => res.text())

Promise.all(urls.map(get)).then(() => {
  const queued = urls.filter((url) => {
    const [e] = performance.getEntriesByName(
      location.origin + url)
    return e.requestStart - e.startTime > 50
  })
  console.log('queued:', queued.length, 'of 10')
  done()
})
</script>\`

http.createServer((req, res) => {
  if (req.url === '/') return res.end(page)
  setTimeout(() => res.end('img'), 100)
}).listen(0, function () {
  const { port } = this.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'queued: 4 of 10',
  },
]
