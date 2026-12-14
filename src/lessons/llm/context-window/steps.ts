import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/context-window`). Output copied verbatim;
 * identical over three runs. The model is a few rules (simulated on purpose) and words stand in for tokens, so the
 * counts are illustrative. Everything around the model (the history, the trim, the bill) is real code.
 */
export const code = `// Words stand in for tokens (illustrative only).
const words = (s) => s.split(' ').filter(Boolean)
  .length
const count = (msgs) => msgs
  .reduce((n, m) => n + words(m.content), 0)

// fake model: knows only what this call sends.
function model({ system, messages }) {
  const last = messages.at(-1).content
  if (!last.endsWith('?')) return 'Noted.'
  const all = system + ' ' + messages
    .map((m) => m.content).join(' ')
  const id = all.match(/order id is (\\d+)/)
  return id ? \`Order \${id[1]} ships today.\`
    : 'Which order? I have no id.'
}

const LIMIT = 24 // the context window
function trim(msgs, room) {
  const out = [...msgs]
  while (count(out) > room) out.splice(0, 2)
  return out
}
function chat(system, turns) {
  const history = []
  let paid = 0
  for (const text of turns) {
    history.push({ role: 'user', content: text })
    const room = LIMIT - words(system)
    const messages = trim(history, room)
    const sent = words(system) + count(messages)
    paid += sent
    const reply = model({ system, messages })
    history.push({ role: 'assistant',
      content: reply })
    console.log(sent, 'in →', reply)
  }
  console.log('paid for', paid)
}
const turns = ['Hi, my order id is 42.',
  'It is a blue desk lamp.',
  'I paid by card last Monday.',
  'Where is my order now?']
chat('', turns)
chat('The order id is 42.', turns)`

/** A plate on a pad. focus: in focus now · held: at rest · ok: pinned or right · cost: dropped, wrong or the bill · idle: outside the window. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: the history your code keeps, oldest first. */
  history: Plate[]
  /** Middle pad: what this call sends (the system prompt first, then the messages). */
  window: Plate[]
  /** Words sent in this call, out of LIMIT (24). */
  used: number
  /** Right pad: the reply, then the bill. */
  reply: Plate[]
}

