import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/test-doubles`, which uses
 * scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over
 * repeated runs. The reporter prints each top-level describe when it finishes; the steps reveal its lines as the tests
 * they belong to run.
 */
export const code = `const { describe, test } = require('node:test')
const assert = require('node:assert')

// Bug: the welcome mail goes out before the
// check, so a taken email still gets one.
async function signup(repo, mail, email) {
  await mail.send(email, 'welcome')
  if (await repo.exists(email)) return 'taken'
  await repo.save(email)
  return 'created'
}

describe('stub', () => {
  test('a taken email is refused', async () => {
    const repo = { exists: async () => true }
    const mail = { send: async () => {} }
    const r = await signup(repo, mail, 'ana@x')
    assert.strictEqual(r, 'taken')
  })
})

describe('spy', () => {
  test('a taken email gets no mail', async (t) => {
    const repo = { exists: async () => true }
    const send = t.mock.fn(async () => {})
    await signup(repo, { send }, 'ana@x')
    assert.strictEqual(send.mock.callCount(), 0)
  })
})

describe('fake', () => {
  test('two signups, one mail', async () => {
    const users = new Set()
    const repo = {
      exists: async (e) => users.has(e),
      save: async (e) => users.add(e),
    }
    const sent = []
    const mail = { send: async (e) => sent.push(e) }
    await signup(repo, mail, 'ana@x')
    await signup(repo, mail, 'ana@x')
    assert.deepStrictEqual(sent, ['ana@x'])
  })
})`

/** The code under test, as named on the left pad, and its bugs. */
export const codeLabel = 'signup()'
export const bugs = [{ id: 'mail', label: 'mail first' }]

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
    title: 'Mail before the check',
    caption:
      'signup() sends the welcome mail first and checks for the email second. Someone signing up with a taken email is refused, and still gets a welcome mail.',
    line: 7,
    bug: 'mail',
    pieces: [],
    results: [
      {
        id: 'r1',
        label: 'stub',
        state: 'none',
      },
      {
        id: 'r2',
        label: 'spy',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'fake',
        state: 'none',
      },
    ],
    out: [],
  },
  {
    title: 'A stub answers',
    caption:
      'A stub returns a fixed answer so the code can run: exists() always says true. The mailer is a function that does nothing. Neither records anything.',
    line: 16,
    test: 'stub',
    pieces: [
      {
        id: 's-ex',
        label: 'exists → true',
        kind: 'double',
      },
      {
        id: 's-mail',
        label: 'send: no-op',
        kind: 'double',
      },
    ],
    results: [
      {
        id: 'r1',
        label: 'stub',
        state: 'none',
      },
      {
        id: 'r2',
        label: 'spy',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'fake',
        state: 'none',
      },
    ],
    out: [],
  },
  {
    title: 'It only sees the return value',
    caption:
      'signup() returns taken, so the test passes. The mail went out too, but a stub can’t tell you that: nothing in this test looks at outgoing calls.',
    line: 18,
    bug: 'mail',
    test: 'stub',
    pieces: [
      {
        id: 's-ex',
        label: 'exists → true',
        kind: 'double',
      },
      {
        id: 's-ret',
        label: 'returned taken',
        kind: 'ok',
      },
      {
        id: 's-mail',
        label: 'mail: unseen',
        kind: 'never',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ stub',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'spy',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'fake',
        state: 'none',
      },
    ],
    out: ['✔ stub', '  ✔ a taken email is refused'],
  },
  {
    title: 'A spy records calls',
    caption:
      't.mock.fn() makes a spy: a function that remembers every call and its arguments. The test hands it to signup() as the mailer’s send.',
    line: 25,
    test: 'spy',
    pieces: [
      {
        id: 'p-ex',
        label: 'exists → true',
        kind: 'double',
      },
      {
        id: 'p-spy',
        label: 'spy: send',
        kind: 'double',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ stub',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'spy',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'fake',
        state: 'none',
      },
    ],
    out: ['✔ stub', '  ✔ a taken email is refused'],
  },
  {
    title: 'The spy saw the mail',
    caption:
      'After signup(), send.mock.callCount() is 1. The test expected 0 for a taken email, so it fails: the bug is an outgoing call, and only a spy or a mock can see one.',
    line: 27,
    bug: 'mail',
    test: 'spy',
    pieces: [
      {
        id: 'p-ex',
        label: 'exists → true',
        kind: 'double',
      },
      {
        id: 'p-spy',
        label: 'spy: send',
        kind: 'double',
      },
      {
        id: 'p-n',
        label: 'calls: 1',
        kind: 'caught',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ stub',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ spy',
        state: 'caught',
      },
      {
        id: 'r3',
        label: 'fake',
        state: 'none',
      },
    ],
    out: ['✔ stub', '  ✔ a taken email is refused', '✖ spy', '  ✖ a taken email gets no mail → expected 0, got 1'],
  },
  {
    title: 'A fake works',
    caption:
      'A fake is a small working version: a Set for the users table and an array for sent mail. It behaves like the real thing, so the test can run a whole scenario.',
    line: 36,
    test: 'fake',
    pieces: [
      {
        id: 'f-repo',
        label: 'fake repo: Set',
        kind: 'double',
      },
      {
        id: 'f-mail',
        label: 'fake mail: []',
        kind: 'double',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ stub',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ spy',
        state: 'caught',
      },
      {
        id: 'r3',
        label: 'fake',
        state: 'none',
      },
    ],
    out: ['✔ stub', '  ✔ a taken email is refused', '✖ spy', '  ✖ a taken email gets no mail → expected 0, got 1'],
  },
  {
    title: 'Two signups, two mails',
    caption:
      'Ana signs up twice. The second is refused, but sent holds ana@x twice. The test checks the outcome, not how signup() got there, and catches the bug.',
    line: 42,
    bug: 'mail',
    test: 'fake',
    pieces: [
      {
        id: 'f-repo',
        label: 'fake repo: Set',
        kind: 'double',
      },
      {
        id: 'f-mail',
        label: 'fake mail: []',
        kind: 'double',
      },
      {
        id: 'f-sent',
        label: 'sent ×2',
        kind: 'caught',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ stub',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ spy',
        state: 'caught',
      },
      {
        id: 'r3',
        label: '✖ fake',
        state: 'caught',
      },
    ],
    out: [
      '✔ stub',
      '  ✔ a taken email is refused',
      '✖ spy',
      '  ✖ a taken email gets no mail → expected 0, got 1',
      '✖ fake',
      "  ✖ two signups, one mail → expected [ 'ana@x' ], got [ 'ana@x', 'ana@x' ]",
      'pass 1 · fail 2',
    ],
  },
  {
    title: 'Pick the double for the question',
    caption:
      'Stub to feed the code an input, spy to check a call it makes, fake to run a scenario, mock when the expected calls are the point. Replace only what you can’t run in a test.',
    line: 6,
    pieces: [],
    results: [
      {
        id: 'r1',
        label: '✔ stub',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ spy',
        state: 'caught',
      },
      {
        id: 'r3',
        label: '✖ fake',
        state: 'caught',
      },
    ],
    out: [
      '✔ stub',
      '  ✔ a taken email is refused',
      '✖ spy',
      '  ✖ a taken email gets no mail → expected 0, got 1',
      '✖ fake',
      "  ✖ two signups, one mail → expected [ 'ana@x' ], got [ 'ana@x', 'ana@x' ]",
      'pass 1 · fail 2',
    ],
  },
]
