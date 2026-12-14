import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/evals`). Output copied verbatim; identical over
 * three runs. The model is simulated: it labels a ticket with the first "word" → label rule in the prompt whose word the
 * ticket contains, so a line added at the top of the prompt changes every ticket that has that word. The eval set,
 * grader and runner are real code.
 */
export const code = `// fake model: uses the first "word" → label rule
// in the prompt whose word is in the ticket, and
// quotes the order id if the prompt asks it to.
function model(prompt, ticket) {
  const all = prompt.matchAll(/"(\\w+)" → (\\w+)/g)
  const hit = [...all]
    .find(([, word]) => ticket.includes(word))
  const id = /#\\d+/.exec(ticket)
  const quote = id && prompt.includes('order id')
  return { label: hit ? hit[2] : 'other',
    reply: quote ? 'Re ' + id[0] : 'Thanks!' }
}
const v1 = 'Label the ticket. Quote the order id.\\n'
  + '"charged" → billing\\n"late" → shipping\\n'
  + '"login" → account\\n"refund" → refund'
// Reported: "i want my money back" → other.
// The fix, added at the top of the prompt:
const v2 = '"money" → refund\\n' + v1
const mentionsId = (o) => o.reply.includes('#4417')
const cases = [
  ['charged twice for #301', 'billing'],
  ['charged money for nothing', 'billing'],
  ['parcel #4417 is late', mentionsId],
  ['login link is broken', 'account'],
  ['need a refund for #77', 'refund'],
  ['i want my money back', 'refund'],
  ['card charged, wrong money amount', 'billing'],
  ['delivery is late', 'shipping'],
]
const grade = (want, out) =>
  typeof want === 'function' ? want(out)
    : out.label === want
