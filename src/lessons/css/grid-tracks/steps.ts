import type { BaseStep } from '../../../components/LessonPlayer'
import type { ShadeName } from '../../../iso'

/*
 * Run in headless Edge with `node scripts/check-css.mjs grid-tracks.html` (800 × 600 viewport, the default
 * 8 px body margin). Output copied verbatim. Positions are measured from the grid's own corner, so the body
 * margin drops out. Rows are 50 px, so y 100 is the third row.
 */
export const code = `<style>
  .grid {
    display: grid; width: 700px;
    grid-template-columns: 100px 1fr 2fr;
    grid-auto-rows: 50px;
  }
  .w { grid-column: span 2; }
</style>
<div class="grid">
  <div>a</div><div>b</div><div>c</div>
  <div>d</div><div>e</div>
  <div class="w">w</div><div>f</div>
</div>
<script>
  const g = document.querySelector('.grid')
  const [a, b, c, , , w, f] = g.children
  const o = g.getBoundingClientRect()
  const at = (el) => {
    const r = el.getBoundingClientRect()
    return \`\${r.x - o.x},\${r.y - o.y}\`
  }
  const tracks = () => [a, b, c].map((el) =>
    el.getBoundingClientRect().width).join(' ')
  console.log('tracks:', tracks())
  g.style.gridTemplateColumns =
    '100px minmax(250px, 1fr) 2fr'
  console.log('tracks:', tracks())
  console.log('w at', at(w), '· f at', at(f))
</script>`

export type TrackId = 't1' | 't2' | 't3' | 'free'

/** A column track on the ruler row, in world units (1 unit = 100 px). */
export interface Track {
  id: TrackId
  x: number
  w: number
  label: string
  tone: ShadeName
}

export interface Item {
  id: 'a' | 'b' | 'c' | 'd' | 'e' | 'w' | 'f'
  col: number
  row: number
  span?: number
  tone: ShadeName
}

export interface Step extends BaseStep {
  tracks: Track[]
  items: Item[]
  /** An empty cell auto-placement walked past and never came back to. */
  hole?: { col: number; row: number }
}

const X0 = 0.5
const T1: Track = { id: 't1', x: X0, w: 1, label: '100', tone: 'macro' }
const UNSIZED: Track[] = [
  { ...T1, tone: 'neutral' },
  { id: 't2', x: X0 + 1.2, w: 1, label: '1fr', tone: 'neutral' },
  { id: 't3', x: X0 + 2.4, w: 1, label: '2fr', tone: 'neutral' },
]
const FR = (tone: ShadeName): Track[] => [
  T1,
  { id: 't2', x: X0 + 1, w: 2, label: '1fr · 200', tone },
  { id: 't3', x: X0 + 3, w: 4, label: '2fr · 400', tone },
]
const MINMAX_ASK: Track[] = [
  T1,
  { id: 't2', x: X0 + 1, w: 2, label: 'min 250?', tone: 'stack' },
  { id: 't3', x: X0 + 3, w: 4, label: '2fr · 400', tone: 'macro' },
]
const MINMAX = (t2: ShadeName, t3: ShadeName): Track[] => [
  T1,
  { id: 't2', x: X0 + 1, w: 2.5, label: 'min 250', tone: t2 },
  { id: 't3', x: X0 + 3.5, w: 3.5, label: '2fr · 350', tone: t3 },
]
const SIZED = MINMAX('macro', 'macro')

const row1 = (tone: ShadeName): Item[] => [
  { id: 'a', col: 0, row: 0, tone },
  { id: 'b', col: 1, row: 0, tone },
  { id: 'c', col: 2, row: 0, tone },
]
const D: Item = { id: 'd', col: 0, row: 1, tone: 'neutral' }
const E: Item = { id: 'e', col: 1, row: 1, tone: 'neutral' }
const W: Item = { id: 'w', col: 0, row: 2, span: 2, tone: 'neutral' }
const F: Item = { id: 'f', col: 2, row: 2, tone: 'neutral' }
const HOLE = { col: 2, row: 1 }

const L1 = 'log · tracks: 100 200 400'
const L2 = 'log · tracks: 100 250 350'
const L3 = 'log · w at 0,100 · f at 350,100'

