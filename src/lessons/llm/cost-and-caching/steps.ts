import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/cost-and-caching`). Output copied verbatim;
 * identical over three runs. The API is fake: it bills with illustrative prices declared in the sample, counts a token as
 * four characters of JSON, and caches the exact serialized prefix (tools, then system) when a system block carries
 * cache_control. The model always answers in 100 tokens. The usage fields have the real API's names.
 */
export const code = `const PRICE = { input_tokens: 5, output_tokens: 25,
  cache_creation_input_tokens: 6.25, // illustrative
  cache_read_input_tokens: 0.5 } // $ per 1M tokens
const cost = (u) => Object.keys(PRICE)
  .reduce((s, k) => s + u[k] * PRICE[k], 0) / 1e6
const tokens = (x) => JSON.stringify(x).length >> 2
const cache = new Set()
// fake model: 100 tokens. Cache: exact prefix.
function create({ tools, system, messages }) {
  const key = JSON.stringify([tools, system])
  const on = system.some((b) => b.cache_control)
  const hit = on && cache.has(key)
  if (on) cache.add(key)
  const n = tokens([tools, system])
  return {
    input_tokens: tokens(messages) + (on ? 0 : n),
    cache_creation_input_tokens: on && !hit ? n : 0,
    cache_read_input_tokens: hit ? n : 0,
    output_tokens: 100,
  }
}
function run(label, build) {
  cache.clear()
  const runs = [...Array(1000).keys()].map((i) =>
    create(build(i)))
  const usd = runs.reduce((s, u) => s + cost(u), 0)
  console.log(\`\${label}: $\${usd.toFixed(2)}\`)
  return runs
}
const doc = 'Unplug the router. '.repeat(4200)
const tools = [{ name: 'track', input_schema: {} }]
const sys = (text, cache) => [{ type: 'text', text,
  cache_control: cache && { type: 'ephemeral' } }]
const ask = (system, q = 'Wi-Fi?') => ({
  tools, system,
  messages: [{ role: 'user', content: q }] })
const now = (i) => // fake clock: +1 s per request
  new Date(Date.UTC(2026, 11, 14, 9, 0, i)).toJSON()
run('no cache', () => ask(sys(doc)))
console.log(...run('cached', () =>
  ask(sys(doc, true))).slice(0, 2))
run('timestamp', (i) =>
  ask(sys(\`Today is \${now(i)}.\\n\${doc}\`, true)))
run('fixed', (i) =>
  ask(sys(doc, true), \`Today is \${now(i)}. Wi-Fi?\`))`

/** A plate on a pad. focus: in focus now · held: at rest · ok: a cache hit, the fix · cost: a write, a miss, the bill · idle: done. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: the request in prefix order (tools, system, messages). */
  request: Plate[]
  /** Middle pad: the prompt cache. */
  cache: Plate[]
  /** Right pad: prices, usage or the bill per 1,000 requests. */
  bill: Plate[]
  /** An alert ring around one plate. */
  ring?: { pad: 'request' | 'cache' | 'bill'; row: number }
}

const OUT = [
  'no cache: $102.37',
  'cached: $12.65',
  '{',
  '  input_tokens: 9,',
  '  cache_creation_input_tokens: 19975,',
  '  cache_read_input_tokens: 0,',
  '  output_tokens: 100',
  '} {',
  '  input_tokens: 9,',
  '  cache_creation_input_tokens: 0,',
  '  cache_read_input_tokens: 19975,',
  '  output_tokens: 100',
  '}',
  'timestamp: $127.44',
  'fixed: $12.69',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const p = (id: string, label: string, state: S = 'held'): Plate => ({ id, label, state })

const tools = (s: S = 'held') => p('r-tools', 'tools', s)
const manual = (s: S = 'held') => p('r-system', 'manual ~20k', s)
const stamp = (s: S = 'cost') => p('r-stamp', 'Today is 09:…', s)
const ask = (s: S = 'held', label = 'Wi-Fi? 9') => p('r-msg', label, s)

const prices: Plate[] = [
  p('b-input', 'input $5', 'held'),
  p('b-write', 'write $6.25', 'cost'),
  p('b-read', 'read $0.50', 'ok'),
  p('b-output', 'output $25', 'held'),
]
const none = (s: S = 'idle') => p('b-none', 'no cache 102.37', s)
const cached = (s: S = 'idle') => p('b-cached', 'cached 12.65', s)
const timestamp = (s: S = 'idle') => p('b-stamp', 'timestamp 127.44', s)
const fixed = (s: S = 'ok') => p('b-fixed', 'fixed 12.69', s)

export const steps: Step[] = [
  {
    title: 'Every token has a price',
    caption:
      'The API bills per token, by kind: input, output, and two cache kinds. These prices are made up but shaped like real ones: output costs 5× input, a cache write 1.25×, a cache read 0.1×.',
    line: 1,
    request: [],
    cache: [],
    bill: prices.map((b) => ({ ...b, state: 'focus' })),
    out: [],
  },
  {
    title: 'A manual in every request',
    caption:
      'The support bot\'s system prompt is the product manual: about 20,000 tokens. The question is 9. The API keeps nothing between calls, so the whole manual goes with every request.',
    line: 30,
    request: [tools(), manual('focus'), ask()],
    cache: [],
    bill: prices,
    out: [],
  },
  {
    title: 'No cache: pay for it every time',
    caption:
      'Without caching, every request pays full input price for the manual. A thousand requests cost $102.37, and over 97% of that is the same 20,000 tokens read again and again.',
    line: 39,
    request: [tools(), manual('cost'), ask()],
    cache: [p('c-entry', 'nothing marked', 'idle')],
    bill: [none('cost')],
    out: upTo(1),
  },
  {
    title: 'Mark the prefix',
    caption:
      'cache_control on the last system block marks everything up to it as a cacheable prefix: the tools, then the system prompt. The messages after it are billed normally.',
    line: 33,
    request: [tools('focus'), manual('focus'), ask()],
    cache: [p('c-entry', 'cache_control', 'focus')],
    bill: [none()],
    out: upTo(1),
  },
  {
    title: 'The first call writes',
    caption:
      'The first request finds nothing stored. It is billed as cache_creation_input_tokens, at 1.25× input: the first call costs a bit more than without caching.',
    line: 17,
    request: [tools(), manual(), ask()],
    cache: [p('c-entry', 'miss: write', 'cost')],
    bill: [none(), p('b-usage', 'write 19,975', 'cost')],
    out: upTo(1),
  },
  {
    title: 'Every later call reads',
    caption:
      'The next 999 requests send the same bytes, find them, and pay cache_read_input_tokens at 0.1×. The usage objects show it: 19,975 written once, then read. The bill drops from $102.37 to $12.65.',
    line: 41,
    request: [tools('ok'), manual('ok'), ask()],
    cache: [p('c-entry', 'hit ×999', 'ok')],
    bill: [none(), cached('ok')],
    out: upTo(13),
  },
  {
    title: 'A timestamp at the top',
    caption:
      'Someone adds "Today is <time>" to the start of the system prompt so the bot knows the date. The bill goes to $127.44: more than with no caching at all.',
    line: 43,
    request: [tools(), stamp('focus'), manual(), ask()],
    cache: [p('c-entry', 'miss ×1000', 'cost')],
    bill: [none(), cached(), timestamp('cost')],
    ring: { pad: 'cache', row: 0 },
    out: upTo(14),
  },
  {
    title: 'One byte changes the key',
    caption:
      'The cache key is the exact serialized prefix. The clock ticks every request, so every key is new: no request ever reads, and every one pays the 1.25× write for 20,000 tokens.',
    line: 10,
    request: [tools(), stamp('cost'), manual(), ask()],
    cache: [p('c-entry', 'miss ×1000', 'cost')],
    bill: [none(), cached(), timestamp('cost')],
    ring: { pad: 'request', row: 1 },
    out: upTo(14),
  },
  {
    title: 'Move it after the prefix',
    caption:
      'The fix is order, not removal: put the time in the user message, after the cached prefix. The prefix is byte-identical again, 999 reads, $12.69.',
    line: 45,
    request: [tools('ok'), manual('ok'), ask('focus', 'Today is… 17')],
    cache: [p('c-entry', 'hit ×999', 'ok')],
    bill: [none(), cached(), timestamp(), fixed()],
    out: OUT,
  },
  {
    title: 'Stable first, volatile last',
    caption:
      'The prefix runs tools → system → messages. A change anywhere invalidates everything after it: a date, a user\'s name, a tool list in a different order, even object keys in a different order.',
    line: 10,
    request: [tools('focus'), manual('ok'), ask('held', 'Today is… 17')],
    cache: [p('c-entry', 'hit ×999', 'ok')],
    bill: [none(), cached(), timestamp(), fixed()],
    out: OUT,
  },
]
