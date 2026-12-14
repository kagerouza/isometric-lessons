import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/embeddings`). Output copied verbatim; identical
 * over three runs. The embedding model is fake (it counts known words on four concept axes instead of returning ~1,000
 * learned numbers); the cosine similarity, the ranking and the keyword search are real code.
 */
export const code = `// fake model: counts known words per concept.
const CONCEPT = {
  refund: 0, refunds: 0, card: 0, charged: 0,
  cash: 0, money: 0, parcel: 1, parcels: 1,
  delivery: 1, track: 1, resend: 1, password: 2,
  account: 2, locked: 2, days: 3, date: 3, late: 3,
}
const embed = (text) => {
  const v = [0, 0, 0, 0] // money, ship, login, time
  for (const w of text.toLowerCase().split(/\\W+/))
    if (w in CONCEPT) v[CONCEPT[w]]++
  return v
}
const dot = (a, b) =>
  a.reduce((s, x, i) => s + x * b[i], 0)
const cos = (a, b) =>
  dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b))
const docs = {
  refunds: 'Refunds go to your card in 5 days',
  tracking: 'Track a parcel and its delivery date',
  login: 'Locked out? Reset the account password',
  lost: 'Lost parcels: we refund or resend',
}
const stored = Object.entries(docs)
  .map(([id, text]) => ({ id, v: embed(text) }))
function search(query, model = embed) {
  const q = model(query)
  return stored
    .map((d) => [d.id, cos(q, d.v)])
    .sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([id, s]) => id + ' ' + s.toFixed(2))
    .join(', ')
}
const words = (t) => t.toLowerCase().split(/\\W+/)
const keyword = (q) => Object.keys(docs)
  .filter((id) => words(q).some((w) =>
    w && words(docs[id]).includes(w)))
const billing = 'Charged twice, where is my cash?'
console.log('keyword:', keyword(billing))
console.log(search(billing))
console.log(search('Late parcel delivery, money?'))
// v2 of the model, used for the query only:
const v2 = (t) =>
  embed(t).map((_, i, v) => v[[1, 3, 0, 2][i]])
