/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ". The models inside are simulated.
 */
export const quizzes = [
  {
    code: `// A real reply often starts with a text block,
// and can ask for two tools at once.
const reply = {
  stop_reason: 'tool_use',
  content: [
    { type: 'text', text: 'Let me check both.' },
    { type: 'tool_use', id: 'tu_1',
      name: 'get_order', input: { id: 42 } },
    { type: 'tool_use', id: 'tu_2',
      name: 'get_shipping', input: { id: 42 } },
  ],
}
console.log(reply.content[0].name)
const uses = reply.content
  .filter((b) => b.type === 'tool_use')
const next = {
  role: 'user',
  content: uses.map((u) => ({ type: 'tool_result',
    tool_use_id: u.id, content: 'ok' })),
}
console.log(next.content.length,
  next.content.map((r) => r.tool_use_id).join())`,
    answer: "undefined · 2 tu_1,tu_2",
  },
  {
    code: `// PR: "Agent loop for order questions"
// fake model: sends the id as a string at first
function model(messages) {
  const last = messages[messages.length - 1].content
  if (typeof last === 'string')
    return { stop_reason: 'tool_use', content: [{
      type: 'tool_use', id: 'tu_1',
      name: 'get_order', input: { id: '42' } }] }
  return { stop_reason: 'end_turn', content: [{
    type: 'text', text: 'Order 42: 1 lamp' }] }
}
const tools = {
  get_order: ({ id }) => {
    if (!Number.isInteger(id)) throw Error('bad id')
    return 'order ' + id + ': 1 lamp'
  },
}
function answer(q) {
  const messages = [{ role: 'user', content: q }]
  for (let turn = 0; turn < 10; turn++) {
    const r = model(messages)
    if (r.stop_reason !== 'tool_use')
      return r.content[0].text
    messages.push(
      { role: 'assistant', content: r.content })
    messages.push({ role: 'user', content: r.content
      .filter((b) => b.type === 'tool_use')
      .map((u) => ({ type: 'tool_result',
        tool_use_id: u.id,
        content: tools[u.name](u.input) })) })
  }
}
try {
  console.log(answer('Where is order 42?'))
} catch (e) {
  console.log('HTTP 500:', e.message)
}`,
    answer: "HTTP 500: bad id",
  },
  {
    code: `// fake model: needs three tools, one per turn
let calls = 0
let sent = 0
function model(messages) {
  calls++
  sent += messages.length
  const done = messages.length >> 1
  if (done === 3) return { stop_reason: 'end_turn',
    content: [{ type: 'text', text: 'All set.' }] }
  return { stop_reason: 'tool_use', content: [{
    type: 'tool_use', id: 'tu_' + done,
    name: 'step', input: { n: done } }] }
}
const messages = [{ role: 'user', content: 'Go' }]
let r = model(messages)
while (r.stop_reason === 'tool_use') {
  const u = r.content[0]
  messages.push(
    { role: 'assistant', content: r.content },
    { role: 'user', content: [{ type: 'tool_result',
      tool_use_id: u.id, content: 'done' }] })
  r = model(messages)
}
console.log(calls, 'calls')
console.log(sent, 'messages sent')`,
    answer: "4 calls · 16 messages sent",
  },
]