export const steps: Step[] = [
  {
    title: 'Three column tracks',
    caption:
      'The grid is 700 px wide with three columns: one fixed at 100 px, then 1fr and 2fr. A track is a column (or row) of cells. Nothing is sized yet.',
    line: 4,
    tracks: UNSIZED,
    items: [],
    out: [],
  },
  {
    title: 'Fixed tracks go first',
    caption:
      'The browser sizes the tracks it can measure without looking at the others: 100px is just 100 px. Whatever is left of the 700 is free space, here 600 px.',
    line: 4,
    tracks: [{ ...T1, tone: 'stack' }, { id: 'free', x: X0 + 1, w: 6, label: 'free space · 600', tone: 'stack' }],
    items: [],
    out: [],
  },
  {
    title: 'fr shares the leftover',
    caption:
      'fr tracks split only the free space, by weight. 1fr + 2fr is three shares of 600 px, so one fr is 200 px: the 1fr track gets 200, the 2fr track 400.',
    line: 4,
    tracks: FR('stack'),
    items: [],
    out: [],
  },
  {
    title: 'Measure the cells',
    caption:
      'a, b and c sit in the three columns of row 1, so their widths are the track widths. getBoundingClientRect reports 100, 200 and 400.',
    line: 24,
    tracks: FR('macro'),
    items: row1('micro'),
    out: [L1],
  },
  {
    title: 'minmax() sets limits',
    caption:
      'The middle track becomes minmax(250px, 1fr): flexible like 1fr, but never narrower than 250 px. The fr share it was getting, 200 px, is below that floor.',
    line: 26,
    tracks: MINMAX_ASK,
    items: row1('neutral'),
    out: [L1],
  },
  {
    title: 'Below the floor, the track freezes',
    caption:
      'A flexible track whose share falls under its minimum is fixed at the minimum and taken out of the sharing. The 2fr track now splits what remains: 700 − 100 − 250 = 350.',
    line: 26,
    tracks: MINMAX('stack', 'stack'),
    items: row1('neutral'),
    out: [L1],
  },
  {
    title: 'Measured again',
    caption: 'The widths are now 100, 250 and 350. The 2fr track is no longer twice the middle one: fr ratios only hold while every fr track is above its minimum.',
    line: 27,
    tracks: SIZED,
    items: row1('micro'),
    out: [L1, L2],
  },
  {
    title: 'Auto-placement fills in order',
    caption:
      'No item says where to go, so auto-placement walks the cells in source order, row by row. a, b and c took row 1. d is next: row 2, column 1.',
    line: 11,
    tracks: SIZED,
    items: [...row1('neutral'), { ...D, tone: 'stack' }],
    out: [L1, L2],
  },
  {
    title: 'e takes the next cell',
    caption: 'The placement cursor moves one cell to the right: e goes to row 2, column 2. One cell is still free in this row.',
    line: 11,
    tracks: SIZED,
    items: [...row1('neutral'), D, { ...E, tone: 'stack' }],
    out: [L1, L2],
  },
  {
    title: 'w needs two cells',
    caption:
      'w has grid-column: span 2. Only one column is left in row 2, so it does not fit. The cursor moves on to row 3 and w takes columns 1 and 2. The skipped cell stays empty.',
    line: 12,
    tracks: SIZED,
    items: [...row1('neutral'), D, E, { ...W, tone: 'stack' }],
    hole: HOLE,
    out: [L1, L2],
  },
  {
    title: 'f never goes back',
    caption:
      'The cursor only moves forward, so f lands after w at row 3, column 3, even though f would fit the hole. The positions confirm it: w at (0, 100), f at (350, 100).',
    line: 28,
    tracks: SIZED,
    items: [...row1('neutral'), D, E, { ...W, tone: 'micro' }, { ...F, tone: 'micro' }],
    hole: HOLE,
    out: [L1, L2, L3],
  },
  {
    title: 'Sizing and placing are separate',
    caption:
      'Placement decides which cells an item takes; track sizing decides how big those cells are. grid-auto-flow: dense lets the cursor go back and fill holes like this one.',
    tracks: SIZED,
    items: [...row1('neutral'), D, E, W, F],
    hole: HOLE,
    out: [L1, L2, L3],
  },
]
