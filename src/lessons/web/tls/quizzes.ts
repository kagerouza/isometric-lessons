/**
 * Quiz code and answers: language-neutral. Each was run in real Node with scripts/check-web.mjs; answers are the printed
 * output, lines joined with " · ". Each makes the same throwaway certificate as the lesson (needs openssl on PATH).
 */
export const quizzes = [
  {
    code: `const tls = require('node:tls')
const { execSync } = require('node:child_process')
const { readFileSync } = require('node:fs')
// the lesson's self-signed localhost certificate
execSync('openssl req -x509 -newkey ec -nodes' +
  ' -pkeyopt ec_paramgen_curve:prime256v1' +
  ' -subj /CN=localhost -days 1' +
  ' -addext subjectAltName=DNS:localhost' +
  ' -keyout key.pem -out cert.pem',
  { stdio: 'ignore' })
const key = readFileSync('key.pem')
const cert = readFileSync('cert.pem')

const server = tls.createServer({ key, cert },
  (s) => s.end('secret'))
server.listen(0, () => {
  const s = tls.connect({
    port: server.address().port,
    host: '127.0.0.1',
    ca: cert,
  })
  s.on('error', (err) => {
    console.log(err.code)
    server.close()
  })
})`,
    answer: 'ERR_TLS_CERT_ALTNAME_INVALID',
  },
  {
    code: `const tls = require('node:tls')
const { execSync } = require('node:child_process')
const { readFileSync } = require('node:fs')
// the lesson's self-signed localhost certificate
execSync('openssl req -x509 -newkey ec -nodes' +
  ' -pkeyopt ec_paramgen_curve:prime256v1' +
  ' -subj /CN=localhost -days 1' +
  ' -addext subjectAltName=DNS:localhost' +
  ' -keyout key.pem -out cert.pem',
  { stdio: 'ignore' })
const key = readFileSync('key.pem')
const cert = readFileSync('cert.pem')

const server = tls.createServer({ key, cert },
  (s) => s.end('secret'))
server.listen(0, () => {
  const s = tls.connect({
    port: server.address().port,
    host: 'localhost',
    rejectUnauthorized: false,
  }, () => {
    console.log(s.authorized)
    console.log(s.authorizationError)
  })
  s.on('data', (d) => console.log(\`\${d}\`))
  s.on('end', () => server.close())
})`,
    answer: 'false · DEPTH_ZERO_SELF_SIGNED_CERT · secret',
  },
  {
    code: `const tls = require('node:tls')
const { execSync } = require('node:child_process')
const { readFileSync } = require('node:fs')
// the lesson's self-signed localhost certificate
execSync('openssl req -x509 -newkey ec -nodes' +
  ' -pkeyopt ec_paramgen_curve:prime256v1' +
  ' -subj /CN=localhost -days 1' +
  ' -addext subjectAltName=DNS:localhost' +
  ' -keyout key.pem -out cert.pem',
  { stdio: 'ignore' })
const key = readFileSync('key.pem')
const cert = readFileSync('cert.pem')

const server = tls.createServer({ key, cert,
  ALPNProtocols: ['h2', 'http/1.1'] },
  (s) => s.end())
server.listen(0, () => {
  const s = tls.connect({
    port: server.address().port,
    host: 'localhost',
    ca: cert,
    maxVersion: 'TLSv1.2',
    ALPNProtocols: ['http/1.1', 'h2'],
  }, () => {
    console.log(s.getProtocol())
    console.log(s.alpnProtocol)
  })
  s.on('end', () => server.close())
  s.resume()
})`,
    answer: 'TLSv1.2 · h2',
  },
]
