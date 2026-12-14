import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/streaming`). Output copied verbatim; identical
 * over three runs. The model is an async generator over canned chunks, stamped by a fake clock (first chunk at 400 ms,
 * then one every 300 ms), so nothing really waits and the timings are illustrative.
 */
export const code = `// fake model: canned chunks, each stamped by a
// fake clock in ms. Nothing really waits.
async function* stream(chunks) {
  let at = 0
  for (const text of chunks) {
    at += at ? 300 : 400
    const delta = { type: 'text_delta', text }
    yield { type: 'content_block_delta', at, delta }
  }
}

;(async () => {
  let text = ''
  let first, last
  const reply = ['Your order', ' ships', ' today']
  for await (const { at, delta } of stream(reply)) {
    first ??= at
    last = at
    text += delta.text
    console.log(at + 'ms', text)
  }
  console.log('first chunk', first, 'done', last)

  const json = ['{"qty":', ' 2, "si', 'ze": "M"}']
  let buf = ''
  for await (const { delta } of stream(json)) {
    buf += delta.text
    try { JSON.parse(buf); console.log('parsed') }
    catch (e) { console.log(e.name) }
  }
  console.log('complete:', JSON.parse(buf))

  // Raw bytes: "ş" is 2 bytes, cut between them.
  const bytes = Buffer.from('Sifariş hazırdır')
  const parts = [bytes.subarray(0, 7),
    bytes.subarray(7)]
  const dec = new TextDecoder()
  let naive = '', fixed = ''
  for (const p of parts) {
    naive += p
    fixed += dec.decode(p, { stream: true })
  }
  console.log(naive)
  console.log(fixed + dec.decode())
})()`

/** A plate on a pad. focus: arriving or in focus now · held: at rest · ok: rendered, parsed, decoded · bad: thrown or garbled · idle: done. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'bad' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: the three streams your code asks for. */
  requests: Plate[]
  /** Middle pad: the chunks as they arrive, with their fake timestamps. */
  chunks: Plate[]
  /** Right pad: what your handler makes of them: the screen, parse results, decoded text. */
  screen: Plate[]
}

const OUT = [
  '400ms Your order',
  '700ms Your order ships',
  '1000ms Your order ships today',
  'first chunk 400 done 1000',
  'SyntaxError',
  'SyntaxError',
  'parsed',
  "complete: { qty: 2, size: 'M' }",
  'Sifari�� hazırdır',
  'Sifariş hazırdır',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const reqs = (focus: 'text' | 'json' | 'bytes'): Plate[] =>
  (
    [
      ['text', 'text reply'],
      ['json', 'JSON reply'],
      ['bytes', 'raw bytes'],
    ] as const
  ).map(([id, label]) => ({ id: `q-${id}`, label, state: id === focus ? 'focus' : 'held' }))
const c = (id: string, label: string, state: S): Plate => ({ id: `c-${id}`, label, state })
const s = (id: string, label: string, state: S): Plate => ({ id: `s-${id}`, label, state })

const TEXT = (states: [S, S, S]) => [
  c('t0', '400 Your order', states[0]),
  c('t1', '700 ships', states[1]),
  c('t2', '1000 today', states[2]),
]
const JSONS = (states: [S, S, S]) => [
  c('j0', '{"qty":', states[0]),
  c('j1', ' 2, "si', states[1]),
  c('j2', 'ze": "M"}', states[2]),
]
const BYTES = (state: S) => [c('b0', 'Sifari + C5', state), c('b1', '9F + hazırdır', state)]

export const steps: Step[] = [
  {
    title: 'A stream is an async generator',
    caption:
      'The fake model yields its reply in chunks, each shaped like the SDK\'s content_block_delta event with a text_delta inside. Each is stamped by a fake clock: the first after 400 ms, then one every 300 ms.',
    line: 8,
    requests: reqs('text'),
    chunks: TEXT(['focus', 'idle', 'idle']).slice(0, 1),
    screen: [],
    out: [],
  },
  {
    title: 'Show text at the first chunk',
    caption:
      'for await takes each chunk as it comes. The handler appends it to the text and renders right away: after 400 ms the user already reads "Your order".',
    line: 20,
    requests: reqs('text'),
    chunks: TEXT(['ok', 'idle', 'idle']).slice(0, 1),
    screen: [s('text', 'Your order', 'focus')],
    out: upTo(1),
  },
  {
    title: 'Then grow it in place',
    caption:
      'Each next chunk extends the same text: " ships" at 700 ms, " today" at 1000 ms. Append and re-render one message; don\'t print a new line per chunk in a real UI.',
    line: 19,
    requests: reqs('text'),
    chunks: TEXT(['ok', 'ok', 'focus']),
    screen: [s('text', '…ships today', 'ok')],
    out: upTo(3),
  },
  {
    title: 'First chunk vs done',
    caption:
      'Without streaming, the user stares at nothing for 1000 ms and gets everything at once. With it, text appears at 400 ms. The total time is the same; the wait feels far shorter.',
    line: 22,
    requests: reqs('text'),
    chunks: TEXT(['ok', 'ok', 'ok']),
    screen: [s('text', '…ships today', 'ok'), s('first', 'first: 400 ms', 'focus'), s('done', 'done: 1000 ms', 'held')],
    out: upTo(4),
  },
  {
    title: 'JSON arrives in pieces too',
    caption:
      'Now the reply is JSON. Chunk boundaries fall wherever the tokens fall: the first chunk is {"qty":, the second ends in the middle of the key "size".',
    line: 24,
    requests: reqs('json'),
    chunks: JSONS(['focus', 'held', 'held']),
    screen: [],
    out: upTo(4),
  },
  {
    title: 'Parse every chunk: it throws',
    caption:
      'This handler calls JSON.parse after every chunk. Half an object is not JSON, so the first two attempts throw a SyntaxError. Without the try, the first chunk would have crashed the handler.',
    line: 28,
    requests: reqs('json'),
    chunks: JSONS(['bad', 'bad', 'held']),
    screen: [s('e0', 'SyntaxError', 'bad'), s('e1', 'SyntaxError', 'bad')],
    out: upTo(6),
  },
  {
    title: 'Buffer, then parse once',
    caption:
      'Only the full buffer parses. Keep appending, and parse when the stream says the block is complete (the loop ends, or content_block_stop arrives), not when a chunk happens to look finished.',
    line: 31,
    requests: reqs('json'),
    chunks: JSONS(['ok', 'ok', 'ok']),
    screen: [s('e0', 'SyntaxError', 'idle'), s('e1', 'SyntaxError', 'idle'), s('parsed', 'qty 2, size M', 'ok')],
    out: upTo(8),
  },
  {
    title: 'Bytes can split a letter',
    caption:
      'On the wire, a stream is bytes. "ş" is two bytes in UTF-8, C5 9F, and here the cut falls between them: the first chunk ends with half a letter.',
    line: 35,
    requests: reqs('bytes'),
    chunks: BYTES('focus'),
    screen: [],
    out: upTo(8),
  },
  {
    title: 'Decode each chunk: garbage',
    caption:
      'naive += p turns each chunk into a string on its own. Half a letter can\'t be decoded, so each half becomes the replacement character: "Sifari�� hazırdır". No error, just broken text.',
    line: 43,
    requests: reqs('bytes'),
    chunks: BYTES('bad'),
    screen: [s('naive', 'Sifari�� hazır', 'bad')],
    out: upTo(9),
  },
  {
    title: 'TextDecoder with stream: true',
    caption:
      'decode(p, { stream: true }) keeps an unfinished letter until the next chunk completes it, and a final decode() flushes the rest. The SDK does this for you; your own fetch reader has to.',
    line: 41,
    requests: reqs('bytes'),
    chunks: BYTES('ok'),
    screen: [s('naive', 'Sifari�� hazır', 'idle'), s('fixed', 'Sifariş hazır…', 'ok')],
    out: OUT,
  },
]
