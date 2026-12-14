/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// fake model: chunk boundaries fall anywhere.
const chunks = ['Your ref', 'und is on its way.',
  ' The refund takes', ' 3 days.']
const count = (s) => s.split(/refund/i).length - 1

let perChunk = 0
let text = ''
for (const c of chunks) {
  perChunk += count(c)
  text += c
}
console.log(perChunk, count(text))`,
    answer: '1 2',
  },
  {
    code: `// PR: "Start the transfer as soon as the tool
// input parses. Waiting for the block end is slow."
const close = (s) => s + '}' // finish the object

// fake model: tool input as partial JSON events.
const events = ['{"to": "A', '7", "amount": 1',
  '00}']
  .map((partial_json) =>
    ({ type: 'input_json_delta', partial_json }))

let buf = ''
for (const e of events) {
  buf += e.partial_json
  try {
    const { to, amount } = JSON.parse(close(buf))
    console.log('transfer', amount, 'to', to)
    break
  } catch { console.log('waiting') }
}`,
    answer: 'waiting · transfer 1 to A7',
  },
  {
    code: `// şəkər: 5 letters, 8 bytes, 3 bytes a chunk.
const bytes = Buffer.from('şəkər')
const chunks = []
for (let i = 0; i < bytes.length; i += 3)
  chunks.push(bytes.subarray(i, i + 3))

const dec = new TextDecoder()
let a = ''
let b = ''
for (const c of chunks) {
  a += c.toString()
  b += dec.decode(c, { stream: true })
}
console.log(chunks.length, a.length, b.length)
console.log(b === 'şəkər')`,
    answer: '3 7 5 · true',
  },
]
