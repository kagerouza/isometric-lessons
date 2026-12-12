import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-css.mjs content-visibility.html` (800 × 600 viewport, the
 * default 8 px body margin), three times with the same output each time. Output copied verbatim.
 * The script waits for one rendering update (rAF, then a task) because the browser decides which auto
 * sections are near the viewport during rendering, not when the script reads a size. A side run (not shown)
 * listed which sections were skipped after that update: 0–4 rendered, 5–11 skipped. Before that first update
 * the sections report their placeholder size, so the lesson never reads them earlier.
 * No --trace: the trace counts Layout events, not how many boxes each one touched, so it can't show the
 * saving. The sizes and checkVisibility() show it instead.
 */
export const code = `<style>
  .s {
    content-visibility: auto;
    contain-intrinsic-size: auto 300px;
  }
  .s p { height: 300px; margin: 0; }
</style>
<main></main>
<script>
  const main = document.querySelector('main')
  main.innerHTML =
    '<div class="s"><p></p></div>'.repeat(12)
  const s = [...main.children]
  const last = s[11]
  last.firstChild.style.height = '900px'
  const skip = (el) => !el.firstChild
    .checkVisibility({ contentVisibilityAuto: true })
  const show = () => console.log('skipped',
    s.filter(skip).length, 'last', last.offsetHeight)
  // wait for the first rendering update
  requestAnimationFrame(() => setTimeout(() => {
    show()
    console.log('main', main.offsetHeight)
    last.style.contentVisibility = 'visible'
    show()
    console.log('main', main.offsetHeight)
  }))
</script>`

/** idle: not decided yet · rendered: laid out and painted · skipped: a placeholder · forced: made visible by script. */
export type SectionState = 'idle' | 'rendered' | 'skipped' | 'forced'
export type Fence = 'layout' | 'style' | 'paint' | 'size'

export interface Step extends BaseStep {
  /** State of each of the 12 sections, top of the page first. */
  sections: SectionState[]
  /** The height the last section takes up in layout, in px. */
  lastH: number
  /** main's offsetHeight once logged. */
  mainH?: number
  /** The containment the last section currently has. */
  fences: Fence[]
  /** Show the "near the viewport" pad. */
  near: boolean
  /** The section (index) or fence this step is about. */
  focus?: number | Fence
}

const IDLE: SectionState[] = Array(12).fill('idle')
const DECIDED: SectionState[] = [...Array<SectionState>(5).fill('rendered'), ...Array<SectionState>(7).fill('skipped')]
const FORCED: SectionState[] = [...DECIDED.slice(0, 11), 'forced']
const ALL: Fence[] = ['layout', 'style', 'paint', 'size']
const OPEN: Fence[] = ['layout', 'style', 'paint']

const L1 = 'log · skipped 7 last 300'
const L2 = 'log · main 3600'
const L3 = 'log · skipped 6 last 900'
const L4 = 'log · main 4200'

export const steps: Step[] = [
  {
    title: 'A long page of sections',
    caption:
      'main gets twelve sections. Each holds a 300 px paragraph, except the last, whose paragraph is 900 px tall. The viewport is only 600 px, so most of the page is off-screen.',
    line: 12,
    sections: IDLE,
    lastH: 900,
    fences: [],
    near: false,
    focus: 11,
    out: [],
  },
  {
    title: 'contain draws a fence',
    caption:
      'contain promises the browser that a subtree keeps to itself. layout: nothing inside moves anything outside. style: counters stay inside. paint: nothing draws outside the box. size: its size ignores its children.',
    sections: IDLE,
    lastH: 900,
    fences: ALL,
    near: false,
    out: [],
  },
  {
    title: 'content-visibility: auto',
    caption:
      'Every section now has layout, style and paint containment. When a section is far from the viewport the browser also adds size containment and skips laying out and painting its contents.',
    line: 3,
    sections: IDLE,
    lastH: 900,
    fences: OPEN,
    near: false,
    focus: 'paint',
    out: [],
  },
  {
    title: 'A placeholder size',
    caption:
      'A skipped section has size containment, so its children can’t give it a height. contain-intrinsic-size supplies one: 300 px, the same as a real section, so the scrollbar stays honest.',
    line: 4,
    sections: IDLE,
    lastH: 900,
    fences: ALL,
    near: false,
    focus: 'size',
    out: [],
  },
  {
    title: 'Rendering decides, not script',
    caption:
      'Which sections are near the viewport is worked out during a rendering update. So the script waits for one frame before it measures anything.',
    line: 21,
    sections: DECIDED,
    lastH: 300,
    fences: ALL,
    near: true,
    out: [],
  },
  {
    title: 'Seven sections skipped',
    caption:
      'Sections 0 to 4 are on-screen or close to it, so they were laid out and painted. The other seven were skipped: checkVisibility reports their contents as not rendered.',
    line: 22,
    sections: DECIDED,
    lastH: 300,
    fences: ALL,
    near: true,
    out: [L1],
  },
  {
    title: 'The last section says 300',
    caption:
      'Its paragraph is 900 px tall, but nobody laid it out. With size containment, offsetHeight reports the placeholder: 300 px.',
    line: 22,
    sections: DECIDED,
    lastH: 300,
    fences: ALL,
    near: true,
    focus: 11,
    out: [L1],
  },
  {
    title: 'main adds up placeholders',
    caption:
      'main is 12 × 300 = 3600 px. Layout of the page used each skipped section’s placeholder and never walked into its subtree. On a page with thousands of nodes per section, that is where the time goes.',
    line: 23,
    sections: DECIDED,
    lastH: 300,
    mainH: 3600,
    fences: ALL,
    near: true,
    out: [L1, L2],
  },
  {
    title: 'Force the last one visible',
    caption:
      'content-visibility: visible removes the skipping and all four fences. Reading a size now forces a real layout of that subtree.',
    line: 24,
    sections: FORCED,
    lastH: 900,
    mainH: 3600,
    fences: [],
    near: true,
    focus: 11,
    out: [L1, L2],
  },
  {
    title: 'Now it is 900',
    caption: 'Six sections are still skipped. The last one was laid out, and its own children set its height: 900 px.',
    line: 25,
    sections: FORCED,
    lastH: 900,
    mainH: 3600,
    fences: [],
    near: true,
    out: [L1, L2, L3],
  },
  {
    title: 'The page grows',
    caption:
      'main is now 3600 − 300 + 900 = 4200 px. That jump is why the placeholder should be close to the real size: a bad guess moves the scrollbar when a section renders.',
    line: 26,
    sections: FORCED,
    lastH: 900,
    mainH: 4200,
    fences: [],
    near: true,
    out: [L1, L2, L3, L4],
  },
  {
    title: 'auto remembers',
    caption:
      'The auto in “auto 300px” stores a section’s last rendered size. Once a section has rendered and scrolls away again, it is skipped at that size instead of 300 px, so the page doesn’t jump back.',
    sections: FORCED,
    lastH: 900,
    mainH: 4200,
    fences: [],
    near: true,
    out: [L1, L2, L3, L4],
  },
]
