/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ". The models inside are simulated.
 */
export const quizzes = [
  {
    code: `// fake SDK: like the real one, it retries
// 2 times by default before it throws
let attempts = 0
const client = { messages: {
  create(req, { maxRetries = 2 } = {}) {
    for (let i = 0; i <= maxRetries; i++)
      attempts++ // the API answers 529 each time
    throw Object.assign(Error('overloaded'),
      { status: 529 })
  },
} }
// "make it more reliable"
function ask(req) {
  for (let n = 1; ; n++) {
    try {
      return client.messages.create(req)
    } catch (err) {
      if (n === 3) throw err
    }
  }
}
try { ask({}) } catch (err) {
  console.log(err.status, 'after', attempts,
    'attempts')
}`,
    answer: "529 after 9 attempts",
  },
  {
    code: `// PR: "Retry the whole agent run if anything fails"
let sent = 0
const tools = {
  send_email: ({ to }) => {
    sent++
    return 'sent to ' + to
  },
}
// fake model: asks to email; its 2nd call times out
let calls = 0
function model(msgs) {
  if (++calls === 2) throw { status: 'timeout' }
  if (msgs.length > 1) return { stop_reason:
    'end_turn', content: [{ type: 'text',
      text: 'Invoice emailed.' }] }
  return { stop_reason: 'tool_use', content: [{
    type: 'tool_use', id: 'tu_' + calls,
    name: 'send_email', input: { to: 'ana' } }] }
}
function run(question) {
  const msgs = [{ role: 'user', content: question }]
  for (let turn = 0; turn < 10; turn++) {
    const r = model(msgs)
    if (r.stop_reason !== 'tool_use')
      return r.content[0].text
    const results = r.content.map((u) => ({
      type: 'tool_result', tool_use_id: u.id,
      content: tools[u.name](u.input) }))
    msgs.push(
      { role: 'assistant', content: r.content },
      { role: 'user', content: results })
  }
}
function withRetry(fn, tries = 3) {
  for (let n = 1; ; n++) {
    try { return fn() } catch (err) {
      if (n === tries) throw err
    }
  }
}
const ask = () => run('Email Ana the invoice')
console.log(withRetry(ask))
console.log('emails sent:', sent)`,
    answer: "Invoice emailed. · emails sent: 2",
  },
  {
    code: `// 100 clients get a 529 at the same moment and
// retry once. Count retries per 100 ms slot.
let seed = 7 // mulberry32
function rand() {
  let t = (seed += 0x6d2b79f5)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
function busiest(delay) {
  const slots = {}
  for (let c = 0; c < 100; c++) {
    const slot = Math.floor(delay() * 10)
    slots[slot] = (slots[slot] || 0) + 1
  }
  return Math.max(...Object.values(slots))
}
const base = 1 // seconds
console.log('fixed:', busiest(() => base))
console.log('jitter:',
  busiest(() => base * rand() * 2))`,
    answer: "fixed: 100 · jitter: 9",
  },
]
