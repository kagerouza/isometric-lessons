/**
 * A node:test reporter with stable output for lessons: no timings, no paths, no stack traces.
 * check-pg.mjs adds it automatically (`--test-reporter=…`) when a sample imports node:test.
 *
 *   ✔ adds two numbers
 *   ✖ rounds to cents → Expected values to be strictly equal: 0.30000000000000004 !== 0.3
 *     ✔ a nested test is indented two spaces per level
 *   pass 2 · fail 1
 *
 * Skipped and todo tests print `- name (skip)` / `- name (todo)`. A generated assertion message becomes
 * `expected <expected>, got <actual>`; a message passed to assert is printed as is. A group (describe or a test with
 * subtests) prints before its children, which finish first. Runner warnings and errors (such as a test that kept
 * running after it ended) print as `ℹ Warning: …` / `ℹ Error: …`, first sentence only, after the tests; the summary
 * diagnostics are left out.
 */
import { inspect } from 'node:util'

const flat = (s) =>
  String(s)
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('+ actual') && !l.startsWith('- expected'))
    .join(' ')
    .replace(/\s+/g, ' ')

const reason = (err) => {
  const e = err?.cause ?? err
  if (!e) return 'failed'
  const msg = flat(e.message ?? e)
  if (e.code === 'ERR_ASSERTION' || e.name === 'AssertionError') {
    if (!e.generatedMessage || !('expected' in e)) return msg
    const show = (v) => inspect(v, { depth: 4, breakLength: Infinity })
    if (e.operator === '==' && e.expected === true) return `expected truthy, got ${show(e.actual)}`
    const not = /^not/i.test(e.operator ?? '') ? 'not ' : ''
    return `expected ${not}${show(e.expected)}, got ${show(e.actual)}`
  }
  return `${e.name ?? 'Error'}: ${msg}`
}

export default async function* reporter(source) {
  let pass = 0
  let fail = 0
  let skip = 0
  const pending = [] // lines of finished children, waiting for their parent, by nesting level
  const line = (n, text) => {
    const lines = [text, ...(pending[n + 1] ?? [])]
    pending[n + 1] = []
    return lines
  }
  const warnings = []
  for await (const { type, data } of source) {
    // Node 20 printed `Warning: Test "…" generated asynchronous activity…`; Node 26 prints `Error: Test "…" at
    // <file>:<line>:<col> generated…`. Keep the first sentence, without the machine-specific location.
    if (type === 'test:diagnostic' && /^(Warning|Error)\b/.test(data.message)) {
      const first = data.message.split(/(?<=\.) /)[0].trim()
      warnings.push(`ℹ ${first.replace(/ at \S.*?:\d+:\d+(?= generated )/, '')}`)
      continue
    }
    if (type !== 'test:pass' && type !== 'test:fail') continue
    // Skip the implicit per-file test that `node --test` wraps around each file.
    if (data.file && data.name === data.file) continue
    const pad = '  '.repeat(data.nesting)
    let out
    const isSuite = data.details?.type === 'suite'
    if (data.skip !== undefined || data.todo !== undefined) {
      skip++
      out = line(data.nesting, `${pad}- ${data.name} (${data.skip !== undefined ? 'skip' : 'todo'})`)
    } else if (type === 'test:pass') {
      if (!isSuite) pass++
      out = line(data.nesting, `${pad}✔ ${data.name}`)
    } else {
      const err = data.details?.error
      const sub = err?.failureType === 'subtestsFailed'
      if (!isSuite && !sub) fail++
      out = line(data.nesting, sub ? `${pad}✖ ${data.name}` : `${pad}✖ ${data.name} → ${reason(err)}`)
    }
    if (data.nesting === 0) yield out.join('\n') + '\n'
    else (pending[data.nesting] ??= []).push(...out)
  }
  for (const lines of pending) if (lines?.length) yield lines.join('\n') + '\n'
  if (warnings.length) yield warnings.join('\n') + '\n'
  yield `pass ${pass} · fail ${fail}${skip ? ` · skip ${skip}` : ''}\n`
}
