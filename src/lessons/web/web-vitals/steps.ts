import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-web.mjs web-vitals.html` (served over http://localhost, 800 × 600).
 * Output copied verbatim; identical on three runs because the page buckets every time it prints (`< 1 s`,
 * `> 200 ms`). The CLS value 0.12 is computed from layout, not time, and held on every run.
 *
 * INP is modelled, not measured: real INP comes from Event Timing entries, which only trusted input (a real mouse or
 * key) creates; el.click() makes none. The sample times click → next animation frame instead.
 */
export const code = `<h1>News</h1>
<div id="banner" style="font-size: 100px"></div>
<div style="height: 400px">story</div>
<div id="ad" style="min-height: 100px"></div>
<button onclick="like()">like</button>
<script>
  const sec = (t) => (t > 1000 ? '> 1 s' : '< 1 s')
  const seen = (type, fn) =>
    new PerformanceObserver((list) =>
      list.getEntries().forEach(fn)
    ).observe({ type, buffered: true })
  seen('largest-contentful-paint', (e) => {
    const t = sec(e.startTime)
    console.log('LCP', e.element.tagName, t)
  })
  let cls = 0
  seen('layout-shift', (e) => { cls += e.value })
  const wait = (ms) =>
    new Promise((r) => setTimeout(r, ms))
  const like = () => {
    const end = performance.now() + 250
    while (performance.now() < end) {} // busy
  }
  ;(async () => {
    await wait(1200)
    banner.textContent = 'Late news'
    await wait(300)
    console.log('CLS:', cls.toFixed(2), cls > 0.1)
    const before = cls
    ad.textContent = 'ad'
    await wait(300)
    console.log('shift from ad:', cls - before)
    const t0 = performance.now()
    document.querySelector('button').click()
    await new Promise(requestAnimationFrame)
    const gap = performance.now() - t0
    const ms = gap > 200 ? '> 200 ms' : '< 200 ms'
    console.log('click to next frame:', ms)
    done()
  })()