const OUT = [
  '6 in → Noted.',
  '13 in → Noted.',
  '20 in → Noted.',
  '19 in → Which order? I have no id.',
  'paid for 58',
  '11 in → Noted.',
  '18 in → Noted.',
  '18 in → Noted.',
  '24 in → Order 42 ships today.',
  'paid for 71',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const LABEL: Record<string, string> = {
  u1: 'u: id is 42',
  a1: 'a: Noted.',
  u2: 'u: blue lamp',
  a2: 'a: Noted.',
  u3: 'u: paid card',
  a3: 'a: Noted.',
  u4: 'u: where?',
}
/** The history: each message's state by key; messages not listed are not in the history yet. */
const hist = (states: Record<string, S>): Plate[] =>
  Object.entries(states).map(([k, state]) => ({ id: `h-${k}`, label: LABEL[k], state }))
const win = (states: Record<string, S>): Plate[] =>
  Object.entries(states).map(([k, state]) =>
    k === 'sys' ? { id: 'w-sys', label: 'sys: id is 42', state } : { id: `w-${k}`, label: LABEL[k], state },
  )
const reply = (label: string, state: S): Plate => ({ id: 'r-reply', label, state })
const sent = (n: number, state: S = 'held'): Plate => ({ id: 'r-in', label: `in: ${n}`, state })
const paid = (n: number): Plate => ({ id: 'r-paid', label: `paid: ${n}`, state: 'cost' })

export const steps: Step[] = [
  {
    title: 'The model is a function',
    caption:
      'The model gets one argument: what this call sends. It keeps nothing between calls, no memory of the user, no notes. Whatever it should know, your code has to put in the request.',
    line: 8,
    history: hist({ u1: 'focus' }),
    window: [],
    used: 0,
    reply: [],
    out: [],
  },
  {
    title: 'Turn 1: one message',
    caption:
      'The user says their order id is 42. Your code pushes it onto history and sends history: 6 words in, "Noted." back. The reply goes onto history too.',
    line: 36,
    history: hist({ u1: 'held', a1: 'held' }),
    window: win({ u1: 'focus' }),
    used: 6,
    reply: [reply('Noted.', 'held'), sent(6)],
    out: upTo(1),
  },
  {
    title: 'Turn 2: everything again',
    caption:
      'The next call sends the first message, the reply and the new message: 13 words. The model has never seen turn 1; it reads it again, for the first time, every call.',
    line: 30,
    history: hist({ u1: 'held', a1: 'held', u2: 'held', a2: 'held' }),
    window: win({ u1: 'held', a1: 'held', u2: 'focus' }),
    used: 13,
    reply: [reply('Noted.', 'held'), sent(13)],
    out: upTo(2),
  },
  {
    title: 'Each call pays for the past',
    caption:
      'Turn 3 sends 20 words for a 6-word message. Input grows with every turn, because every call carries the whole conversation, and you pay for all of it each time.',
    line: 32,
    history: hist({ u1: 'held', a1: 'held', u2: 'held', a2: 'held', u3: 'held', a3: 'held' }),
    window: win({ u1: 'held', a1: 'held', u2: 'held', a2: 'held', u3: 'focus' }),
    used: 20,
    reply: [reply('Noted.', 'held'), sent(20, 'cost')],
    out: upTo(3),
  },
  {
    title: 'Turn 4 does not fit',
    caption:
      'With the question, history is 26 words and the window holds 24. The naive trim drops the oldest turn until it fits. The oldest turn is the one that held the order id.',
    line: 21,
    history: hist({ u1: 'cost', a1: 'cost', u2: 'held', a2: 'held', u3: 'held', a3: 'held', u4: 'focus' }),
    window: win({ u2: 'held', a2: 'held', u3: 'held', a3: 'held', u4: 'focus' }),
    used: 19,
    reply: [],
    out: upTo(3),
  },
  {
    title: 'An answer without the fact',
    caption:
      '"Where is my order now?" The id is still in your history array, but not in this request, so for the model it does not exist. No error, no warning: just a worse answer.',
    line: 15,
    history: hist({ u1: 'cost', a1: 'cost', u2: 'held', a2: 'held', u3: 'held', a3: 'held', u4: 'held' }),
    window: win({ u2: 'held', a2: 'held', u3: 'held', a3: 'held', u4: 'held' }),
    used: 19,
    reply: [reply('Which order?', 'cost'), sent(19)],
    out: upTo(4),
  },
  {
    title: 'The bill',
    caption:
      'The user typed 23 words. You paid for 58, because every message rides along on each later call: the first three times, the second three times. Cost grows faster than the chat.',
    line: 38,
    history: hist({ u1: 'cost', a1: 'cost', u2: 'held', a2: 'held', u3: 'held', a3: 'held', u4: 'held' }),
    window: win({ u2: 'held', a2: 'held', u3: 'held', a3: 'held', u4: 'held' }),
    used: 19,
    reply: [reply('Which order?', 'cost'), sent(19), paid(58)],
    out: upTo(5),
  },
  {
    title: 'Pin what must survive',
    caption:
      'Second run: the id goes into the system prompt. It is sent on every call and never trimmed; the trim only gets the room that is left (19 words) for the messages.',
    line: 29,
    history: hist({ u1: 'idle', a1: 'idle', u2: 'held', a2: 'held', u3: 'focus' }),
    window: win({ sys: 'ok', u2: 'held', a2: 'held', u3: 'focus' }),
    used: 18,
    reply: [reply('Noted.', 'held'), sent(18)],
    out: upTo(8),
  },
  {
    title: 'Same trim, right answer',
    caption:
      'Turn 1 is still outside the window, but the fact it carried is pinned. The model reads "order id is 42" in the system prompt and answers with it.',
    line: 14,
    history: hist({ u1: 'idle', a1: 'idle', u2: 'held', a2: 'held', u3: 'held', a3: 'held', u4: 'held' }),
    window: win({ sys: 'ok', u2: 'held', a2: 'held', u3: 'held', a3: 'held', u4: 'focus' }),
    used: 24,
    reply: [reply('Order 42 ships', 'ok'), sent(24)],
    out: upTo(9),
  },
  {
    title: 'Pinning is not free',
    caption:
      'The fix costs 71 instead of 58: the system prompt is paid on every call. Keep it short, and summarise middle turns instead of keeping them whole. Real windows are 1M tokens; the trim still comes.',
    line: 38,
    history: hist({ u1: 'idle', a1: 'idle', u2: 'held', a2: 'held', u3: 'held', a3: 'held', u4: 'held' }),
    window: win({ sys: 'ok', u2: 'held', a2: 'held', u3: 'held', a3: 'held', u4: 'held' }),
    used: 24,
    reply: [reply('Order 42 ships', 'ok'), sent(24), paid(71)],
    out: OUT,
  },
]
