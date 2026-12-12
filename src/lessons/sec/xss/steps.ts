import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-web-lesson.mjs src/lessons/sec/xss`: a Node server on 127.0.0.1 opened in headless
 * Edge (Chromium). Output copied verbatim; identical over repeated runs. The strict page loads in an iframe at the
 * end of the first page, so its cookie (HttpOnly) replaces the first one only after the first page's scripts ran.
 * The nonce script reports CSP violations itself because the checker prints the page console, not the browser's
 * own CSP warnings.
 */
export const code = `const http = require('http')

// Stored comments: anyone can post one.
const comments = ['Nice post!', '<script>' +
  'console.log("ran, cookie:", document.cookie)' +
  '</script>']

const esc = (s) => s.replace(/[&<>"']/g,
  (c) => \`&#\${c.charCodeAt(0)};\`)
const list = (f) => comments
  .map((c) => \`<p>\${f(c)}</p>\`).join('')

http.createServer((req, res) => {
  if (req.url === '/') {
    // 1. Glued in as HTML, then escaped.
    res.setHeader('set-cookie', 'sid=k9')
    return res.end(list((c) => c) + list(esc) +
      '<iframe src="/strict"></iframe>')
  }
  // 2. Glued in again, but with CSP and HttpOnly.
  res.setHeader('set-cookie', 'sid=k9; HttpOnly')
  res.setHeader('content-security-policy',
    "script-src 'nonce-r4nd'")
  res.end(\`<script nonce="r4nd">
  onsecuritypolicyviolation = (e) =>
    console.log('blocked:', e.violatedDirective)
  console.log('cookie:', document.cookie || 'none')
  </script>\` + list((c) => c))
}).listen(0, '127.0.0.1', function () {
  const { port } = this.address()
  console.log(\`open http://localhost:\${port}/\`)
})`

/**
 * One node of the page as the browser parsed it. code: markup the developer wrote · data: text shown as text ·
 * inject: a comment that became markup or script · dead: blocked, never runs.
 */
export interface Part {
  kind: 'code' | 'data' | 'inject' | 'dead'
  label: string
}

export interface Step extends BaseStep {
  /** The stored comment, as the attacker posted it. */
  input?: string
  /** How the page puts comments in: glued in as HTML, or escaped. */
  mode: 'glued' | 'escaped'
  /** The page as parsed: one plate per node, top to bottom. */
  page: Part[]
  /** The policy sent with the page, if any. */
  csp?: 'on' | 'blocked'
  /** The reader's session cookie: at rest, read by the payload, or HttpOnly (hidden from scripts). */
  cookie: 'rest' | 'leak' | 'hidden'
}

const PAYLOAD = '<script>…'
const GLUED: Part[] = [
  { kind: 'code', label: '<p>' },
  { kind: 'data', label: 'Nice post!' },
  { kind: 'code', label: '<p>' },
  { kind: 'inject', label: '<script>' },
  { kind: 'inject', label: 'reads cookie' },
]
const ESCAPED: Part[] = [
  { kind: 'code', label: '<p>' },
  { kind: 'data', label: 'Nice post!' },
  { kind: 'code', label: '<p>' },
  { kind: 'data', label: '&#60;script…' },
]
const BLOCKED: Part[] = [...GLUED.slice(0, 3), { kind: 'dead', label: '<script>' }, { kind: 'dead', label: 'never runs' }]
const RAN = 'browser · ran, cookie: sid=k9'

export const steps: Step[] = [
  {
    title: 'A comment with a script in it',
    caption:
      'Anyone can post a comment, and the server stores it as typed. One reader posted Nice post!; someone else posted a script tag that logs the reader’s cookie.',
    line: 4,
    input: PAYLOAD,
    mode: 'glued',
    page: [],
    cookie: 'rest',
    out: [],
  },
  {
    title: 'Glued into the page',
    caption:
      'The first page joins the comments into HTML as they are. The browser cannot tell the developer’s tags from the commenter’s, so the second comment becomes a real script element.',
    line: 17,
    input: PAYLOAD,
    mode: 'glued',
    page: GLUED,
    cookie: 'rest',
    out: [],
  },
  {
    title: 'It runs for every reader',
    caption:
      'The script runs inside the site’s page, with the site’s origin. It can read the session cookie, call the API as the reader, and rewrite what they see. Here it logs the cookie.',
    line: 5,
    input: PAYLOAD,
    mode: 'glued',
    page: GLUED,
    cookie: 'leak',
    out: [RAN],
  },
  {
    title: 'Escaped: the same text, inert',
    caption:
      'The same page renders the comments a second time through esc(). The second comment arrives as &#60;script… and the browser shows the characters instead of parsing a tag.',
    line: 17,
    input: PAYLOAD,
    mode: 'escaped',
    page: ESCAPED,
    cookie: 'rest',
    out: [RAN],
  },
  {
    title: 'Five characters are enough',
    caption:
      'esc() replaces & < > " and \' with character references. In text and in quoted attributes nothing else can start markup, so no output line comes from the escaped copy.',
    line: 9,
    input: PAYLOAD,
    mode: 'escaped',
    page: ESCAPED,
    cookie: 'rest',
    out: [RAN],
  },
  {
    title: 'A second line of defence',
    caption:
      'The strict page forgets to escape again: the script is in its HTML. But it sends two headers: the cookie is now HttpOnly, and a Content-Security-Policy allows only scripts carrying the nonce r4nd.',
    line: 21,
    input: PAYLOAD,
    mode: 'glued',
    page: GLUED,
    csp: 'on',
    cookie: 'hidden',
    out: [RAN],
  },
  {
    title: 'HttpOnly hides the cookie',
    caption:
      'The page’s own nonce script runs and reads document.cookie: none. An HttpOnly cookie still goes to the server with every request; scripts just cannot see it.',
    line: 27,
    input: PAYLOAD,
    mode: 'glued',
    page: GLUED,
    csp: 'on',
    cookie: 'hidden',
    out: [RAN, 'browser · cookie: none'],
  },
  {
    title: 'CSP blocks the script',
    caption:
      'The injected script has no nonce, so the browser refuses to run it and fires a securitypolicyviolation event for script-src-elem. The hole is still there; the policy caught it.',
    line: 26,
    input: PAYLOAD,
    mode: 'glued',
    page: BLOCKED,
    csp: 'blocked',
    cookie: 'hidden',
    out: [RAN, 'browser · cookie: none', 'browser · blocked: script-src-elem'],
  },
  {
    title: 'Escape first, headers second',
    caption:
      'Escaping on output closes the hole. HttpOnly and a nonce-based CSP make a missed spot less damaging. A script that runs can still call the API as the reader, so none replaces escaping.',
    line: 9,
    mode: 'escaped',
    page: ESCAPED,
    csp: 'on',
    cookie: 'hidden',
    out: [RAN, 'browser · cookie: none', 'browser · blocked: script-src-elem'],
  },
]
