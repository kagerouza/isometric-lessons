import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-css.mjs container-queries.html` (800 × 600 viewport, the
 * default 8 px body margin). Output copied verbatim. Side checks run on a copy of the sample (not shown):
 * after containment .wrap's offsetWidth is 0 too, .media stays 300 px wide, the card stays 40 px tall
 * (only the inline axis is contained), and at a 500 px card a 10cqi box is 50 px wide.
 */
export const code = `<style>
  .wrap { display: inline-block; }
  .media { width: 300px; height: 40px; }
  @container (min-width: 400px) {
    .row { display: flex; }
  }
</style>
<div class="wrap">
  <div class="card">
    <div class="row">
      <div class="media"></div>
    </div>
  </div>
</div>
<script>
  const card = document.querySelector('.card')
  const row = document.querySelector('.row')
  const show = () => console.log(
    'card', card.getBoundingClientRect().width,
    'row', getComputedStyle(row).display)
  show()
  card.style.containerType = 'inline-size'
  show()
  card.style.width = '300px'
  show()
  card.style.width = '500px'
  show()
</script>`

export interface Step extends BaseStep {
  /** card's used width in px (0 when it collapses). */
  card: number
  /** card has container-type: inline-size. */
  container: boolean
  /** Where card's width comes from right now. */
  sizedBy: 'contents' | 'nothing' | 'outside'
  /** row's computed display. */
  display: 'block' | 'flex'
  /** The thing this step's line acts on. */
  focus?: 'card' | 'row' | 'media'
  /** The @container rule is being evaluated against card. */
  asking?: boolean
}

const L1 = 'log · card 300 row block'
const L2 = 'log · card 0 row block'
const L3 = 'log · card 300 row block'
const L4 = 'log · card 500 row flex'

const PLAIN = { card: 300, container: false, sizedBy: 'contents', display: 'block' } as const
const COLLAPSED = { card: 0, container: true, sizedBy: 'nothing', display: 'block' } as const
const AT300 = { card: 300, container: true, sizedBy: 'outside', display: 'block' } as const
const AT500 = { card: 500, container: true, sizedBy: 'outside', display: 'flex' } as const

export const steps: Step[] = [
  {
    title: 'A card in a shrink-to-fit box',
    caption:
      'wrap is inline-block, so it is as wide as its contents. Nothing sets card’s width either, so it takes its width from media inside it: 300 px.',
    line: 8,
    ...PLAIN,
    focus: 'media',
    out: [],
  },
  {
    title: 'No container, no match',
    caption:
      'card is 300 px wide and row is a block. The @container rule looked for an ancestor container and found none, so it matches nothing, whatever the sizes.',
    line: 21,
    ...PLAIN,
    out: [L1],
  },
  {
    title: 'container-type: inline-size',
    caption:
      'This makes card a query container, and it also applies inline-size containment: card’s width must now be worked out as if it had no children at all.',
    line: 22,
    ...COLLAPSED,
    focus: 'card',
    out: [L1],
  },
  {
    title: 'The card collapses to 0',
    caption:
      'Nothing outside gives card a width, and its children no longer count. So card is 0 px wide. media is still 300 px and simply overflows. Height is untouched: only the inline axis is fenced.',
    line: 23,
    ...COLLAPSED,
    focus: 'media',
    out: [L1, L2],
  },
  {
    title: 'Why the fence must be there',
    caption:
      'A query can restyle the container’s contents. If those contents could also resize the container, the answer could flip back and forth forever. Containment breaks the loop: the width only comes from outside.',
    ...COLLAPSED,
    out: [L1, L2],
  },
  {
    title: 'Give it a width from outside',
    caption:
      'An explicit width, a block parent that stretches it, a grid track: a container needs one of these. Here script sets width: 300px.',
    line: 24,
    ...AT300,
    focus: 'card',
    out: [L1, L2],
  },
  {
    title: 'The query asks card',
    caption:
      'Now the @container rule finds its container: the nearest ancestor of row with a container-type. card is 300 px, below the 400 px minimum, so row stays a block.',
    line: 25,
    ...AT300,
    asking: true,
    out: [L1, L2, L3],
  },
  {
    title: 'Widen the container',
    caption: 'Script sets width: 500px. Nothing about the viewport changed: only the container did.',
    line: 26,
    ...AT500,
    display: 'block',
    focus: 'card',
    out: [L1, L2, L3],
  },
  {
    title: 'The query matches',
    caption:
      '500 px meets min-width: 400px, so the rule applies and row computes to display: flex. The same component would switch at the same container width in any page, at any viewport.',
    line: 27,
    ...AT500,
    asking: true,
    focus: 'row',
    out: [L1, L2, L3, L4],
  },
  {
    title: 'Nearest container, or a named one',
    caption:
      'An unnamed @container asks the nearest ancestor container. Give one a name with container-name (or container: page / inline-size) and write @container page (…) to skip past closer ones.',
    ...AT500,
    out: [L1, L2, L3, L4],
  },
  {
    title: 'cqi: units from the container',
    caption:
      '1cqi is 1 % of the query container’s inline size, measured on its content box. At this 500 px card, 10cqi is 50 px; resize the card and every cqi length follows.',
    ...AT500,
    asking: true,
    out: [L1, L2, L3, L4],
  },
]
