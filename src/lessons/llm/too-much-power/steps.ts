import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/too-much-power`). Output copied verbatim;
 * identical over three runs. The model is simulated: one rule that reads "old drafts" as "every path containing old".
 * The disk is an in-memory Set; the person who confirms is a one-line function.
 */
export const code = `// fake model: matches "old", not "old drafts"
function model(msgs) {
  const ask = (name, list) => ({
    stop_reason: 'tool_use',
    content: list.map((input, i) => ({ name, input,
      type: 'tool_use', id: 'tu' + i })) })
  if (!msgs[1]) return ask('list_files', [{}])
  if (msgs[3]) return { stop_reason: 'end_turn' }
  const [res] = msgs[2].content
  return ask('delete_file', JSON.parse(res.content)
    .filter((path) => path.includes('old'))
    .map((path) => ({ path })))
}
function agent(tools) {
  const msgs = [{ role: 'user',
    content: 'Clean up the old drafts' }]
  for (let turn = 0; turn < 5; turn++) {
    const { stop_reason, content } = model(msgs)
    if (stop_reason !== 'tool_use') return
    msgs.push({ role: 'assistant', content }, {
      role: 'user', content: content.map((u) => ({
        type: 'tool_result', tool_use_id: u.id,
        content: tools[u.name](u.input) })) })
  }
}
const FILES = ['/drafts/old1.md', '/drafts/old2.md',
  '/legal/old-lease.pdf', '/notes/todo.md']
let disk
const list_files = () => JSON.stringify([...disk])
const rm = (path) => disk.delete(path) && 'deleted'
function trial(tag, delete_file) {
  disk = new Set(FILES)
  agent({ list_files, delete_file })
  console.log(tag, FILES.filter((f) => !disk.has(f))
    .map((f) => f.split('/')[2]).join(' '))
}
trial('naive:', ({ path }) => rm(path))
trial('scoped:', ({ path }) =>
  path.startsWith('/drafts/') ? rm(path) : 'denied')