function runEval(v, prompt) {
  let score = 0
  for (const [text, want] of cases) {
    const o = model(prompt, text)
    if (grade(want, o)) score++
    else console.log(v, '✖', text, '→', o.label)
  }
  console.log(\`\${v} score \${score}/\${cases.length}\`)
  return score
}
const before = runEval('v1', v1)
const after = runEval('v2', v2)
console.log('ship v2?', after >= before)`

/** A plate on a pad. focus: in focus now · held: prompt at rest · ok: passed · cost: failed, or the line that broke it · idle: not run yet. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

export interface Step extends BaseStep {
  /** Which prompt is being tested. */
  version: 'v1' | 'v2'
  /** Left pad: the prompt's rules, in the order the model reads them. */
  prompt: Plate[]
  /** Middle pad: the case being graded: ticket, what the model said, the grade. */
  grading: Plate[]
  /** Right pad: one plate per case, in eval-set order. */
  report: Plate[]
  /** Right pad's heading. */
  verdict: string
  /** The case that just failed, ringed. */
  alert?: string
}

const OUT = [
  'v1 ✖ i want my money back → other',
  'v1 score 7/8',
  'v2 ✖ charged money for nothing → refund',
  'v2 ✖ card charged, wrong money amount → refund',
  'v2 score 6/8',
  'ship v2? false',
]
const upTo = (n: number) => OUT.slice(0, n)

const rule = (id: string, label: string, state: Plate['state'] = 'held'): Plate => ({ id: `p-${id}`, label, state })
const V1 = [
  rule('order', 'quote order id'),
  rule('charged', 'charged→billing'),
  rule('late', 'late→shipping'),
  rule('login', 'login→account'),
  rule('refund', 'refund→refund'),
]
const v2 = (money: Plate['state']) => [rule('money', 'money→refund', money), ...V1]

/** What the right pad shows: one character per case, '.' not run, '+' pass, '-' fail. */
const report = (marks: string): Plate[] =>
  [...marks].map((c, i) => ({
    id: `c-${i + 1}`,
    label: `${c === '-' ? '✖' : c === '+' ? '✔' : '·'} ${i + 1}`,
    state: c === '-' ? 'cost' : c === '+' ? 'ok' : 'idle',
  }))
const g = (ticket: string, said: string, grade: string, pass: boolean): Plate[] => [
  { id: 'g-ticket', label: ticket, state: 'focus' },
  { id: 'g-said', label: said, state: 'held' },
  { id: 'g-grade', label: grade, state: pass ? 'ok' : 'cost' },
]

export const steps: Step[] = [
  {
    title: 'A prompt and a fake model',
    caption:
      'A support-ticket classifier. Prompt v1 lists keyword rules and asks the model to quote the order id. The fake model reads the rules top to bottom and uses the first whose word is in the ticket.',
    line: 13,
    version: 'v1',
    prompt: V1,
    grading: [],
    report: report('........'),
    verdict: 'eval set: 8',
    out: [],
  },
  {
    title: 'Eight labelled tickets',
    caption:
      'The eval set: eight real tickets, each with the label a person agreed on. It is a test suite for a prompt: small, fixed, and run the same way every time.',
    line: 20,
    version: 'v1',
    prompt: V1,
    grading: [],
    report: report('........'),
    verdict: 'eval set: 8',
    out: [],
  },
  {
    title: 'Grade by exact label',
    caption:
      'The runner sends each ticket with the prompt and grades the answer. For a label the grader is an exact match: “charged money for nothing” comes back billing, as wanted.',
    line: 37,
    version: 'v1',
    prompt: V1.map((p) => (p.id === 'p-charged' ? { ...p, state: 'focus' } : p)),
    grading: g('charged money…', 'billing', '✔ billing', true),
    report: report('++......'),
    verdict: 'v1 running',
    out: [],
  },
  {
    title: 'Free text needs a check function',
    caption:
      'A reply can be worded a hundred ways, so exact match is useless. Case 3 is graded by a function that checks what matters: the reply must mention order #4417. v1’s reply does.',
    line: 19,
    version: 'v1',
    prompt: V1.map((p) => (p.id === 'p-order' ? { ...p, state: 'focus' } : p)),
    grading: g('parcel #4417…', 'Re #4417', '✔ has #4417', true),
    report: report('+++.....'),
    verdict: 'v1 running',
    out: [],
  },
  {
    title: 'v1 misses a case',
    caption:
      '“i want my money back” matches no rule, so the model says other. The runner prints the failure with what came back, not just a red cross.',
    line: 38,
    version: 'v1',
    prompt: V1,
    grading: g('money back', 'other', '✖ want refund', false),
    report: report('+++++-..'),
    alert: 'c-6',
    verdict: 'v1 running',
    out: upTo(1),
  },
  {
    title: 'v1 scores 7 out of 8',
    caption:
      'The other two pass: 7/8. The failing ticket is also the one a user just reported. The tempting move is to fix that one ticket and ship.',
    line: 40,
    version: 'v1',
    prompt: V1,
    grading: g('money back', 'other', '✖ want refund', false),
    report: report('+++++-++'),
    verdict: 'v1 score 7/8',
    out: upTo(2),
  },
  {
    title: 'The fix: one line on top',
    caption:
      'Someone adds “money” → refund at the top of the prompt, checks the reported ticket by hand, and it works. The eval runs the same eight cases against v2 before anyone ships it.',
    line: 18,
    version: 'v2',
    prompt: v2('focus'),
    grading: [],
    report: report('........'),
    verdict: 'v2 running',
    out: upTo(2),
  },
  {
    title: 'v2 breaks a case that passed',
    caption:
      '“charged money for nothing” now hits the money rule before the charged rule, so it comes back refund. Case 2 passed in v1. That is a regression, found before a user found it.',
    line: 38,
    version: 'v2',
    prompt: v2('cost'),
    grading: g('charged money…', 'refund', '✖ want billing', false),
    report: report('+-......'),
    alert: 'c-2',
    verdict: 'v2 running',
    out: upTo(3),
  },
  {
    title: 'Fixed one, broke another',
    caption:
      'The reported ticket passes now. Then “card charged, wrong money amount” goes to refund too. The new line did exactly what it said, to every ticket containing “money”.',
    line: 38,
    version: 'v2',
    prompt: v2('cost'),
    grading: g('wrong money…', 'refund', '✖ want billing', false),
    report: report('+-++++-.'),
    alert: 'c-7',
    verdict: 'v2 running',
    out: upTo(4),
  },
  {
    title: 'Score went down: don’t ship',
    caption:
      'v2 scores 6/8 against v1’s 7/8, so the runner says no. Without the eval set, v2 looked like a fix: the one case anyone checked got better.',
    line: 45,
    version: 'v2',
    prompt: v2('cost'),
    grading: [],
    report: report('+-++++-+'),
    verdict: 'v2 6/8: no',
    out: OUT,
  },
  {
    title: 'Keep every real failure',
    caption:
      'Case 6 came from a user’s report and stays in the set for good. Run the eval on every prompt change and every model upgrade; a better v2 must pass all eight.',
    line: 26,
    version: 'v2',
    prompt: v2('cost'),
    grading: [],
    report: report('+-++++-+').map((p) => (p.id === 'c-6' ? { ...p, state: 'focus' } : p)),
    verdict: 'v2 6/8: no',
    out: OUT,
  },
]
