import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-css.mjs computed-values.html` (800 × 600 viewport, the
 * default 8 px body margin). Output copied verbatim. .c's content box is 784 − 2 × 45 = 694 px wide, so
 * .e's width: 50% is used as 347 px.
 */
export const code = `<style>
  .a { font-size: 20px; }
  .b { font-size: 1.5em; }
  .c { font-size: 1.5em; padding: 1em; }
  .d { font-size: initial; }
  .e { font-size: unset; width: 50%; }
</style>
<div class="a">
  <div class="b">
    <div class="c">
      <p class="d">d</p>
      <p class="e">e</p>
    </div>
  </div>
</div>
<script>
  const get = (sel, prop) => getComputedStyle(
    document.querySelector(sel))[prop]
  for (const s of ['.a', '.b', '.c'])
    console.log(s, get(s, 'fontSize'))
  console.log('.c padding', get('.c', 'paddingTop'))
  console.log('.d', get('.d', 'fontSize'))
  console.log('.e', get('.e', 'fontSize'))
  console.log('.e width', get('.e', 'width'))
</script>`

export type NodeId = 'a' | 'b' | 'c' | 'd' | 'e'
export type Stage = 'spec' | 'comp' | 'used'

/** One value on its way through the three stages, for the element in focus. */
export interface Pipe {
  /** Stays the same while the same value is followed, so its blocks only relabel. */
  key: string
  spec: string
  comp: string
  used: string
  /** The stage this step is about. */
  stage: Stage
}

export interface Step extends BaseStep {
  /** Tree labels: the element and, once known, its computed font-size. */
  labels: Record<NodeId, string>
  focus?: NodeId
  /** The parent whose computed value the focus reads (an arrow down the tree). */
  from?: NodeId
  pipe?: Pipe
}

const BARE: Record<NodeId, string> = { a: '.a', b: '.b', c: '.c', d: '.d', e: '.e' }
const A = { ...BARE, a: '.a · 20px' }
const AB = { ...A, b: '.b · 30px' }
const ABC = { ...AB, c: '.c · 45px' }
const ABCD = { ...ABC, d: '.d · 16px' }
const ALL = { ...ABCD, e: '.e · 45px' }

const C_FONT: Pipe = { key: 'c-font', spec: '.c 1.5em', comp: '.c 45px', used: '.c 45px', stage: 'comp' }
const E_FONT: Pipe = { key: 'e-font', spec: '.e unset', comp: '.e 45px', used: '.e 45px', stage: 'comp' }
const E_WIDTH: Pipe = { key: 'e-width', spec: '.e width 50%', comp: '.e width 50%', used: '.e width 347px', stage: 'used' }

const L1 = ['log · .a 20px', 'log · .b 30px', 'log · .c 45px']
const L2 = [...L1, 'log · .c padding 45px', 'log · .d 16px', 'log · .e 45px']
const L3 = [...L2, 'log · .e width 347px']

export const steps: Step[] = [
  {
    title: 'One property, five elements',
    caption:
      'Follow font-size down this tree. For every element the browser turns the declaration into a value in three stages: specified, computed, used. Children only ever see the middle one.',
    line: 8,
    labels: BARE,
    out: [],
  },
  {
    title: 'Specified: the cascade’s winner',
    caption:
      'The specified value is whatever won the cascade for .a: 20px. It is already an absolute length, so computing and using it change nothing.',
    line: 2,
    labels: A,
    focus: 'a',
    pipe: { key: 'a-font', spec: '.a 20px', comp: '.a 20px', used: '.a 20px', stage: 'spec' },
    out: [],
  },
  {
    title: 'Computed: em becomes px',
    caption:
      'In font-size, em means the parent’s font size. Computing resolves it: 1.5 × 20px = 30px. The computed value is absolute, and it is what .b’s children will inherit.',
    line: 3,
    labels: AB,
    focus: 'b',
    from: 'a',
    pipe: { key: 'b-font', spec: '.b 1.5em', comp: '.b 30px', used: '.b 30px', stage: 'comp' },
    out: [],
  },
  {
    title: 'em compounds',
    caption:
      'The same 1.5em on .c multiplies .b’s computed 30px, not the original 20px: 45px. Each level of nesting scales the one above, which is why nested em sizes run away.',
    line: 4,
    labels: ABC,
    focus: 'c',
    from: 'b',
    pipe: C_FONT,
    out: [],
  },
  {
    title: 'Elsewhere, em is your own size',
    caption:
      'Outside font-size, em refers to the element’s own computed font size. .c’s padding: 1em is 45px, not 30px. Lengths are computed after font-size for exactly this reason.',
    line: 4,
    labels: ABC,
    focus: 'c',
    pipe: { key: 'c-pad', spec: '.c padding 1em', comp: '.c padding 45px', used: '.c padding 45px', stage: 'comp' },
    out: [],
  },
  {
    title: 'initial ignores the tree',
    caption:
      'initial means the property’s initial value from the spec, not the parent’s value and not the browser stylesheet. For font-size that is medium: 16px, however big .c is.',
    line: 5,
    labels: ABCD,
    focus: 'd',
    pipe: { key: 'd-font', spec: '.d initial', comp: '.d 16px', used: '.d 16px', stage: 'comp' },
    out: [],
  },
  {
    title: 'unset on an inherited property',
    caption:
      'unset acts as inherit for properties that inherit (font-size, color) and as initial for those that don’t (padding, width). So .e takes .c’s computed 45px.',
    line: 6,
    labels: ALL,
    focus: 'e',
    from: 'c',
    pipe: E_FONT,
    out: [],
  },
  {
    title: 'Used: what layout decides',
    caption:
      'width: 50% can’t become pixels until layout knows the container, so the computed value stays 50%. Layout then fixes the used value: half of .c’s 694px content box, 347px.',
    line: 6,
    labels: ALL,
    focus: 'e',
    from: 'c',
    pipe: E_WIDTH,
    out: [],
  },
  {
    title: 'Read the computed font sizes',
    caption:
      'getComputedStyle returns the computed px for font-size: 20, 30, 45. Each line is one more 1.5 × on top of the parent.',
    line: 20,
    labels: ALL,
    focus: 'c',
    pipe: C_FONT,
    out: L1,
  },
  {
    title: 'Padding, initial, unset',
    caption: 'padding 45px from .c’s own size, 16px from initial, 45px inherited through unset. None of them show em any more.',
    line: 23,
    labels: ALL,
    focus: 'e',
    pipe: E_FONT,
    out: L2,
  },
  {
    title: 'width comes back as the used value',
    caption:
      'For width, getComputedStyle hands back the used value of a rendered box: 347px, not 50%. The spec calls what it returns the resolved value: computed for most properties, used for sizes like this.',
    line: 24,
    labels: ALL,
    focus: 'e',
    pipe: E_WIDTH,
    out: L3,
  },
  {
    title: 'Inheritance passes computed values',
    caption:
      'A child never receives a parent’s 1.5em, only the parent’s computed 30px. To predict a value, walk down from the root and compute each level before moving to the next.',
    labels: ALL,
    out: L3,
  },
]