console.log(search(billing, v2))`

/** A plate on a pad. focus: in focus now · held: at rest · ok: retrieved and relevant · cost: wrong or nothing found · idle: not retrieved. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: the text your code sends, and its vector. */
  query: Plate[]
  /** Middle pad: the embedding model and the comparison. */
  model: Plate[]
  /** Right pad: the stored articles, with their vectors or scores. */
  docs: Plate[]
  /** Draw an alert ring around the right pad's top result. */
  alert?: boolean
}

const OUT = [
  'keyword: []',
  'refunds 0.89, lost 0.45, tracking 0.00',
  'lost 0.91, tracking 0.90, refunds 0.55',
  'login 1.00, refunds 0.00, tracking 0.00',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const p = (id: string, label: string, state: S = 'held'): Plate => ({ id, label, state })

const article = (s: S = 'focus') => p('q-article', 'Refunds go t…', s)
const billing = (s: S = 'focus') => p('q-text', 'Charged twic…', s)
const late = (s: S = 'focus') => p('q-text', 'Late parcel…', s)
const vec = (label: string, s: S = 'focus') => p('q-vec', label, s)
const v1 = (s: S = 'held') => p('m-model', 'model v1', s)
const v2 = (s: S = 'cost') => p('m-model', 'model v2', s)
const op = (label: string, s: S = 'focus') => p('m-op', label, s)

/** The four stored articles with their vectors (money, ship, login, time). */
const vectors = (s: S = 'held'): Plate[] => [
  p('d-refunds', 'refunds 2,0,0,1', s),
  p('d-tracking', 'tracking 0,3,0,1', s),
  p('d-login', 'login 0,0,3,0', s),
  p('d-lost', 'lost 1,2,0,0', s),
]
/** The articles ranked, best first: [id, score, state]. */
const ranked = (rows: [string, string, S][]): Plate[] => rows.map(([id, score, s]) => p(`d-${id}`, `${id} ${score}`, s))

export const steps: Step[] = [
  {
    title: 'Text becomes numbers',
    caption:
      'An embedding model reads text and returns a list of numbers. A real one returns about a thousand; this fake one returns four: how many words it knows about money, shipping, login and time.',
    line: 8,
    query: [article()],
    model: [v1('focus'), op('embed()')],
    docs: [p('d-refunds', 'refunds 2,0,0,1', 'focus')],
    out: [],
  },
  {
    title: 'Embed the articles once',
    caption:
      'Every help article is embedded once, ahead of time, and the vectors are stored, usually in a vector database. At search time only the query is embedded.',
    line: 24,
    query: [article('idle')],
    model: [v1('focus'), op('embed()')],
    docs: vectors('held'),
    out: [],
  },
  {
    title: 'Keyword search finds nothing',
    caption:
      'A customer writes "Charged twice, where is my cash?". No article contains charged, twice, where, is, my or cash, so keyword search returns an empty list, though the refunds article is the answer.',
    line: 39,
    query: [billing()],
    model: [v1(), op('keyword match', 'cost')],
    docs: vectors('idle'),
    out: upTo(1),
  },
  {
    title: 'Embed the query',
    caption:
      'Search embeds the query with the same model. "charged" and "cash" both land on the money axis: [2, 0, 0, 0]. No word in common with any article, but a direction in common with two.',
    line: 27,
    query: [billing('held'), vec('2,0,0,0')],
    model: [v1('focus'), op('embed()')],
    docs: vectors(),
    out: upTo(1),
  },
  {
    title: 'Compare directions, not words',
    caption:
      'Cosine similarity is the dot product divided by both lengths: 1 means the same direction, 0 means nothing in common. Dividing by length stops a long article winning just because it has more words.',
    line: 17,
    query: [billing('held'), vec('2,0,0,0', 'held')],
    model: [v1(), op('cosine')],
    docs: vectors(),
    out: upTo(1),
  },
  {
    title: 'Meaning wins',
    caption:
      'refunds scores 0.89 and comes first; lost parcels 0.45, because it mentions a refund too. A question with no word in common with the article still found it. That is what embeddings are for.',
    line: 40,
    query: [billing('held'), vec('2,0,0,0', 'held')],
    model: [v1(), op('cosine', 'held')],
    docs: ranked([
      ['refunds', '0.89', 'ok'],
      ['lost', '0.45', 'held'],
      ['tracking', '0.00', 'idle'],
      ['login', '0.00', 'idle'],
    ]),
    out: upTo(2),
  },
  {
    title: 'A near tie',
    caption:
      '"Late parcel delivery, money?" scores lost 0.91 and tracking 0.90. A gap that small is noise, not a verdict. Pass the top few to the model and let it read them, not only the first.',
    line: 41,
    query: [late(), vec('1,2,0,1', 'held')],
    model: [v1(), op('cosine', 'held')],
    docs: ranked([
      ['lost', '0.91', 'ok'],
      ['tracking', '0.90', 'ok'],
      ['refunds', '0.55', 'held'],
      ['login', '0.00', 'idle'],
    ]),
    out: upTo(3),
  },
  {
    title: 'A new model for the query',
    caption:
      'Someone upgrades the model for queries but keeps the stored vectors. v2 also returns four numbers, so nothing throws. Its positions just mean something else: money is now the third number.',
    line: 44,
    query: [billing('held'), vec('0,0,2,0', 'cost')],
    model: [v2('cost'), op('embed()', 'focus')],
    docs: vectors(),
    out: upTo(3),
  },
  {
    title: 'Confident nonsense',
    caption:
      'The billing question now matches the password article with a perfect 1.00. Vectors from two models, or two versions of one, live in different spaces: comparing them gives numbers, not meaning.',
    line: 45,
    query: [billing('held'), vec('0,0,2,0', 'cost')],
    model: [v2('cost'), op('cosine')],
    docs: ranked([
      ['login', '1.00', 'cost'],
      ['refunds', '0.00', 'idle'],
      ['tracking', '0.00', 'idle'],
      ['lost', '0.00', 'idle'],
    ]),
    alert: true,
    out: OUT,
  },
  {
    title: 'Keep the model with the vectors',
    caption:
      'The fix is bookkeeping. Store the model name beside every vector, refuse to compare across models, and re-embed every article when you switch. Same model on both sides, as on line 40.',
    line: 25,
    query: [billing('held'), vec('2,0,0,0', 'ok')],
    model: [v1('ok'), op('cosine', 'held')],
    docs: ranked([
      ['refunds', '0.89', 'ok'],
      ['lost', '0.45', 'held'],
      ['tracking', '0.00', 'idle'],
      ['login', '0.00', 'idle'],
    ]),
    out: OUT,
  },
]
