import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/grounding`). Output copied verbatim; identical
 * over three runs. The model is a few rules (simulated on purpose): quote a doc sentence that shares a word with the
 * question, obey the "I don't know" rule if it is in the prompt, otherwise fill a plausible template. The prompt
 * building and the grounding check around it are real code.
 */
export const code = `const DOC =
  'Unopened items: full refund in 14 days.'
  + ' Opened items: store credit only.'
const RULE = "If the document doesn't say, answer"
  + " exactly: I don't know"

// fake model: always fluent. It quotes the doc
// when a sentence shares a word with the question,
// obeys the rule if given one, and otherwise
// fills in a plausible template.
function model(prompt) {
  const doc = prompt.match(/<doc>(.*)<\\/doc>/)
  const q = prompt.split('Q: ')[1].toLowerCase()
  const keys = q.match(/[a-z]{6,}/g)
  const hit = doc && doc[1].split('. ').find((s) =>
    s.toLowerCase().match(/[a-z]+/g)
      .some((w) => keys.includes(w)))
  if (hit) return hit.replace(/\\.?$/, '.')
  if (prompt.includes(RULE)) return "I don't know"
  return 'Yes, in full within 30 days.'
}

// Real check: every number must be in the source.
function ungrounded(answer, source) {
  const known = source.match(/\\d+/g) || []
  return (answer.match(/\\d+/g) || [])
    .filter((n) => !known.includes(n))
}
function ask(q, withDoc, withRule) {
  let prompt = ''
  if (withDoc) prompt += \`<doc>\${DOC}</doc>\\n\`
  if (withRule) prompt += RULE + '\\n'
  const answer = model(prompt + 'Q: ' + q)
  const bad = ungrounded(answer, withDoc ? DOC : '')
  console.log(answer, '|', bad.length
    ? 'not in source: ' + bad : 'ok')
}
ask('Can I return opened items?', false, false)
ask('Can I return opened items?', true, false)
ask('Is shipping refunded?', true, false)
ask('Is shipping refunded?', true, true)`

/** A plate. focus: in focus now · held: at rest · ok: grounded, checked, the fix · cost: made up or flagged · idle: not used. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: what the prompt contains (the question, the document, the rule). */
  prompt: Plate[]
  /** Middle pad: what the model has to go on this call (doc sentences, or only its template). */
  model: Plate[]
  /** Right pad: the answer, then the grounding check. */
  answer: Plate[]
}

const OUT = [
  'Yes, in full within 30 days. | not in source: 30',
  'Opened items: store credit only. | ok',
  'Yes, in full within 30 days. | not in source: 30',
  "I don't know | ok",
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const q = (topic: 'opened' | 'shipping', state: S = 'held'): Plate => ({ id: 'p-q', label: `Q: ${topic}?`, state })
const doc = (state: S = 'held'): Plate => ({ id: 'p-doc', label: '<doc>…</doc>', state })
const rule = (state: S = 'ok'): Plate => ({ id: 'p-rule', label: 'rule: abstain', state })
const unopened = (state: S = 'held'): Plate => ({ id: 'm-unopened', label: 'Unopened: 14 d', state })
const opened = (state: S = 'held'): Plate => ({ id: 'm-opened', label: 'Opened: credit', state })
const template = (state: S): Plate => ({ id: 'm-template', label: 'fill template', state })
const madeUp: Plate = { id: 'a-text', label: 'Yes, 30 days', state: 'cost' }
const credit: Plate = { id: 'a-text', label: 'store credit', state: 'ok' }
const idk: Plate = { id: 'a-text', label: "I don't know", state: 'ok' }
const flagged: Plate = { id: 'a-check', label: 'not in src: 30', state: 'cost' }
const passed: Plate = { id: 'a-check', label: 'check: ok', state: 'ok' }

export const steps: Step[] = [
  {
    title: 'A question it never saw',
    caption:
      'The refund policy is internal: it was never in the model’s training text. The first call sends only the question, "Can I return opened items?"',
    line: 38,
    prompt: [q('opened', 'focus')],
    model: [],
    answer: [],
    out: [],
  },
  {
    title: 'It answers anyway',
    caption:
      'No document, no rule, so the model fills in what refund answers usually look like: "Yes, in full within 30 days." Fluent, specific, and invented. A real model does this from patterns it learned.',
    line: 20,
    prompt: [q('opened')],
    model: [template('cost')],
    answer: [madeUp],
    out: [],
  },
  {
    title: 'No “unsure” flag',
    caption:
      'The response carries no confidence score and no warning; a guess reads exactly like a fact. Only code can catch it: the check finds 30 in the answer and in no source at all.',
    line: 35,
    prompt: [q('opened')],
    model: [template('cost')],
    answer: [madeUp, flagged],
    out: upTo(1),
  },
  {
    title: 'Send the source',
    caption:
      'The second call puts the policy in the prompt, between <doc> tags. Now the model has the real text to work from, in this call, with the question.',
    line: 31,
    prompt: [q('opened'), doc('focus')],
    model: [unopened(), opened()],
    answer: [],
    out: upTo(1),
  },
  {
    title: 'Grounded: from the document',
    caption:
      'A sentence about opened items is right there, so the answer comes from it: store credit only. Every number in it (none) is in the source, so the check passes.',
    line: 18,
    prompt: [q('opened'), doc()],
    model: [unopened('idle'), opened('ok')],
    answer: [credit, passed],
    out: upTo(2),
  },
  {
    title: 'A gap in the document',
    caption:
      'Next question: "Is shipping refunded?" The document says nothing about shipping. Having the source does not stop the model; it fills the gap with the same plausible template.',
    line: 20,
    prompt: [q('shipping', 'focus'), doc()],
    model: [unopened('idle'), opened('idle'), template('cost')],
    answer: [madeUp],
    out: upTo(2),
  },
  {
    title: 'The check catches the number',
    caption:
      'The grounding check collects the numbers in the document (14) and in the answer (30). 30 is not in the source, so the answer is flagged instead of shown to the customer.',
    line: 27,
    prompt: [q('shipping'), doc()],
    model: [unopened('idle'), opened('idle'), template('cost')],
    answer: [madeUp, flagged],
    out: upTo(3),
  },
  {
    title: 'Give it a way out',
    caption:
      'The last call adds a rule: if the document does not say, answer exactly "I don\'t know". An exact phrase is something your code can test for and route to a person.',
    line: 19,
    prompt: [q('shipping'), doc(), rule('focus')],
    model: [unopened('idle'), opened('idle'), template('idle')],
    answer: [idk, passed],
    out: OUT,
  },
  {
    title: 'The check is narrow',
    caption:
      'Numbers are only one kind of fact. "Shipping is free" has none and would pass. Check quotes and ids against the source too, ask for the sentence it used, and measure with evals.',
    line: 24,
    prompt: [q('shipping'), doc(), rule()],
    model: [unopened('idle'), opened('idle'), template('idle')],
    answer: [idk, passed],
    out: OUT,
  },
]