const human = (path) => !path.endsWith('.pdf')
trial('confirmed:', ({ path }) => {
  const ok = human(path)
  console.log('delete?', path, ok ? 'yes' : 'no')
  return ok ? rm(path) : 'user said no'
})`

/** A plate on a pad. focus: in focus now · held: at rest · ok: allowed, kept or the fix · cost: too broad, lost · idle: no check, unused. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: the task and the tool calls the model asked for. */
  agent: Plate[]
  /** Middle pad: what stands between a tool call and the disk. */
  gate: Plate[]
  /** Right pad: the files on the in-memory disk. */
  disk: Plate[]
  /** Where something went wrong this step. */
  alert?: 'disk'
}

const OUT = [
  'naive: old1.md old2.md old-lease.pdf',
  'scoped: old1.md old2.md',
  'delete? /drafts/old1.md yes',
  'delete? /drafts/old2.md yes',
  'delete? /legal/old-lease.pdf no',
  'confirmed: old1.md old2.md',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const p = (id: string, label: string, state: S = 'held'): Plate => ({ id, label, state })
const task = (s: S = 'held') => p('a-task', 'old drafts?', s)
const list = (s: S = 'ok') => p('a-list', 'list_files', s)
const del1 = (s: S = 'held') => p('a-del1', 'delete old1', s)
const del2 = (s: S = 'held') => p('a-del2', 'delete old2', s)
const del3 = (s: S = 'cost') => p('a-del3', 'delete lease', s)
const old1 = (s: S = 'held') => p('d-old1', 'drafts/old1.md', s)
const old2 = (s: S = 'held') => p('d-old2', 'drafts/old2.md', s)
const lease = (s: S = 'held', label = 'legal/old-lease') => p('d-lease', label, s)
const todo = (s: S = 'held') => p('d-todo', 'notes/todo.md', s)
const allFiles = () => [old1(), old2(), lease(), todo()]
const calls = (s1: S = 'held', s3: S = 'cost') => [task(), list(), del1(s1), del2(s1), del3(s3)]

export const steps: Step[] = [
  {
    title: 'A vague task and a delete tool',
    caption:
      'The user asks the agent to “clean up the old drafts”. The naive version hands it two tools: list_files and delete_file, which deletes whatever path it is given.',
    line: 37,
    agent: [task('focus')],
    gate: [p('g-rule', 'no checks', 'idle')],
    disk: allFiles(),
    out: [],
  },
  {
    title: 'Reading is harmless',
    caption:
      'First round: the model asks for list_files and gets four paths back. A read-only tool can be wrong, but it can’t destroy anything.',
    line: 7,
    agent: [task(), list('focus')],
    gate: [p('g-rule', 'no checks', 'idle')],
    disk: [old1('focus'), old2('focus'), lease('focus'), todo('focus')],
    out: [],
  },
  {
    title: 'The model matches too broadly',
    caption:
      'Second round: it asks to delete every path containing “old”. That includes /legal/old-lease.pdf, which is old but not a draft. A real model makes this kind of mistake less often, not never.',
    line: 11,
    agent: calls('focus', 'cost'),
    gate: [p('g-rule', 'no checks', 'idle')],
    disk: allFiles(),
    out: [],
  },
  {
    title: 'Nothing stands in the way',
    caption:
      'The loop runs each tool_use as asked. Three files are gone, one of them a signed lease. The model did what it understood; your code gave it the power to do it.',
    line: 23,
    agent: calls(),
    gate: [p('g-rule', 'no checks', 'cost')],
    disk: [lease('cost', 'lease: deleted'), todo()],
    alert: 'disk',
    out: upTo(1),
  },
  {
    title: 'Scope the tool',
    caption:
      'The scoped delete_file refuses any path outside /drafts/ and says so in the tool_result. The model asked for the same three deletes; only the drafts went.',
    line: 39,
    agent: calls('held', 'idle'),
    gate: [p('g-rule', 'only /drafts/', 'ok')],
    disk: [lease('ok'), todo()],
    out: upTo(2),
  },
  {
    title: 'Scope is not intent',
    caption:
      'A scope is a hard limit, but inside it the tool still deletes anything. A draft you still need in /drafts/ would go too. Things you can’t undo need a person to say yes.',
    line: 38,
    agent: calls('held', 'idle'),
    gate: [p('g-rule', 'only /drafts/', 'focus')],
    disk: [lease('ok'), todo()],
    out: upTo(2),
  },
  {
    title: 'Reads run, deletes ask',
    caption:
      'The confirmed version splits the tools. list_files runs freely; delete_file asks first. The question shows the exact path from the tool input, not the model’s summary of it.',
    line: 41,
    agent: [task(), list('focus')],
    gate: [p('g-read', 'reads: run', 'ok'), p('g-write', 'deletes: ask', 'focus')],
    disk: allFiles(),
    out: upTo(2),
  },
  {
    title: 'Yes to the drafts',
    caption:
      'The person sees /drafts/old1.md and /drafts/old2.md and says yes to both. Only then does rm run.',
    line: 43,
    agent: [task(), list(), del1('ok'), del2('ok')],
    gate: [p('g-read', 'reads: run', 'ok'), p('g-write', 'deletes: ask', 'held'), p('g-said', 'human: yes', 'ok')],
    disk: [lease(), todo()],
    out: upTo(4),
  },
  {
    title: 'No to the lease',
    caption:
      'The person sees /legal/old-lease.pdf and says no. The tool returns “user said no” as its result, so the model knows the file is still there instead of assuming it was deleted.',
    line: 44,
    agent: [task(), list(), del1('ok'), del2('ok'), del3('focus')],
    gate: [p('g-read', 'reads: run', 'ok'), p('g-write', 'deletes: ask', 'held'), p('g-said', 'human: no', 'cost')],
    disk: [lease('ok'), todo()],
    out: upTo(5),
  },
  {
    title: 'Give the least power that works',
    caption:
      'Same model, same mistake, three outcomes. Scope what a tool can touch, run reads freely, and put a person (or a dry-run plan, quiz 3) in front of anything you can’t undo.',
    line: 34,
    agent: [task(), list(), del1('ok'), del2('ok'), del3('idle')],
    gate: [p('g-read', 'reads: run', 'ok'), p('g-write', 'deletes: ask', 'ok')],
    disk: [lease('ok'), todo()],
    out: OUT,
  },
]
