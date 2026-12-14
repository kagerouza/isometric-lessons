import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/rag-chunking`). Output copied verbatim;
 * identical over three runs. The model is fake (it reads the retrieved line that shares most words with the question and
 * names a number of days); chunking, scoring and top-k retrieval are real code. Retrieval counts shared words instead of
 * comparing embeddings, to keep the sample short: the failure is the same.
 */
export const code = `const doc = \`# Returns FAQ
How many days do I have to return an item?
# Other items
Most items can be returned within 30 days.
# Laptops
Laptops can be returned within 14 days.\`
const byWords = (n) => doc.split(' ')
  .reduce((c, w, i) => (i % n ? c[c.length - 1]
    += ' ' + w : c.push(w), c), [])
const byHeading = () => doc.split(/\\n(?=# )/)
// Retrieval: shared words stand in for vectors.
const words = (t) => t.toLowerCase().split(/\\W+/)
  .filter((w) => w.length > 3)
  .map((w) => w.replace(/(s|ed)$/, ''))
const score = (q, t) => new Set(words(q)
  .filter((w) => words(t).includes(w))).size
const retrieve = (q, chunks, k) => chunks
  .map((text, id) => ({ id, text }))
  .sort((a, b) =>
    score(q, b.text) - score(q, a.text))
  .slice(0, k)
// fake model: reads the best line with N days.
function model(q, hits) {
  const [best] = hits
    .flatMap((h) => h.text.split('\\n')
      .map((line) => ({ id: h.id, line })))
    .filter((l) => /\\d+ days/.test(l.line))
    .sort((a, b) =>
      score(q, b.line) - score(q, a.line))
  if (!best) return "I don't know"
  const days = best.line.match(/\\d+ days/)[0]
  return \`\${days} (chunk \${best.id})\`
}
const q =
  'How many days do I have to return a laptop?'
function ask(label, chunks, k) {
  console.log(label)
  const hits = retrieve(q, chunks, k)
  for (const h of hits) console.log(\` [\${h.id}] …\`
    + h.text.slice(-20).replace(/\\n/g, ' / '))
  console.log(' →', model(q, hits))
}
ask('13 words, k=2', byWords(13), 2)
ask('headings, k=1', byHeading(), 1)
ask('headings, k=2', byHeading(), 2)`

/** A plate on a pad. focus: in focus now · held: at rest · ok: retrieved and relevant, the right answer · cost: wrong or lost · idle: not retrieved. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: the document, cut into chunks. */
  chunks: Plate[]
  /** Middle pad: the chunks retrieved into the model's context (top-k). */
  context: Plate[]
  /** Right pad: the question and the model's answer. */
  answer: Plate[]
  /** An alert ring around one plate: which pad and which row. */
  ring?: { pad: 'chunks' | 'context' | 'answer'; row: number }
}

