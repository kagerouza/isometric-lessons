import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/tokens`). Output copied verbatim; identical over
 * three runs. The tokenizer is a real byte-pair encoding merge loop, but trained on two sentences instead of terabytes,
 * so the counts are illustrative: a real tokenizer has ~100k merges and splits less, but still splits Azerbaijani more.
 */
export const code = `// Byte-pair encoding: start from letters, then
// merge the pair seen most often, again and again.
const pairs = (w) =>
  w.slice(1).map((c, i) => w[i] + ' ' + c)
function merge(w, rule) {
  const [a, b] = rule.split(' ')
  const out = []
  for (let i = 0; i < w.length; i++) {
    if (w[i] === a && w[i + 1] === b) {
      out.push(a + b)
      i++
    } else out.push(w[i])
  }
  return out
}
function learn(text, n) {
  let words = text.split(' ').map((w) => [...w])
  const rules = []
  for (let r = 0; r < n; r++) {
    const count = {}
    for (const w of words)
      for (const p of pairs(w))
        count[p] = (count[p] || 0) + 1
    const best = Object.keys(count)
      .sort((a, b) => count[b] - count[a])[0]
    if (!best) break
    rules.push(best)
    words = words.map((w) => merge(w, best))
  }
  return rules
}
const encode = (text, rules) => text.split(' ')
  .flatMap((w) => rules.reduce(merge, [...w]))

// Trained mostly on English, like most tokenizers.
const rules = learn('where is my order ? your order'
  + ' is on the way . where is the shop ?'
  + ' sifariş hazırdır', 40)
console.log(rules.length, 'merge rules')

