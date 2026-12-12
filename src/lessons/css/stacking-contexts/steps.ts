import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-css.mjs stacking-contexts.html` (800 × 600 viewport, the
 * default 8 px body margin). Output copied verbatim. (50, 100) is inside both .menu (y 48–128) and
 * .main (y 88–168), so elementFromPoint names whichever paints on top there.
 */
export const code = `<style>
  div { width: 200px; height: 80px; }
  .header { position: relative; z-index: 1; }
  .menu {
    position: absolute; top: 40px;
    z-index: 9999;
  }
  .main { position: relative; z-index: 2; }
</style>
<div class="header">
  <div class="menu">menu</div>
</div>
<div class="main">main</div>
<script>
  const header = document.querySelector('.header')
  // (50, 100) is where menu and main overlap
  const onTop = () => document
    .elementFromPoint(50, 100).className
  console.log('top:', onTop())
  header.style.zIndex = 'auto'
  console.log('top:', onTop())
  header.style.opacity = '0.99'
  console.log('top:', onTop())
</script>`

export type BoxId = 'header' | 'menu' | 'main'

export interface Plate {
  /** Height of the plate above the floor: its rank in paint order made visible. */
  z: number
  /** Forms a stacking context (drawn sky) or is a plain box (slate). */
  ctx: boolean
  label: string
}

export interface Step extends BaseStep {
  header: Plate
  main: Plate
  menu: Plate
  /** The box this step's declaration or call is about. */
  focus?: BoxId
  /** Who elementFromPoint(50, 100) returned. */
  winner?: BoxId
  /** The root stacking context's direct members, in paint order (first painted first). */
  lane: { id: BoxId; label: string }[]
}

const FLAT = { header: { z: 0, ctx: false, label: 'header' }, main: { z: 0, ctx: false, label: 'main' } }
const HEADER_1: Plate = { z: 0.8, ctx: true, label: 'header · z 1 · context' }
const HEADER_AUTO: Plate = { z: 0, ctx: false, label: 'header · z auto' }
const HEADER_OP: Plate = { z: 0.4, ctx: true, label: 'header · opacity · context' }
const MAIN_2: Plate = { z: 1.6, ctx: true, label: 'main · z 2 · context' }
const MENU_IN: Plate = { z: 1.0, ctx: true, label: 'menu · 9999' }

const L1 = 'log · top: main'
const L2 = 'log · top: menu'
const L3 = 'log · top: main'

export const steps: Step[] = [
  {
    title: 'Three boxes, one overlap',
    caption:
      'menu is absolutely positioned 40 px down, so it hangs out of header and over the top of main. Before any z-index, positioned boxes paint in document order: header, menu, main.',
    line: 10,
    ...FLAT,
    menu: { z: 0, ctx: false, label: 'menu' },
    out: [],
    lane: [
      { id: 'header', label: 'header · auto' },
      { id: 'menu', label: 'menu · auto' },
      { id: 'main', label: 'main · auto' },
    ],
  },
  {
    title: 'z-index: 1 builds a platform',
    caption:
      'A positioned box with a z-index other than auto forms a stacking context. Picture a platform: header and everything inside it now rise and fall together, at rank 1 in the root.',
    line: 3,
    header: HEADER_1,
    main: FLAT.main,
    menu: { z: 1.0, ctx: false, label: 'menu' },
    focus: 'header',
    out: [],
    lane: [
      { id: 'main', label: 'main · auto' },
      { id: 'header', label: 'header · z 1' },
    ],
  },
  {
    title: '9999, inside the platform',
    caption:
      'menu gets z-index: 9999. But menu lives on header’s platform, so 9999 only ranks it against other boxes on that same platform. It is the highest thing on a platform at height 1.',
    line: 6,
    header: HEADER_1,
    main: FLAT.main,
    menu: MENU_IN,
    focus: 'menu',
    out: [],
    lane: [
      { id: 'main', label: 'main · auto' },
      { id: 'header', label: 'header · z 1' },
    ],
  },
  {
    title: 'main gets z-index: 2',
    caption:
      'main forms its own context at rank 2 in the root. The root compares only its direct members: header (1) and main (2). main’s platform goes above header’s, and everything on it.',
    line: 8,
    header: HEADER_1,
    main: MAIN_2,
    menu: MENU_IN,
    focus: 'main',
    out: [],
    lane: [
      { id: 'header', label: 'header · z 1' },
      { id: 'main', label: 'main · z 2' },
    ],
  },
  {
    title: 'main wins the overlap',
    caption:
      'elementFromPoint returns the top box at (50, 100), where menu and main overlap. It is main. 9999 never met 2: they were never in the same context.',
    line: 19,
    header: HEADER_1,
    main: MAIN_2,
    menu: MENU_IN,
    winner: 'main',
    lane: [
      { id: 'header', label: 'header · z 1' },
      { id: 'main', label: 'main · z 2' },
    ],
    out: [L1],
  },
  {
    title: 'Take header’s z-index away',
    caption:
      'With z-index: auto, header is still positioned but no longer a stacking context. Its platform dissolves, and menu drops into the root, where its 9999 now ranks against main’s 2.',
    line: 20,
    header: HEADER_AUTO,
    main: MAIN_2,
    menu: { z: 2.4, ctx: true, label: 'menu · 9999' },
    focus: 'header',
    lane: [
      { id: 'header', label: 'header · auto' },
      { id: 'main', label: 'main · z 2' },
      { id: 'menu', label: 'menu · z 9999' },
    ],
    out: [L1],
  },
  {
    title: 'Now menu wins',
    caption: 'Same point, same 9999. Only the context changed, and the answer flips to menu.',
    line: 21,
    header: HEADER_AUTO,
    main: MAIN_2,
    menu: { z: 2.4, ctx: true, label: 'menu · 9999' },
    winner: 'menu',
    lane: [
      { id: 'header', label: 'header · auto' },
      { id: 'main', label: 'main · z 2' },
      { id: 'menu', label: 'menu · z 9999' },
    ],
    out: [L1, L2],
  },
  {
    title: 'opacity builds a platform too',
    caption:
      'opacity below 1 forms a stacking context with no z-index at all. header becomes a platform again, painted at level 0 with the z-index: auto boxes, and menu is trapped on it.',
    line: 22,
    header: HEADER_OP,
    main: MAIN_2,
    menu: { z: 0.6, ctx: true, label: 'menu · 9999' },
    focus: 'header',
    lane: [
      { id: 'header', label: 'header · 0' },
      { id: 'main', label: 'main · z 2' },
    ],
    out: [L1, L2],
  },
  {
    title: 'main wins again',
    caption:
      'A 1 % opacity change, and the menu is back under main. transform, filter, isolation and will-change on those properties do the same.',
    line: 23,
    header: HEADER_OP,
    main: MAIN_2,
    menu: { z: 0.6, ctx: true, label: 'menu · 9999' },
    winner: 'main',
    lane: [
      { id: 'header', label: 'header · 0' },
      { id: 'main', label: 'main · z 2' },
    ],
    out: [L1, L2, L3],
  },
  {
    title: 'Climb to the shared parent',
    caption:
      'To predict an overlap, walk up from both boxes to the first context they share, then compare the ranks of the two branches there. Numbers lower down never matter.',
    header: HEADER_OP,
    main: MAIN_2,
    menu: { z: 0.6, ctx: true, label: 'menu · 9999' },
    lane: [
      { id: 'header', label: 'header · 0' },
      { id: 'main', label: 'main · z 2' },
    ],
    out: [L1, L2, L3],
  },
]