</script>`

/** Boxes on the page, top to bottom. */
export type BoxId = 'h1' | 'banner' | 'story' | 'ad' | 'button'

type Tone = 'neutral' | 'stack' | 'macro' | 'micro' | 'webapi'

export interface Metric {
  label: string
  tone: Tone
}

export interface Step extends BaseStep {
  /** The late banner is on the page (and has pushed everything below it down). */
  banner: boolean
  /** The reserved ad slot has its content. */
  adFilled: boolean
  /** Boxes in focus this step (amber). */
  focus: BoxId[]
  /** Boxes that moved in a layout shift (coral). */
  shifted: BoxId[]
  /** The LCP candidate the browser reports (green). */
  lcp?: BoxId
  metrics: { lcp: Metric; cls: Metric; inp: Metric }
  /** The main thread: the click handler's task and the frame after it. */
  lane: { task?: Tone; frame?: Tone }
  /** The click arrow from the button to the main thread. */
  click?: boolean
}

const L = [
  'log · LCP H1 < 1 s',
  'log · LCP DIV > 1 s',
  'log · CLS: 0.12 true',
  'log · shift from ad: 0',
  'log · click to next frame: > 200 ms',
]
const upto = (n: number) => L.slice(0, n)
const M0 = {
  lcp: { label: 'LCP · waiting', tone: 'neutral' },
  cls: { label: 'CLS · 0', tone: 'neutral' },
  inp: { label: 'INP model · –', tone: 'neutral' },
} satisfies Step['metrics']
const LCP_H1: Metric = { label: 'LCP · h1 < 1 s', tone: 'micro' }
const LCP_DIV: Metric = { label: 'LCP · div > 1 s', tone: 'webapi' }
const CLS_BAD: Metric = { label: 'CLS · 0.12 > 0.1', tone: 'webapi' }
const INP_BAD: Metric = { label: 'INP model · > 200 ms', tone: 'webapi' }

export const steps: Step[] = [
  {
    title: 'Observers that look back',
    caption:
      'Two PerformanceObservers, one for largest-contentful-paint and one for layout-shift. buffered: true also delivers entries recorded before observe() was called, so nothing from the first paint is missed.',
    line: 11,
    banner: false,
    adFilled: false,
    focus: [],
    shifted: [],
    metrics: M0,
    lane: {},
    out: [],
  },
  {
    title: 'First paint: the h1 is the largest',
    caption:
      'At first paint the biggest text on screen is the <h1>, so it is the first LCP candidate. The “story” div is taller but holds one short word: LCP measures the painted text, not the box.',
    line: 14,
    banner: false,
    adFilled: false,
    focus: ['h1'],
    shifted: [],
    lcp: 'h1',
    metrics: { ...M0, lcp: LCP_H1 },
    lane: {},
    out: upto(1),
  },
  {
    title: 'Something bigger arrives late',
    caption:
      'After 1.2 s the banner gets “Late news” at 100px. It is now the largest content painted, so the browser reports a new LCP entry. LCP is the last candidate: this page’s LCP is over a second.',
    line: 26,
    banner: true,
    adFilled: false,
    focus: ['banner'],
    shifted: [],
    lcp: 'banner',
    metrics: { ...M0, lcp: LCP_DIV },
    lane: {},
    out: upto(2),
  },
  {
    title: 'Everything below it jumped',
    caption:
      'The banner was inserted above the story, so the story, the ad slot and the button all moved down. Each visible move is a layout-shift entry: impact (how much of the screen moved) × distance (how far).',
    line: 28,
    banner: true,
    adFilled: false,
    focus: [],
    shifted: ['story', 'ad', 'button'],
    lcp: 'banner',
    metrics: { ...M0, lcp: LCP_DIV, cls: CLS_BAD },
    lane: {},
    out: upto(3),
  },
  {
    title: 'Reserved space shifts nothing',
    caption:
      'The ad slot already had min-height: 100px, so filling it changes no box’s position. No layout-shift entry, CLS unchanged. Reserve space for late content (width, height, aspect-ratio, min-height) and it can arrive whenever it likes.',
    line: 32,
    banner: true,
    adFilled: true,
    focus: ['ad'],
    shifted: [],
    lcp: 'banner',
    metrics: { ...M0, lcp: LCP_DIV, cls: CLS_BAD },
    lane: {},
    out: upto(4),
  },
  {
    title: 'A click lands on a busy handler',
    caption:
      'button.click() runs like(), which keeps the main thread busy for 250 ms. While a task runs, the browser can’t paint: whatever the click should change stays on screen unchanged.',
    line: 34,
    banner: true,
    adFilled: true,
    focus: ['button'],
    shifted: [],
    metrics: { ...M0, lcp: LCP_DIV, cls: CLS_BAD },
    lane: { task: 'webapi' },
    click: true,
    out: upto(4),
  },
  {
    title: 'The next frame waits for it',
    caption:
      'requestAnimationFrame fires just before the next paint, so click → rAF approximates what INP measures: input to next frame. Here it is over 200 ms, which INP rates as “needs improvement”.',
    line: 38,
    banner: true,
    adFilled: true,
    focus: [],
    shifted: [],
    metrics: { ...M0, lcp: LCP_DIV, cls: CLS_BAD, inp: INP_BAD },
    lane: { task: 'webapi', frame: 'stack' },
    click: true,
    out: upto(5),
  },
  {
    title: 'Three numbers, three causes',
    caption:
      'LCP: the main content came late. CLS: content was inserted without reserved space. INP: a handler held the main thread. Good is LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms, at the 75th percentile of real visits.',
    banner: true,
    adFilled: true,
    focus: [],
    shifted: [],
    lcp: 'banner',
    metrics: { lcp: LCP_DIV, cls: CLS_BAD, inp: INP_BAD },
    lane: { task: 'webapi', frame: 'stack' },
    out: upto(5),
  },
]
