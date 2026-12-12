import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node: `node scripts/check-web.mjs tls.js` (or check-web-lesson.mjs). The sample makes a fresh
 * self-signed certificate with openssl (Git for Windows, macOS and Linux all ship it) in its own folder, so every run
 * prints the same lines: the certificate's bytes change, but nothing printed depends on them.
 */
export const code = `const tls = require('node:tls')
const { execSync } = require('node:child_process')
const { readFileSync } = require('node:fs')

// A throwaway self-signed certificate for localhost
execSync('openssl req -x509 -newkey ec -nodes' +
  ' -pkeyopt ec_paramgen_curve:prime256v1' +
  ' -subj /CN=localhost -days 1' +
  ' -addext subjectAltName=DNS:localhost' +
  ' -keyout key.pem -out cert.pem',
  { stdio: 'ignore' })
const key = readFileSync('key.pem')
const cert = readFileSync('cert.pem')

const server = tls.createServer({ key, cert },
  (s) => s.end(\`hello over \${s.getProtocol()}\`))

server.listen(0, () => {
  const opts = { port: server.address().port,
    host: 'localhost' }
  // 1: trust only the usual certificate authorities
  tls.connect(opts).on('error', (err) => {
    console.log('no ca:', err.code)
    // 2: trust this certificate explicitly
    const trusted = { ...opts, ca: cert }
    const s = tls.connect(trusted, () => {
      console.log('authorized:', s.authorized)
      console.log('protocol:', s.getProtocol())
      console.log('cipher:', s.getCipher().name)
      const peer = s.getPeerCertificate()
      console.log('cert for:', peer.subject.CN)
    })
    s.on('data', (d) => console.log(\`data: \${d}\`))
    s.on('end', () => server.close())
  })
})`

export type Where = 'client' | 'lane' | 'server'

/** A handshake message or application data, drawn as a block that travels between the two sides. */
export interface Msg {
  id: string
  label: string
  at: Where
}

export interface Step extends BaseStep {
  /** Messages on the floor this step. */
  msgs: Msg[]
  /** What the client trusts: the bundled certificate authorities, or exactly what was passed as ca. */
  trust: string[]
  /** Both sides hold the session keys derived from the key exchange. */
  keys: boolean
  /** The server is up with its key and certificate. */
  serving: boolean
  /** Ids in focus this step (amber): message ids, 'cert', 'trust-ca', 'keys'. */
  focus: string[]
  /** The certificate check failed on the client. */
  rejected?: boolean
  /** The certificate check passed. */
  verified?: boolean
}

const CAS = ['system CAs']
const ONLY = ['ca: cert.pem']
const HELLO: Msg = { id: 'ch', label: 'ClientHello', at: 'lane' }
const FLIGHT = (at: Where): Msg[] => [
  { id: 'sh', label: 'ServerHello', at },
  { id: 'crt', label: 'Certificate', at },
  { id: 'fin', label: 'Finished', at },
]
const O = [
  'no ca: DEPTH_ZERO_SELF_SIGNED_CERT',
  'authorized: true',
  'protocol: TLSv1.3',
  'cipher: TLS_AES_256_GCM_SHA384',
  'cert for: localhost',
  'data: hello over TLSv1.3',
]
const upto = (n: number) => O.slice(0, n)
const DONE = { trust: ONLY, keys: true, serving: true, verified: true }

