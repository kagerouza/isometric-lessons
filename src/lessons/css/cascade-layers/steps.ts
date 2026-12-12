import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-css.mjs cascade-layers.html` (800 × 600, default 8 px body
 * margin). Output copied verbatim. insertRule(css, sheet.cssRules.length) appends each new rule at the end of
 * the sheet; a `@layer theme { … }` block added later joins the existing theme layer, whose place was fixed
 * by the first `@layer reset, base, theme;` statement.
 */
export const code = `<style>
  @layer reset, base, theme;
  @layer base { #go.btn { color: blue; } }
  @layer theme { a { color: green; } }
</style>
<a id="go" class="btn" href="#">go</a>
<script>
  const a = document.querySelector('a')
  const sheet = document.styleSheets[0]
  const add = (css) =>
    sheet.insertRule(css, sheet.cssRules.length)
  const log = () =>
    console.log('color:', getComputedStyle(a).color)
  log()
  add('a { color: red; }')
  log()
  add(\`@layer theme {
    a { color: orange !important; } }\`)
  log()
  add(\`@layer reset {
    a { color: gray !important; } }\`)
  log()
</script>`

export type LayerId = 'reset' | 'base' | 'theme' | 'unlayered'
export type DeclId = 'blue' | 'green' | 'red' | 'orange' | 'gray'

export interface Decl {
  id: DeclId
  /** focus: this step's declaration · in: competing · out: knocked out · win: applies. */
  state: 'focus' | 'in' | 'out' | 'win'
}

export interface Step extends BaseStep {
  /** Which contest the rows show: normal declarations, or important ones (order reversed). */
  mode: 'normal' | 'important'
  /** Declarations that exist so far. */
  decls: Decl[]
}

const L1 = 'log · color: rgb(0, 128, 0)'
const L2 = 'log · color: rgb(255, 0, 0)'
const L3 = 'log · color: rgb(255, 165, 0)'
const L4 = 'log · color: rgb(128, 128, 128)'

const d = (id: DeclId, state: Decl['state'] = 'in'): Decl => ({ id, state })

export const steps: Step[] = [
  {
    title: 'Three layers, named up front',
    caption:
      '@layer reset, base, theme; fixes the order once: each name is stronger than the ones before it. Everything outside a layer counts as one more layer, after the last.',
    line: 2,
    mode: 'normal',
    decls: [],
    out: [],
  },
  {
    title: 'An id in layer base',
    caption: '#go.btn scores (1, 1, 0), the strongest selector in this file. It lives in layer base.',
    line: 3,
    mode: 'normal',
    decls: [d('blue', 'focus')],
    out: [],
  },
  {
    title: 'A bare a in layer theme',
    caption: 'a scores (0, 0, 1). Against #go.btn in the same layer it would lose easily. It lives in layer theme.',
    line: 4,
    mode: 'normal',
    decls: [d('blue'), d('green', 'focus')],
    out: [],
  },
  {
    title: 'Layer order beats specificity',
    caption:
      'Layers are compared before specificity. theme comes after base, so the a in theme wins and the id is never scored against it. Green.',
    line: 14,
    mode: 'normal',
    decls: [d('blue', 'out'), d('green', 'win')],
    out: [L1],
  },
  {
    title: 'A rule outside every layer',
    caption: 'insertRule appends a { color: red; } at the end of the sheet, outside any @layer. It joins the unlayered row.',
    line: 15,
    mode: 'normal',
    decls: [d('blue', 'out'), d('green'), d('red', 'focus')],
    out: [L1],
  },
  {
    title: 'Unlayered beats every layer',
    caption:
      'For normal declarations the unlayered styles sit in front of the last layer. A bare a outside any layer beats both layered rules. Red.',
    line: 16,
    mode: 'normal',
    decls: [d('blue', 'out'), d('green', 'out'), d('red', 'win')],
    out: [L1, L2],
  },
  {
    title: '!important turns the rows around',
    caption:
      'An important declaration joins theme. Important declarations have their own contest, and in it the order reverses: unlayered is weakest, the first layer strongest.',
    line: 17,
    mode: 'important',
    decls: [d('blue', 'out'), d('green', 'out'), d('red', 'out'), d('orange', 'focus')],
    out: [L1, L2],
  },
  {
    title: 'Orange',
    caption:
      'Importance is asked before layers, so any important declaration beats every normal one, the unlayered red included. orange is the only important one.',
    line: 19,
    mode: 'important',
    decls: [d('blue', 'out'), d('green', 'out'), d('red', 'out'), d('orange', 'win')],
    out: [L1, L2, L3],
  },
  {
    title: '!important in reset',
    caption: 'reset is the weakest layer for normal styles. For important ones it now stands at the front.',
    line: 20,
    mode: 'important',
    decls: [d('blue', 'out'), d('green', 'out'), d('red', 'out'), d('orange'), d('gray', 'focus')],
    out: [L1, L2, L3],
  },
  {
    title: 'Gray: the first layer wins',
    caption:
      'Between important declarations the earlier layer wins. A reset or base layer can protect a few rules, like [hidden] { display: none !important }, from everything after it.',
    line: 22,
    mode: 'important',
    decls: [d('blue', 'out'), d('green', 'out'), d('red', 'out'), d('orange', 'out'), d('gray', 'win')],
    out: [L1, L2, L3, L4],
  },
  {
    title: 'Two orders, mirror images',
    caption:
      'Normal: unlayered beats theme beats base beats reset. Important: reset beats base beats theme beats unlayered. Specificity only matters inside the winning layer.',
    mode: 'important',
    decls: [d('blue', 'out'), d('green', 'out'), d('red', 'out'), d('orange', 'out'), d('gray', 'win')],
    out: [L1, L2, L3, L4],
  },
]
