import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/testing-http`, which uses
 * scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over
 * repeated runs. The reporter prints each top-level describe when it finishes; the steps reveal its lines as the tests
 * they belong to run.
 */
export const code = `const { describe, test, before,
  after } = require('node:test')
const assert = require('node:assert')
const http = require('node:http')

// Bugs: the route is /users; no JSON header.
async function createUser(base, name) {
  const res = await fetch(\`\${base}/user\`, {
    method: 'POST',
    body: JSON.stringify({ name }),
  })
  return res.status
}

describe('mocked fetch', () => {
  test('creates a user', async (t) => {
    t.mock.method(globalThis, 'fetch',
      async () => ({ status: 201 }))
    const status = await createUser('', 'Ana')
    assert.strictEqual(status, 201)
  })
})

describe('real server', () => {
  let seen, base
  const type = () => seen.headers['content-type']
  const api = http.createServer((req, res) => {
    seen = req
    const ok = req.url === '/users' &&
      type() === 'application/json'
    res.writeHead(ok ? 201 : 404).end()
  })
  before(async () => {
    await new Promise((go) => api.listen(0, go))
    base = 'http://localhost:' + api.address().port
  })
  after(() => api.close())
  test('creates a user', async () => {
    const status = await createUser(base, 'Ana')
    assert.strictEqual(status, 201)
  })
  test('sends JSON', () => {
    assert.strictEqual(type(), 'application/json')
  })
})`

/** The code under test, as named on the left pad, and its bugs. */
export const codeLabel = 'createUser()'
export const bugs = [
  { id: 'route', label: 'POST /user' },
  { id: 'type', label: 'no JSON type' },
]

/**
 * A piece of the test being stepped through. run: the real thing, executing now · double: a stand-in (stub, spy,
 * fake, mock) · lie: what a double says that the real thing would not · never: never checked · caught: a check that
 * ran and caught the bug · ok: a check that ran and is right to pass.
 */
export interface Piece {
  id: string
  label: string
  kind: 'run' | 'double' | 'lie' | 'never' | 'caught' | 'ok'
}

/** One test's line in the runner's report. false: green on broken code · caught: red because of the bug · ok: an earned pass. */
export interface Result {
  id: string
  label: string
  state: 'none' | 'false' | 'caught' | 'ok'
}

export interface Step extends BaseStep {
  /** Which bug the step is about, if any. */
  bug?: string
  /** The test being stepped through. */
  test?: string
  pieces: Piece[]
  results: Result[]
}

export const steps: Step[] = [
  {
    title: 'Two mistakes in one request',
    caption:
      'createUser() posts to /user, but the API’s route is /users. And with no content-type header, fetch labels a string body text/plain.',
    line: 8,
    bug: 'route',
    pieces: [],
    results: [
      {
        id: 'r1',
        label: 'mocked: create',
        state: 'none',
      },
      {
        id: 'r2',
        label: 'real: create',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: JSON',
        state: 'none',
      },
    ],
    out: [],
  },
  {
    title: 'fetch replaced',
    caption:
      't.mock.method swaps the global fetch for a function that returns status 201. It ignores the URL, the method, the headers and the body.',
    line: 18,
    test: 'mocked: create',
    pieces: [
      {
        id: 'm-f',
        label: 'fetch → 201',
        kind: 'double',
      },
      {
        id: 'm-url',
        label: 'the URL',
        kind: 'never',
      },
      {
        id: 'm-hdr',
        label: 'the headers',
        kind: 'never',
      },
    ],
    results: [
      {
        id: 'r1',
        label: 'mocked: create',
        state: 'none',
      },
      {
        id: 'r2',
        label: 'real: create',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: JSON',
        state: 'none',
      },
    ],
    out: [],
  },
  {
    title: 'Green',
    caption:
      'createUser() gets 201 back and the test passes. It checked that the code returns whatever status fetch gives it, which is almost nothing.',
    line: 20,
    bug: 'route',
    test: 'mocked: create',
    pieces: [
      {
        id: 'm-f',
        label: 'fetch → 201',
        kind: 'double',
      },
      {
        id: 'm-url',
        label: 'the URL',
        kind: 'never',
      },
      {
        id: 'm-201',
        label: 'status 201',
        kind: 'lie',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mocked: create',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'real: create',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: JSON',
        state: 'none',
      },
    ],
    out: ['✔ mocked fetch', '  ✔ creates a user'],
  },
  {
    title: 'A real server',
    caption:
      'The second suite starts an http server on a random local port. It records each request and answers 201 only for a JSON POST to /users, like the real API.',
    line: 31,
    test: 'real: create',
    pieces: [
      {
        id: 's-srv',
        label: 'localhost:port',
        kind: 'run',
      },
      {
        id: 's-route',
        label: 'wants /users',
        kind: 'run',
      },
      {
        id: 's-type',
        label: 'wants JSON',
        kind: 'run',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mocked: create',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'real: create',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: JSON',
        state: 'none',
      },
    ],
    out: ['✔ mocked fetch', '  ✔ creates a user'],
  },
  {
    title: 'The real request',
    caption:
      'The same createUser() now sends a real HTTP request. Nothing about the code changed; only where base points.',
    line: 39,
    test: 'real: create',
    pieces: [
      {
        id: 's-srv',
        label: 'localhost:port',
        kind: 'run',
      },
      {
        id: 's-req',
        label: 'POST /user',
        kind: 'run',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mocked: create',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'real: create',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: JSON',
        state: 'none',
      },
    ],
    out: ['✔ mocked fetch', '  ✔ creates a user'],
  },
  {
    title: '404',
    caption: 'The server has no /user route and answers 404. The test expected 201 and fails, as a deploy would have.',
    line: 40,
    bug: 'route',
    test: 'real: create',
    pieces: [
      {
        id: 's-srv',
        label: 'localhost:port',
        kind: 'run',
      },
      {
        id: 's-req',
        label: 'POST /user',
        kind: 'run',
      },
      {
        id: 's-404',
        label: '404',
        kind: 'caught',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mocked: create',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ real: create',
        state: 'caught',
      },
      {
        id: 'r3',
        label: 'real: JSON',
        state: 'none',
      },
    ],
    out: ['✔ mocked fetch', '  ✔ creates a user'],
  },
  {
    title: 'What actually went out',
    caption:
      'The server kept the request, so the test can read its headers: text/plain;charset=UTF-8. A mock would have to be told what fetch does; the server sees what it did.',
    line: 43,
    bug: 'type',
    test: 'real: JSON',
    pieces: [
      {
        id: 'h-seen',
        label: 'seen request',
        kind: 'run',
      },
      {
        id: 'h-type',
        label: 'text/plain',
        kind: 'caught',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mocked: create',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ real: create',
        state: 'caught',
      },
      {
        id: 'r3',
        label: '✖ real: JSON',
        state: 'caught',
      },
    ],
    out: [
      '✔ mocked fetch',
      '  ✔ creates a user',
      '✖ real server',
      '  ✖ creates a user → expected 201, got 404',
      "  ✖ sends JSON → expected 'application/json', got 'text/plain;charset=UTF-8'",
      'pass 1 · fail 2',
    ],
  },
  {
    title: 'Test what you send',
    caption:
      'A local server checks the request you really build: URL, method, headers, body. Keep it in step with the real API by checking it against the API’s schema or recorded responses.',
    line: 26,
    pieces: [],
    results: [
      {
        id: 'r1',
        label: '✔ mocked: create',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ real: create',
        state: 'caught',
      },
      {
        id: 'r3',
        label: '✖ real: JSON',
        state: 'caught',
      },
    ],
    out: [
      '✔ mocked fetch',
      '  ✔ creates a user',
      '✖ real server',
      '  ✖ creates a user → expected 201, got 404',
      "  ✖ sends JSON → expected 'application/json', got 'text/plain;charset=UTF-8'",
      'pass 1 · fail 2',
    ],
  },
]