const OUT = [
  '13 words, k=2',
  ' [0] …urn an item? / # Other',
  ' [1] …n be returned within',
  ' → 30 days (chunk 1)',
  'headings, k=1',
  ' [0] …e to return an item?',
  " → I don't know",
  'headings, k=2',
  ' [0] …e to return an item?',
  ' [2] …rned within 14 days.',
  ' → 14 days (chunk 2)',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const p = (id: string, label: string, state: S = 'held'): Plate => ({ id, label, state })

// The whole document, then the two ways of cutting it. Ids stay the same when a chunk moves into the context.
const sections = (s: S = 'focus'): Plate[] => [
  p('doc-faq', '# Returns FAQ', s),
  p('doc-other', '# Other items', s),
  p('doc-laptops', '# Laptops', s),
]
const w0 = (s: S = 'held', label = '[0] …# Other') => p('w-0', label, s)
const w1 = (s: S = 'held', label = '[1] …within') => p('w-1', label, s)
const w2 = (s: S = 'held', label = '[2] 14 days.') => p('w-2', label, s)
const h0 = (s: S = 'held', label = '[0] # Returns') => p('h-0', label, s)
const h1 = (s: S = 'held', label = '[1] # Other') => p('h-1', label, s)
const h2 = (s: S = 'held', label = '[2] # Laptops') => p('h-2', label, s)
const question = (s: S = 'held') => p('a-q', 'How many days…', s)
const reply = (label: string, s: S) => p('a-reply', label, s)

export const steps: Step[] = [
  {
    title: 'One document, three sections',
    caption:
      'A short returns policy: an FAQ heading that repeats the question, a rule for most items (30 days) and a rule for laptops (14 days). The question is "How many days do I have to return a laptop?"',
    line: 1,
    chunks: sections(),
    context: [],
    answer: [question('focus')],
    out: [],
  },
  {
    title: 'Cut every 13 words',
    caption:
      'Retrieval works on chunks, so the document is cut first. Every 13 words is simple and blind: chunk 1 ends "Laptops can be returned within" and chunk 2 is just "14 days."',
    line: 7,
    chunks: [w0(), w1('cost'), w2('cost')],
    context: [],
    answer: [question()],
    ring: { pad: 'chunks', row: 1 },
    out: [],
  },
  {
    title: 'Score every chunk',
    caption:
      'Each chunk is scored against the question. Here it is shared words; in production it is the cosine between embeddings, as in the previous lesson. Chunk 2 says "14 days" and nothing else, so it scores 1.',
    line: 15,
    chunks: [w0('focus', '[0] score 4'), w1('focus', '[1] score 3'), w2('focus', '[2] score 1')],
    context: [],
    answer: [question()],
    out: [],
  },
  {
    title: 'Keep the top two',
    caption:
      'Only the best k chunks go into the prompt. With k = 2 that is chunks 0 and 1. The number 14 is in chunk 2, which never gets retrieved.',
    line: 21,
    chunks: [w2('idle')],
    context: [w0('held'), w1('held')],
    answer: [question()],
    ring: { pad: 'chunks', row: 0 },
    out: upTo(3),
  },
  {
    title: 'Fluent and wrong',
    caption:
      'The model reads what it was given. The only line with a number of days is "Most items can be returned within 30 days", so it answers 30 days. Nothing in the pipeline failed loudly.',
    line: 31,
    chunks: [w2('idle')],
    context: [w0('idle'), w1('cost')],
    answer: [question(), reply('30 days (1)', 'cost')],
    ring: { pad: 'answer', row: 1 },
    out: upTo(4),
  },
  {
    title: 'Cut on headings instead',
    caption:
      'Splitting at each "# " heading keeps every rule whole and its heading with it: "# Laptops / Laptops can be returned within 14 days." The document already told us where its pieces are.',
    line: 10,
    chunks: [h0(), h1(), h2('ok')],
    context: [],
    answer: [question()],
    out: upTo(4),
  },
  {
    title: 'k = 1 is too few',
    caption:
      'The FAQ heading repeats the question\'s own words, so it scores 4 against the laptop rule\'s 3 and takes the only slot. No line in it has a number: the model says "I don\'t know".',
    line: 44,
    chunks: [h1('idle'), h2('idle')],
    context: [h0('focus')],
    answer: [question(), reply("I don't know", 'cost')],
    ring: { pad: 'chunks', row: 1 },
    out: upTo(7),
  },
  {
    title: 'k = 2: the right chunk arrives',
    caption:
      'With two slots the laptop rule comes in second, whole. The model reads "Laptops can be returned within 14 days." and answers 14 days.',
    line: 45,
    chunks: [h1('idle')],
    context: [h0('held'), h2('ok')],
    answer: [question(), reply('14 days (2)', 'ok')],
    out: OUT,
  },
  {
    title: 'Cite the chunk',
    caption:
      'The answer names its chunk. You can show the source to the user, and when an answer is wrong you can see at once whether retrieval brought the wrong text or the model misread the right one.',
    line: 32,
    chunks: [h1('idle')],
    context: [h0('held'), h2('ok')],
    answer: [question(), reply('14 days (2)', 'focus')],
    out: OUT,
  },
  {
    title: 'Test retrieval on its own',
    caption:
      'Before blaming the model, check retrieval: for each test question, is the chunk with the answer in the top k? That check needs no model call, is cheap to run on every change, and would have caught both failures.',
    line: 38,
    chunks: [h1('idle')],
    context: [h0('held'), h2('focus')],
    answer: [question(), reply('14 days (2)', 'ok')],
    out: OUT,
  },
]
