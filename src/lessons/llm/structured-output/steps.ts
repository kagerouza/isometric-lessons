import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/structured-output`). Output copied verbatim;
 * identical over three runs. The model is a canned table: one reply of each kind real logs show (clean, a number as a
 * string, fenced, a missing field, a wrong enum value, cut off at max_tokens), and a clean answer when retried.
 */
export const code = `// fake model: one canned reply of each kind real
// logs are full of. Told the error, it fixes it.
const replies = [
  '{"total":42,"status":"paid"}',
  '{"total":"42","status":"paid"}',
  'Ok!\\n\`\`\`json\\n{"total":10,"status":"due"}\\n\`\`\`',
  '{"status":"paid"}',
  '{"total":5,"status":"Paid"}',
  '{"total":7,"sta',
]
const model = (i, error) => ({
  text: error ? '{"total":1,"status":"due"}'
    : replies[i],
  stop_reason: i === 5 && !error
    ? 'max_tokens' : 'end_turn',
})
let naive = 0
for (let i = 0; i < replies.length; i++) {
  try { naive += JSON.parse(model(i).text).total }
  catch (e) { console.log(i, e.name) }
}
console.log('naive sum:', naive)

function validate({ text, stop_reason }) {
  if (stop_reason !== 'end_turn')
    return { error: 'stopped at ' + stop_reason }
  const json = /\\{.*\\}/s.exec(text)?.[0]
  let o
  try { o = JSON.parse(json) }
  catch { return { error: 'not JSON' } }
  if (/^\\d+$/.test(o.total)) o.total = +o.total
  if (typeof o.total !== 'number' || o.total < 0)
    return { error: 'total: number >= 0' }
  if (!['paid', 'due'].includes(o.status))
    return { error: 'status: paid | due' }
  return { value: o }
}
let sum = 0
for (let i = 0; i < replies.length; i++) {
  let v = validate(model(i))
  if (v.error) console.log(i, 'retry:', v.error)
  if (v.error) v = validate(model(i, v.error))
  if (v.value) sum += v.value.total
}
console.log('checked sum:', sum)`

/** A plate on a pad. focus: in focus now · held: a reply or check at rest · ok: passed or repaired · bad: invalid, wrong, a failure · idle: not checked yet. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'bad' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: the six raw replies from the model, two columns of three. */
  replies: Plate[]
  /** Middle pad: the checks your code runs, in order. */
  checks: Plate[]
  /** Right pad: what your code ends up with: the sum, the errors, the retries. */
  result: Plate[]
}

const OUT = [
  '2 SyntaxError',
  '5 SyntaxError',
  'naive sum: 4242undefined5',
  '3 retry: total: number >= 0',
  '4 retry: status: paid | due',
  '5 retry: stopped at max_tokens',
  'checked sum: 97',
]
const upTo = (n: number) => OUT.slice(0, n)

const LABELS = ['0 42', '1 "42"', '2 fence', '3 none', '4 Paid', '5 cut']
/** Replies with per-index states; anything not listed is held. */
const replies = (states: Partial<Record<number, Plate['state']>> = {}): Plate[] =>
  LABELS.map((label, i) => ({ id: `r-${i}`, label, state: states[i] ?? 'held' }))

const CHECKS: [string, string][] = [
  ['stop', 'stop_reason'],
  ['find', 'find {…}'],
  ['parse', 'JSON.parse'],
  ['total', 'total: number'],
  ['status', 'status: enum'],
]
/** The checks written so far (by id), the last one in focus. */
const checks = (ids: string[], focus = true): Plate[] =>
  CHECKS.filter(([id]) => ids.includes(id)).map(([id, label]) => ({
    id: `c-${id}`,
    label,
    state: focus && id === ids[ids.length - 1] ? 'focus' : 'held',
  }))
const res = (id: string, label: string, state: Plate['state']): Plate => ({ id: `x-${id}`, label, state })
const retry = (i: number, state: Plate['state'] = 'bad') => res(`q${i}`, state === 'ok' ? `${i} retried` : `${i} retry`, state)

export const steps: Step[] = [
  {
    title: 'Six replies, one of each',
    caption:
      'The model was asked for {"total": number, "status": "paid" or "due"}. Most replies comply. These six are the kinds real logs fill up with: clean, "42" as a string, fenced, a missing field, the wrong case, cut off.',
    line: 3,
    replies: replies(),
    checks: [],
    result: [],
    out: [],
  },
  {
    title: 'The naive path: parse and use',
    caption:
      'JSON.parse(text).total, straight into a running sum. For reply 0 it works: the sum is 42. Code like this passes every demo, because the demo reply is the clean one.',
    line: 19,
    replies: replies({ 0: 'focus' }),
    checks: checks(['parse']),
    result: [res('sum', 'sum: 42', 'focus')],
    out: [],
  },
  {
    title: 'A string adds as text',
    caption:
      'Reply 1 has "total": "42", a string. 42 + "42" is "4242": with a string on either side, + joins text. Nothing throws. The sum is just wrong, and still looks like a number.',
    line: 19,
    replies: replies({ 0: 'ok', 1: 'bad' }),
    checks: checks(['parse']),
    result: [res('sum', 'sum: "4242"', 'bad')],
    out: [],
  },
  {
    title: 'Prose and fences throw',
    caption:
      'Reply 2 is "Ok!" and a ```json fence around the object. That text is not JSON, so JSON.parse throws a SyntaxError. The catch logs it and the loop moves on.',
    line: 20,
    replies: replies({ 0: 'ok', 1: 'bad', 2: 'bad' }),
    checks: checks(['parse']),
    result: [res('sum', 'sum: "4242"', 'bad'), res('e2', '2 SyntaxError', 'bad')],
    out: upTo(1),
  },
  {
    title: 'Silently wrong: 4242undefined5',
    caption:
      'The missing total adds the word undefined, "Paid" goes through because nothing checks status, and the cut-off reply throws. Two crashes were the lucky part: the sum is garbage with no error at all.',
    line: 22,
    replies: replies({ 0: 'ok', 1: 'bad', 2: 'bad', 3: 'bad', 4: 'bad', 5: 'bad' }),
    checks: checks(['parse'], false),
    result: [res('sum', '4242undefined5', 'bad'), res('e2', '2 SyntaxError', 'bad'), res('e5', '5 SyntaxError', 'bad')],
    out: upTo(3),
  },
  {
    title: 'First: why did it stop?',
    caption:
      'Check stop_reason before the text. max_tokens means the answer was cut off mid-JSON, and no repair can bring back the missing part. Retry with a higher max_tokens or a smaller task.',
    line: 25,
    replies: replies({ 5: 'bad' }),
    checks: checks(['stop', 'parse']),
    result: [retry(5)],
    out: upTo(3),
  },
  {
    title: 'Extract, then parse',
    caption:
      'Keep the text from the first { to the last } and parse that. The prose and fences around reply 2 fall away. It is a repair you can defend; whatever still fails to parse is rejected.',
    line: 27,
    replies: replies({ 2: 'ok', 5: 'bad' }),
    checks: checks(['stop', 'find', 'parse']),
    result: [retry(5)],
    out: upTo(3),
  },
  {
    title: 'Repair only the obvious',
    caption:
      'A digits-only "42" becomes 42: there is one reading. A missing total is not repaired: a made-up number is worse than a failure. Reply 3 is rejected with a message that says what was wrong.',
    line: 31,
    replies: replies({ 0: 'ok', 1: 'ok', 2: 'ok', 3: 'bad', 5: 'bad' }),
    checks: checks(['stop', 'find', 'parse', 'total']),
    result: [retry(3), retry(5)],
    out: upTo(3),
  },
  {
    title: 'Enums are exact',
    caption:
      '"Paid" is not "paid". Your database, your switch statement and your reports all compare exactly, so the validator does too. Reply 4 is rejected and the error names the allowed values.',
    line: 34,
    replies: replies({ 0: 'ok', 1: 'ok', 2: 'ok', 3: 'bad', 4: 'bad', 5: 'bad' }),
    checks: checks(['stop', 'find', 'parse', 'total', 'status']),
    result: [retry(3), retry(4), retry(5)],
    out: upTo(3),
  },
  {
    title: 'Retry once, with the error',
    caption:
      'Each rejected reply goes back once with its error message, and the fake model answers cleanly. Retry once, not in a loop, and log what still fails. 97 is a sum where every term was checked.',
    line: 42,
    replies: replies({ 0: 'ok', 1: 'ok', 2: 'ok', 3: 'ok', 4: 'ok', 5: 'ok' }),
    checks: checks(['stop', 'find', 'parse', 'total', 'status'], false),
    result: [retry(3, 'ok'), retry(4, 'ok'), retry(5, 'ok'), res('sum', 'sum: 97', 'ok')],
    out: OUT,
  },
]
