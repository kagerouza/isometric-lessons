import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-css.mjs specificity.html` (800 × 600, default 8 px body
 * margin). Output copied verbatim. The script rewrites the third rule's selector through the CSSOM, so the
 * same declaration (color: red) competes with four different scores.
 */
export const code = `<style>
  nav a { color: green; }
  nav a.btn.big { color: blue; }
  #go { color: red; }
</style>
<nav>
  <a id="go" class="btn big" href="#">go</a>
</nav>
<script>
  const a = document.querySelector('a')
  const sheet = document.styleSheets[0]
  const [low, , test] = sheet.cssRules
  const log = () => console.log(test.selectorText,
    '→', getComputedStyle(a).color)
  log()
  test.selectorText = ':where(#go)'
  log()
  test.selectorText = ':is(.btn, #nope)'
  log()
  test.selectorText = '.btn:not(.x)'
  log()
  low.style.setProperty('color', 'green', 'important')
  log()
</script>`

export type Col = 'a' | 'b' | 'c'
export type Score = [number, number, number]

export interface Rule {
  sel: string
  score: Score
  value: string
  important?: boolean
}

export interface Step extends BaseStep {
  /** The three rules in source order: nav a, nav a.btn.big, the rule whose selector changes. */
  rules: [Rule, Rule, Rule]
  /** The rule this step changes or explains. */
  focus?: number
  /** The column that separates the scores, or 'imp' when importance decides before any score is read. */
  decide?: Col | 'imp'
  winner?: number
}

const LOW: Rule = { sel: 'nav a', score: [0, 0, 2], value: 'green' }
const MID: Rule = { sel: 'nav a.btn.big', score: [0, 2, 2], value: 'blue' }
const LOW_IMP: Rule = { ...LOW, value: 'green !important', important: true }
const ID: Rule = { sel: '#go', score: [1, 0, 0], value: 'red' }
const WHERE: Rule = { sel: ':where(#go)', score: [0, 0, 0], value: 'red' }
const IS: Rule = { sel: ':is(.btn, #nope)', score: [1, 0, 0], value: 'red' }
const NOT: Rule = { sel: '.btn:not(.x)', score: [0, 2, 0], value: 'red' }

const L1 = 'log · #go → rgb(255, 0, 0)'
const L2 = 'log · :where(#go) → rgb(0, 0, 255)'
const L3 = 'log · :is(.btn, #nope) → rgb(255, 0, 0)'
const L4 = 'log · .btn:not(.x) → rgb(0, 0, 255)'
const L5 = 'log · .btn:not(.x) → rgb(0, 128, 0)'

export const steps: Step[] = [
  {
    title: 'Three rules, one link',
    caption:
      'All three selectors match the link, all unlayered, none important. The cascade reaches specificity and gives each selector a score.',
    line: 7,
    rules: [LOW, MID, ID],
    out: [],
  },
  {
    title: 'Three columns',
    caption:
      'Column a counts ids. Column b counts classes, attributes and pseudo-classes. Column c counts type selectors and pseudo-elements. nav a.btn.big has two classes and two types: (0, 2, 2).',
    line: 3,
    rules: [LOW, MID, ID],
    focus: 1,
    out: [],
  },
  {
    title: 'One id: (1, 0, 0)',
    caption: '#go is a single id selector. One block in column a, nothing in b or c.',
    line: 4,
    rules: [LOW, MID, ID],
    focus: 2,
    out: [],
  },
  {
    title: 'Column a decides',
    caption:
      'Compare left to right and stop at the first column that differs. #go has 1 in a, the others 0, so red wins. Eleven classes would still lose: columns never carry over.',
    line: 15,
    rules: [LOW, MID, ID],
    decide: 'a',
    winner: 2,
    out: [L1],
  },
  {
    title: ':where() scores zero',
    caption:
      'Whatever sits inside :where() adds nothing. The selector still matches the link through #go, but its score drops to (0, 0, 0).',
    line: 16,
    rules: [LOW, MID, WHERE],
    focus: 2,
    out: [L1],
  },
  {
    title: 'Now column b decides',
    caption: 'Column a is 0 everywhere now, so b separates them: nav a.btn.big has 2 classes, the others none. Blue.',
    line: 17,
    rules: [LOW, MID, WHERE],
    decide: 'b',
    winner: 1,
    out: [L1, L2],
  },
  {
    title: ':is() takes its strongest argument',
    caption:
      ':is(.btn, #nope) matches through .btn, but it scores as its most specific argument, #nope. No element has that id, and it still puts a block in column a.',
    line: 18,
    rules: [LOW, MID, IS],
    focus: 2,
    out: [L1, L2],
  },
  {
    title: 'Red again',
    caption: 'An id that matches nothing beats two real classes. Column a decides, as it did for #go.',
    line: 19,
    rules: [LOW, MID, IS],
    decide: 'a',
    winner: 2,
    out: [L1, L2, L3],
  },
  {
    title: ':not() counts its argument too',
    caption:
      ':not(.x) adds the score of .x, one class, even though it means “not that class”. .btn:not(.x) scores (0, 2, 0).',
    line: 20,
    rules: [LOW, MID, NOT],
    focus: 2,
    out: [L1, L2, L3],
  },
  {
    title: 'Tie in a and b, c decides',
    caption:
      '(0, 2, 2) against (0, 2, 0): equal in a, equal in b. Column c separates them, and the two type selectors in nav a.btn.big win. Blue.',
    line: 21,
    rules: [LOW, MID, NOT],
    decide: 'c',
    winner: 1,
    out: [L1, L2, L3, L4],
  },
  {
    title: '!important is a different contest',
    caption:
      'nav a, the lowest score here, becomes important. Important declarations only compete with each other, at the importance filter. No score is compared with the normal rules.',
    line: 22,
    rules: [LOW_IMP, MID, NOT],
    focus: 0,
    decide: 'imp',
    out: [L1, L2, L3, L4],
  },
  {
    title: 'Green',
    caption:
      'The log still prints .btn:not(.x), but that rule lost a contest it never entered. Between two important declarations, specificity would apply again.',
    line: 23,
    rules: [LOW_IMP, MID, NOT],
    decide: 'imp',
    winner: 0,
    out: [L1, L2, L3, L4, L5],
  },
]
