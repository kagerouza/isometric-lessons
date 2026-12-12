import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-css.mjs cascade-order.html` (800 × 600, default 8 px body
 * margin). Output copied verbatim. rgb(0, 0, 238) is the browser's own colour for an unvisited link
 * (its user-agent rule `a:-webkit-any-link { color: -webkit-link }`), shown in the scene as `UA :any-link`.
 */
export const code = `<style>
  @layer base { #go { color: orange; } }
  .hot { color: red !important; }
  a { color: teal; }
  .btn { color: green; }
  .cta { color: blue; }
</style>
<a id="go" class="btn cta hot" href="#">go</a>
<script>
  const a = document.querySelector('a')
  const show = () =>
    console.log('color:', getComputedStyle(a).color)
  show()
  a.classList.remove('hot')
  show()
  document.styleSheets[0].disabled = true
  show()
</script>`

export type DeclId = 'ua' | 'base' | 'hot' | 'a' | 'btn' | 'cta'
export type FilterId = 'origin' | 'importance' | 'layer' | 'specificity' | 'order'

export interface Cand {
  id: DeclId
  /** in: still competing · out: knocked out by a filter · win: the declaration that applies. */
  state: 'in' | 'out' | 'win'
  /** Knocked out on this very step (drawn with a pulse). */
  fresh?: boolean
}

export interface Step extends BaseStep {
  /** Every declaration of `color` that matches the link, in source order (user-agent first). */
  cands: Cand[]
  /** The filter this step asks. */
  filter?: FilterId
  /** Filters already asked in this run, which tied or separated earlier. */
  asked: FilterId[]
}

const L1 = 'log · color: rgb(255, 0, 0)'
const L2 = 'log · color: rgb(0, 0, 255)'
const L3 = 'log · color: rgb(0, 0, 238)'

const c = (id: DeclId, state: Cand['state'] = 'in', fresh = false): Cand => (fresh ? { id, state, fresh } : { id, state })

export const steps: Step[] = [
  {
    title: 'Six declarations, one property',
    caption:
      'The link matches five rules in the page and one in the browser’s own stylesheet, and each sets color. The cascade picks one by asking five questions, always in the same order.',
    line: 8,
    cands: [c('ua'), c('base'), c('hot'), c('a'), c('btn'), c('cta')],
    asked: [],
    out: [],
  },
  {
    title: 'Filter 1: origin',
    caption:
      'Each declaration comes from the browser (user-agent), the user or the page (author). For normal declarations, author beats user-agent, so the browser’s link blue drops out.',
    cands: [c('ua', 'out', true), c('base'), c('hot'), c('a'), c('btn'), c('cta')],
    filter: 'origin',
    asked: [],
    out: [],
  },
  {
    title: 'Filter 2: importance',
    caption:
      '!important moves a declaration into a separate, stronger group. .hot is the only important one, so every normal declaration drops, whatever its layer or selector.',
    line: 3,
    cands: [c('ua', 'out'), c('base', 'out', true), c('hot'), c('a', 'out', true), c('btn', 'out', true), c('cta', 'out', true)],
    filter: 'importance',
    asked: ['origin'],
    out: [],
  },
  {
    title: 'Red, decided at filter 2',
    caption:
      'One survivor, so the cascade stops here. Layer, specificity and order are never asked. The first filter that separates the candidates decides.',
    line: 13,
    cands: [c('ua', 'out'), c('base', 'out'), c('hot', 'win'), c('a', 'out'), c('btn', 'out'), c('cta', 'out')],
    asked: ['origin', 'importance'],
    out: [L1],
  },
  {
    title: 'Take .hot away',
    caption:
      'Without the class, .hot no longer matches, so its declaration leaves the contest. The five that are left run through the filters again, from the first.',
    line: 14,
    cands: [c('ua'), c('base'), c('a'), c('btn'), c('cta')],
    asked: [],
    out: [L1],
  },
  {
    title: 'Origin, then importance',
    caption:
      'Origin knocks out the browser’s blue again. No declaration is important now, so importance has nothing to separate and all four author declarations pass.',
    cands: [c('ua', 'out', true), c('base'), c('a'), c('btn'), c('cta')],
    filter: 'importance',
    asked: ['origin'],
    out: [L1],
  },
  {
    title: 'Filter 3: layer',
    caption:
      'Styles outside any @layer beat every layer. #go has the strongest selector here, but it sits in layer base, so it drops before specificity is looked at.',
    line: 2,
    cands: [c('ua', 'out'), c('base', 'out', true), c('a'), c('btn'), c('cta')],
    filter: 'layer',
    asked: ['origin', 'importance'],
    out: [L1],
  },
  {
    title: 'Filter 4: specificity',
    caption:
      'a scores (0, 0, 1); .btn and .cta score (0, 1, 0). One class beats any number of type selectors, so teal drops, and .btn and .cta tie.',
    line: 4,
    cands: [c('ua', 'out'), c('base', 'out'), c('a', 'out', true), c('btn'), c('cta')],
    filter: 'specificity',
    asked: ['origin', 'importance', 'layer'],
    out: [L1],
  },
  {
    title: 'Filter 5: order',
    caption:
      'Same origin, importance, layer and specificity: the declaration that comes later in the source wins. .cta comes after .btn, so .btn drops.',
    line: 6,
    cands: [c('ua', 'out'), c('base', 'out'), c('a', 'out'), c('btn', 'out', true), c('cta', 'win')],
    filter: 'order',
    asked: ['origin', 'importance', 'layer', 'specificity'],
    out: [L1],
  },
  {
    title: 'Blue, decided at filter 5',
    caption:
      'The link is blue. Order only got a say because every filter before it tied between .btn and .cta.',
    line: 15,
    cands: [c('ua', 'out'), c('base', 'out'), c('a', 'out'), c('btn', 'out'), c('cta', 'win')],
    asked: ['origin', 'importance', 'layer', 'specificity', 'order'],
    out: [L1, L2],
  },
  {
    title: 'Switch the page’s sheet off',
    caption:
      'disabled = true takes every author declaration out at once. The browser’s rule for links, which lost at the origin filter both times, is now alone.',
    line: 16,
    cands: [c('ua')],
    filter: 'origin',
    asked: [],
    out: [L1, L2],
  },
  {
    title: 'The browser’s default',
    caption:
      'rgb(0, 0, 238) is the default link colour. User-agent declarations always take part; they only win when nothing beats them.',
    line: 17,
    cands: [c('ua', 'win')],
    asked: ['origin'],
    out: [L1, L2, L3],
  },
  {
    title: 'Ask in order, stop early',
    caption:
      'Origin and importance, then layer, then specificity, then order. Stop at the first question that leaves one declaration standing. A style attribute slots in just before layers.',
    cands: [c('ua')],
    asked: ['origin', 'importance', 'layer', 'specificity', 'order'],
    out: [L1, L2, L3],
  },
]