const en = 'where is my order ?'
const az = 'sifarişim haradadır ?'
for (const s of [en, az]) {
  const t = encode(s, rules)
  console.log(t.length, 'tokens:', t.join('|'))
}
// $4 per million input tokens, a million messages:
for (const s of [en, az])
  console.log('$' + encode(s, rules).length * 4)`

/** A plate on a pad. focus: in focus now · held: text or rules at rest · ok: one whole word · cost: a split piece or a cost · idle: done. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: the text going in. */
  text: Plate[]
  /** Middle pad: the merge rules (the newest last). */
  rules: Plate[]
  /** Right pad: the tokens that come out, or the bill. */
  tokens: Plate[]
}

const OUT = [
  '32 merge rules',
  '5 tokens: where|is|my|order|?',
  '12 tokens: sifariş|i|m|ha|r|a|d|a|d|ı|r|?',
  '$20',
  '$48',
]
const upTo = (n: number) => OUT.slice(0, n)

const corpus = (state: Plate['state'] = 'held'): Plate => ({ id: 't-corpus', label: 'where is my…', state })
const enText = (state: Plate['state'] = 'held'): Plate => ({ id: 't-en', label: 'where is my…', state })
const azText = (state: Plate['state'] = 'held'): Plate => ({ id: 't-az', label: 'sifarişim ha…', state })
const rule = (r: string, state: Plate['state'] = 'held'): Plate => ({ id: `r-${r}`, label: r, state })
const toks = (pieces: string[], state: (p: string) => Plate['state'], prefix: string): Plate[] =>
  pieces.map((p, i) => ({ id: `${prefix}-${i}`, label: p, state: state(p) }))

const EN = ['where', 'is', 'my', 'order', '?']
const AZ = ['sifariş', 'i', 'm', 'ha', 'r', 'a', 'd', 'a', 'd', 'ı', 'r', '?']
const all = [rule('h e'), rule('i s'), rule('r d'), rule('… 32 rules')]

export const steps: Step[] = [
  {
    title: 'Start from letters',
    caption:
      'A tokenizer is trained before the model. It starts with every word split into single letters: "where" is five pieces. Here the training text is two English sentences and two Azerbaijani words.',
    line: 17,
    text: [corpus('focus')],
    rules: [],
    tokens: toks(['w', 'h', 'e', 'r', 'e'], () => 'cost', 'w'),
    out: [],
  },
  {
    title: 'Count every pair',
    caption:
      'It counts every pair of neighbouring pieces in the training text. "h e" wins: it appears twice in "where" and twice in "the". Common pairs in the training text win, whatever language you write in later.',
    line: 23,
    text: [corpus()],
    rules: [rule('h e', 'focus')],
    tokens: toks(['w', 'h', 'e', 'r', 'e'], (p) => (p === 'h' || p === 'e' ? 'focus' : 'cost'), 'w'),
    out: [],
  },
  {
    title: 'Merge, then repeat',
    caption:
      'The winning pair becomes one piece everywhere, and the count starts again. Each round adds one merge rule: "h e", then "i s", then "r d", then "w he"…',
    line: 28,
    text: [corpus()],
    rules: [rule('h e'), rule('i s'), rule('r d', 'focus')],
    tokens: [
      { id: 'w-0', label: 'w', state: 'cost' },
      { id: 'w-1', label: 'he', state: 'ok' },
      { id: 'w-3', label: 'r', state: 'cost' },
      { id: 'w-4', label: 'e', state: 'cost' },
    ],
    out: [],
  },
  {
    title: 'Common words become one token',
    caption:
      'After 32 rounds there is nothing left to merge. Every word that was common in the training text is now a single token. That list of rules is the tokenizer.',
    line: 39,
    text: [corpus()],
    rules: all.map((r, i) => (i === 3 ? { ...r, state: 'focus' } : r)),
    tokens: [{ id: 'w-0', label: 'where', state: 'ok' }],
    out: upTo(1),
  },
  {
    title: 'English: one token per word',
    caption:
      'Encoding replays the rules on new text. "where is my order ?" is five words and five tokens, because every word was in the training text.',
    line: 45,
    text: [enText('focus')],
    rules: all,
    tokens: toks(EN, () => 'ok', 'en'),
    out: upTo(2),
  },
  {
    title: 'Azerbaijani: it falls apart',
    caption:
      'The same question in Azerbaijani is three words and twelve tokens. "sifariş" was trained, so it stays whole; "-im" and "haradadır" were not, so they fall back to pairs and single letters.',
    line: 45,
    text: [enText('idle'), azText('focus')],
    rules: all,
    tokens: toks(AZ, (p) => (p === 'sifariş' || p === '?' ? 'ok' : 'cost'), 'az'),
    out: upTo(3),
  },
  {
    title: 'You pay per token',
    caption:
      'APIs bill per token, not per word or per message. At $4 per million input tokens, a million English questions cost $20 and the same questions in Azerbaijani cost $48.',
    line: 49,
    text: [enText(), azText()],
    rules: all,
    tokens: [
      { id: 'bill-en', label: 'en · $20', state: 'ok' },
      { id: 'bill-az', label: 'az · $48', state: 'cost' },
    ],
    out: OUT,
  },
  {
    title: 'The window fills sooner too',
    caption:
      'Every limit is in tokens: the context window, max_tokens for the answer, rate limits per minute. Text that splits into more tokens fits fewer words in each one and runs into each one sooner.',
    line: 45,
    text: [enText(), azText('focus')],
    rules: all,
    tokens: toks(AZ, (p) => (p === 'sifariş' || p === '?' ? 'ok' : 'cost'), 'az'),
    out: OUT,
  },
  {
    title: 'Real tokenizers, same shape',
    caption:
      'Real tokenizers learn about 100,000 rules from huge mixed text, so the gap is smaller than 12 to 5, but it is still there for most languages. Count with the API, never by characters or words.',
    line: 33,
    text: [enText(), azText()],
    rules: all,
    tokens: [
      { id: 'bill-en', label: 'en · $20', state: 'ok' },
      { id: 'bill-az', label: 'az · $48', state: 'cost' },
    ],
    out: OUT,
  },
]
