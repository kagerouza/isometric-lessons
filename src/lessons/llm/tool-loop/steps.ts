import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/tool-loop`). Output copied verbatim; identical
 * over three runs. The model is simulated (a few rules: ask for each tool whose result it hasn't seen, then answer);
 * the loop around it is real code shaped like the Messages API.
 */
export const code = `// fake model: asks for each tool it hasn't seen
function model(messages) {
  const res = messages.flatMap((m) => m.content)
    .filter((b) => b.type === 'tool_result')
  const ask = (name) => ({ stop_reason: 'tool_use',
    content: [{ type: 'tool_use', id: 'tu_' + name,
      name, input: { id: 42 } }] })
  if (!res[0]) return ask('get_order')
  if (!res[1]) return ask('get_shipping')
  const text = res.map((b) => b.content).join('; ')
  return { stop_reason: 'end_turn',
    content: [{ type: 'text', text }] }
}
const tools = { get_shipping: () => 'ships Tue',
  get_order: ({ id }) => '#' + id + ': 1 lamp' }
function call(tools, u) {
  try {
    if (!tools[u.name]) throw Error('unknown tool')
    return { content: tools[u.name](u.input) }
  } catch (e) {
    return { content: e.message, is_error: true }
  }
}
function run(tools, keepHistory, maxTurns = 5) {
  const msgs = [{ role: 'user',
    content: 'When does order 42 arrive?' }]
  for (let turn = 1; turn <= maxTurns; turn++) {
    const { stop_reason, content } = model(msgs)
    console.log(turn, stop_reason,
      content[0].name || content[0].text)
    if (stop_reason !== 'tool_use') return
    const results = content
      .filter((b) => b.type === 'tool_use')
      .map((u) => ({ type: 'tool_result',
        tool_use_id: u.id, ...call(tools, u) }))
    if (!keepHistory) continue
    msgs.push({ role: 'assistant', content },
      { role: 'user', content: results })
  }
  console.log('stopped after', maxTurns, 'turns')
}
run(tools, true)
run(tools, false, 3)
const fail = () => { throw Error('carrier down') }
run({ ...tools, get_shipping: fail }, true)`

/** A plate on a pad. focus: in focus now · held: history at rest · ok: a result or answer · cost: repeated or failed · idle: not used. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: the messages your code keeps and resends. */
  msgs: Plate[]
  /** Middle pad: this call to the model (turn, stop_reason, the block that came back). */
  call: Plate[]
  /** Right pad: your tools and the last result. */
  tools: Plate[]
  /** Where something went wrong this step. */
  alert?: 'call' | 'tools'
}

const OUT = [
  '1 tool_use get_order',
  '2 tool_use get_shipping',
  '3 end_turn #42: 1 lamp; ships Tue',
  '1 tool_use get_order',
  '2 tool_use get_order',
  '3 tool_use get_order',
  'stopped after 3 turns',
  '1 tool_use get_order',
  '2 tool_use get_shipping',
  '3 end_turn #42: 1 lamp; carrier down',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const p = (id: string, label: string, state: S = 'held'): Plate => ({ id, label, state })
const user = (s: S = 'held') => p('m-user', 'user: ETA #42?', s)
const ask1 = (s: S = 'held') => p('m-a1', 'tool_use order', s)
const res1 = (s: S = 'held') => p('m-r1', 'tool_result', s)
const ask2 = (s: S = 'held') => p('m-a2', 'tool_use ship', s)
const res2 = (s: S = 'held') => p('m-r2', 'tool_result', s)
const turn = (n: string, s: S = 'held') => p('c-turn', `turn ${n}`, s)
const stop = (label: string, s: S) => p('c-stop', label, s)
const block = (label: string, s: S) => p('c-block', label, s)
const order = (s: S = 'idle') => p('t-order', 'get_order', s)
const ship = (s: S = 'idle') => p('t-ship', 'get_shipping', s)
const result = (label: string, s: S) => p('t-out', label, s)

export const steps: Step[] = [
  {
    title: 'A question and a list of tools',
    caption:
      'The history starts as one user message. The real request also lists each tool by name, description and input schema. The model sees that list, never your functions.',
    line: 25,
    msgs: [user('focus')],
    call: [turn('1 · 1 msg')],
    tools: [order(), ship()],
    out: [],
  },
  {
    title: 'The model asks, it doesn’t run',
    caption:
      'The reply has stop_reason "tool_use" and a tool_use block: a name, an id and input { id: 42 }. Nothing has run yet. It is a request addressed to your code.',
    line: 29,
    msgs: [user()],
    call: [turn('1 · 1 msg'), stop('tool_use', 'focus'), block('get_order', 'focus')],
    tools: [order(), ship()],
    out: upTo(1),
  },
  {
    title: 'Your code runs the tool',
    caption:
      'call looks the name up in your tools map and runs it with the model’s input. Your code decides what runs, with your permissions, on your server.',
    line: 19,
    msgs: [user()],
    call: [turn('1 · 1 msg'), stop('tool_use', 'held'), block('get_order', 'held')],
    tools: [order('focus'), ship(), result('#42: 1 lamp', 'ok')],
    out: upTo(1),
  },
  {
    title: 'Send back both halves',
    caption:
      'Append the assistant turn as it came, then a user message with a tool_result whose tool_use_id matches the tool_use id. The API is stateless: this history is all the model will know.',
    line: 37,
    msgs: [user(), ask1('focus'), res1('focus')],
    call: [turn('1 · 1 msg'), stop('tool_use', 'held'), block('get_order', 'held')],
    tools: [order('ok'), ship(), result('#42: 1 lamp', 'ok')],
    out: upTo(1),
  },
  {
    title: 'Round two',
    caption:
      'The next call resends all three messages. The model sees the order and asks for get_shipping. The loop keeps going for as long as stop_reason is "tool_use".',
    line: 29,
    msgs: [user(), ask1(), res1()],
    call: [turn('2 · 3 msgs', 'focus'), stop('tool_use', 'focus'), block('get_shipping', 'focus')],
    tools: [order('ok'), ship('focus'), result('ships Tue', 'ok')],
    out: upTo(2),
  },
  {
    title: 'end_turn ends the loop',
    caption:
      'With both results in the history, the model answers in text and stop_reason is "end_turn", so run returns. One user question took three model calls.',
    line: 31,
    msgs: [user(), ask1(), res1(), ask2(), res2()],
    call: [turn('3 · 5 msgs'), stop('end_turn', 'ok'), block('text answer', 'ok')],
    tools: [order('ok'), ship('ok'), result('ships Tue', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Forget the history',
    caption:
      'The second run runs the tool but never appends the round. Every call sends the same single message, so the model asks for get_order again, and again. Each of those calls is billed.',
    line: 36,
    msgs: [user()],
    call: [turn('3 · 1 msg', 'cost'), stop('tool_use', 'cost'), block('get_order', 'cost')],
    tools: [order('cost'), ship(), result('#42: 1 lamp', 'ok')],
    out: upTo(6),
  },
  {
    title: 'A turn limit stops it',
    caption:
      'maxTurns is the guard. After 3 turns the loop gives up and says so instead of spinning forever. Real agents set it higher, around 10 to 50, and cap tokens or cost per task too.',
    line: 40,
    msgs: [user()],
    call: [turn('3 of 3', 'cost'), stop('stopped', 'cost'), block('get_order', 'idle')],
    tools: [order('idle'), ship(), result('#42: 1 lamp', 'idle')],
    alert: 'call',
    out: upTo(7),
  },
  {
    title: 'A tool throws',
    caption:
      'In the third run get_shipping throws. call catches it and returns the message as a tool_result with is_error: true. The loop goes on instead of failing the whole request with a 500.',
    line: 21,
    msgs: [user(), ask1(), res1(), ask2(), p('m-r2', 'is_error: true', 'cost')],
    call: [turn('2 · 3 msgs'), stop('tool_use', 'held'), block('get_shipping', 'held')],
    tools: [order('ok'), ship('cost'), result('carrier down', 'cost')],
    alert: 'tools',
    out: upTo(9),
  },
  {
    title: 'The model works around it',
    caption:
      'The model reads the error like any other result and answers with what it has. A real model might retry with other input or tell the user the date is unknown. Either way, your loop stayed up.',
    line: 31,
    msgs: [user(), ask1(), res1(), ask2(), p('m-r2', 'is_error: true', 'held')],
    call: [turn('3 · 5 msgs'), stop('end_turn', 'ok'), block('text answer', 'ok')],
    tools: [order('ok'), ship('cost'), result('carrier down', 'cost')],
    out: OUT,
  },
]
