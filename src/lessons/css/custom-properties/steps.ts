import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-css.mjs custom-properties.html` (800 × 600 viewport, the
 * default 8 px body margin). Output copied verbatim. green is rgb(0, 128, 0).
 */
export const code = `<style>
  :root { --gap: 8px; }
  .card { --gap: 2em; font-size: 10px; color: green; }
  .item { font-size: 20px; padding: var(--gap); }
  .bad { color: red; color: var(--gap); }
</style>
<div class="card">
  <p class="item">item</p>
  <p class="bad">bad</p>
</div>
<script>
  const cs = (sel) => getComputedStyle(
    document.querySelector(sel))
  const gap = (s) => cs(s).getPropertyValue('--gap')
  console.log('html --gap', gap('html'))
  console.log('item --gap', gap('.item'))
  console.log('item padding', cs('.item').paddingTop)
  document.querySelector('.card')
    .style.setProperty('--gap', '4px')
  console.log('item padding', cs('.item').paddingTop)
  console.log('bad color', cs('.bad').color)
</script>`

export type NodeId = 'html' | 'card' | 'item' | 'bad'
export type Stage = 'decl' | 'sub' | 'comp'

/** One declaration of the element in focus on its way to a computed value. */
export interface Pipe {
  key: string
  /** The declaration that won the cascade. */
  decl: string
  /** An earlier declaration it beat, if this step shows the cascade. */
  loser?: string
  /** After var() is replaced by the custom property's value. */
  sub?: string
  comp?: string
  /** The stage this step is about. */
  stage: Stage
  /** The substituted value is invalid for the property. */
  invalid?: boolean
}

export interface Step extends BaseStep {
  /** Each element's computed --gap, as the tree shows it. */
  gaps: Record<NodeId, string>
  focus?: NodeId
  /** Where the focus inherits from (an arrow down the tree). */
  from?: NodeId
  pipe?: Pipe
}

const ALL_8 = { html: '8px', card: '8px', item: '8px', bad: '8px' }
const EM = { html: '8px', card: '2em', item: '2em', bad: '2em' }
const PX4 = { html: '8px', card: '4px', item: '4px', bad: '4px' }

const PAD_EM: Pipe = { key: 'pad', decl: 'padding: var(--gap)', sub: 'padding: 2em', comp: 'padding: 40px', stage: 'comp' }
const PAD_4: Pipe = { key: 'pad', decl: 'padding: var(--gap)', sub: 'padding: 4px', comp: 'padding: 4px', stage: 'comp' }
const BAD = { key: 'bad', decl: 'color: var(--gap)', loser: 'color: red' }

const L2 = ['log · html --gap 8px', 'log · item --gap 2em']
const L3 = [...L2, 'log · item padding 40px']
const L4 = [...L3, 'log · item padding 4px']
const L5 = [...L4, 'log · bad color rgb(0, 128, 0)']

export const steps: Step[] = [
  {
    title: 'A custom property is a property',
    caption:
      '--gap on :root cascades and inherits exactly like color. Every element below html gets the same computed --gap: 8px.',
    line: 2,
    gaps: ALL_8,
    focus: 'html',
    out: [],
  },
  {
    title: 'card overrides it',
    caption:
      'card declares --gap: 2em. The browser keeps it as the text 2em: an unregistered custom property has no type, so nothing turns it into px, even though card’s font-size is 10px.',
    line: 3,
    gaps: EM,
    focus: 'card',
    from: 'html',
    out: [],
  },
  {
    title: 'Inherited as text',
    caption:
      'item inherits card’s computed --gap, and that computed value is still the token 2em, not 20px. The em has not been measured against anything yet.',
    line: 3,
    gaps: EM,
    focus: 'item',
    from: 'card',
    out: [],
  },
  {
    title: 'var() is replaced at computed-value time',
    caption:
      'When item’s padding is computed, var(--gap) is swapped for item’s own --gap: padding: 2em. Only then is em resolved, against item’s 20px font: 40px.',
    line: 4,
    gaps: EM,
    focus: 'item',
    pipe: PAD_EM,
    out: [],
  },
  {
    title: 'Read --gap',
    caption: 'getPropertyValue reads a custom property’s computed value: 8px on html, and the unconverted 2em on item.',
    line: 16,
    gaps: EM,
    focus: 'item',
    pipe: { ...PAD_EM, stage: 'decl' },
    out: L2,
  },
  {
    title: 'Read the padding',
    caption: 'padding is a real length property, so its computed value is px: 2 × 20px = 40px, not card’s 2 × 10px.',
    line: 17,
    gaps: EM,
    focus: 'item',
    pipe: PAD_EM,
    out: L3,
  },
  {
    title: 'Change it at the top',
    caption:
      'setProperty puts --gap: 4px on card’s inline style. Every element that inherits --gap recomputes, and item’s padding follows without being touched.',
    line: 19,
    gaps: PX4,
    focus: 'card',
    pipe: { ...PAD_4, stage: 'sub' },
    out: L3,
  },
  {
    title: 'padding follows',
    caption: 'item’s padding is now 4px. This is how themes switch: change one custom property high up, and every var() below recomputes.',
    line: 20,
    gaps: PX4,
    focus: 'item',
    from: 'card',
    pipe: PAD_4,
    out: L4,
  },
  {
    title: 'The cascade can’t check var()',
    caption:
      'bad has two color declarations. At parse time a value containing var() is accepted unchecked, so both are valid, and the later one wins. color: red is thrown away.',
    line: 5,
    gaps: PX4,
    focus: 'bad',
    pipe: { ...BAD, stage: 'decl' },
    out: L4,
  },
  {
    title: 'Invalid at computed-value time',
    caption:
      'Substitution gives color: 4px, which is not a colour. The browser finds out only now, long after the cascade finished. It can’t go back to color: red: that declaration already lost.',
    line: 5,
    gaps: PX4,
    focus: 'bad',
    pipe: { ...BAD, sub: 'color: 4px', stage: 'sub', invalid: true },
    out: L4,
  },
  {
    title: 'It behaves as unset',
    caption:
      'A declaration invalid at computed-value time acts as unset. color inherits, so unset means inherit: bad takes card’s green, rgb(0, 128, 0). Not red.',
    line: 21,
    gaps: PX4,
    focus: 'bad',
    from: 'card',
    pipe: { ...BAD, sub: 'color: 4px', comp: 'unset → green', stage: 'comp', invalid: true },
    out: L5,
  },
  {
    title: 'Values are tokens until used',
    caption:
      'A custom property carries text down the tree. Whether that text makes sense is decided separately at every var(), in the property that uses it, and a bad fit is not caught by the cascade.',
    gaps: PX4,
    out: L5,
  },
]