export const steps: Step[] = [
  {
    title: 'A certificate and its private key',
    caption:
      'openssl makes a key pair and a certificate: the public key, the name localhost, and a signature. Self-signed means the certificate vouches for itself; no authority signed it.',
    line: 6,
    msgs: [],
    trust: CAS,
    keys: false,
    serving: false,
    focus: ['cert'],
    out: [],
  },
  {
    title: 'The server holds both',
    caption:
      'tls.createServer gets the key and the certificate. The certificate is public and goes to every client. The key never leaves the server: it proves the server owns the certificate.',
    line: 15,
    msgs: [],
    trust: CAS,
    keys: false,
    serving: true,
    focus: ['cert'],
    out: [],
  },
  {
    title: 'ClientHello',
    caption:
      'The client opens with one message: the TLS versions and ciphers it supports, and in TLS 1.3 a key share already, a guess at the key exchange the server will pick.',
    line: 22,
    msgs: [HELLO],
    trust: CAS,
    keys: false,
    serving: true,
    focus: ['ch'],
    out: [],
  },
  {
    title: 'One flight back',
    caption:
      'The server answers with its own key share (ServerHello), its certificate, a signature made with its private key, and Finished. Both sides can now compute the same session keys; nobody sent them.',
    line: 22,
    msgs: FLIGHT('lane'),
    trust: CAS,
    keys: true,
    serving: true,
    focus: ['sh', 'crt', 'fin'],
    out: [],
  },
  {
    title: 'Who signed this certificate?',
    caption:
      'The client looks for the certificate’s issuer in what it trusts. The issuer is the certificate itself, and it is not on the list, so the client aborts with DEPTH_ZERO_SELF_SIGNED_CERT.',
    line: 23,
    msgs: FLIGHT('client'),
    trust: CAS,
    keys: false,
    serving: true,
    focus: ['crt', 'trust-ca'],
    rejected: true,
    out: upto(1),
  },
  {
    title: 'Trust this certificate explicitly',
    caption:
      'Passing ca replaces the trusted list for this connection: it now trusts exactly this one certificate and nothing else. A local development CA works the same way, just for a whole machine.',
    line: 25,
    msgs: [],
    trust: ONLY,
    keys: false,
    serving: true,
    focus: ['trust-ca'],
    out: upto(1),
  },
  {
    title: 'The same handshake now passes',
    caption:
      'Same ClientHello, same flight back. This time the issuer is on the client’s list and the signature checks out, so s.authorized is true.',
    line: 27,
    msgs: FLIGHT('client'),
    trust: ONLY,
    keys: true,
    serving: true,
    focus: ['crt'],
    verified: true,
    out: upto(2),
  },
  {
    title: 'TLS 1.3: one round trip',
    caption:
      'Because the key share went out in the very first message, TLS 1.3 needs one round trip before encrypted data can flow. TLS 1.2 needed two.',
    line: 28,
    msgs: [{ id: 'cfin', label: 'Finished', at: 'lane' }],
    ...DONE,
    focus: ['cfin'],
    out: upto(3),
  },
  {
    title: 'The cipher suite',
    caption:
      'TLS_AES_256_GCM_SHA384: data is encrypted and authenticated with AES-256 in GCM mode, and SHA-384 derives the keys. In TLS 1.3 the key exchange is always an ephemeral Diffie-Hellman.',
    line: 29,
    msgs: [],
    ...DONE,
    focus: ['keys'],
    out: upto(4),
  },
  {
    title: 'The name must match',
    caption:
      'Trusting the signer is not enough: the certificate must also name the host you asked for. Its subjectAltName says localhost, and so does host in the options.',
    line: 31,
    msgs: [],
    ...DONE,
    focus: ['cert'],
    out: upto(5),
  },
  {
    title: 'Encrypted data flows',
    caption:
      'The server writes hello over TLSv1.3. On the wire it is ciphertext sealed with the session keys; the client’s data event gets the plain text back.',
    line: 33,
    msgs: [{ id: 'data', label: 'app data', at: 'client' }],
    ...DONE,
    focus: ['data'],
    out: upto(6),
  },
  {
    title: 'Three things TLS gives you',
    caption:
      'Privacy (session keys nobody sent), integrity (GCM detects any change), and identity (a certificate chain to someone you trust, for the name you asked for).',
    msgs: [],
    ...DONE,
    focus: [],
    out: upto(6),
  },
]
