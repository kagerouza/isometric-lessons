import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/device-mode`). page.emulate() makes the calls the device
 * toolbar makes: Emulation.setDeviceMetricsOverride (width, mobile, device pixel ratio),
 * Emulation.setTouchEmulationEnabled (touch) and Emulation.setUserAgentOverride (the UA string). Without a viewport tag
 * this Edge lays a mobile page out 981 px wide (the spec's 980 plus one). Output copied verbatim; identical over three
 * runs. Only Chromium runs here: nothing in this lesson is Safari output.
 */
export const code = `// @file: index.html
<!doctype html>
<img id="logo" src="/logo-1x.svg"
  srcset="/logo-1x.svg 1x, /logo-2x.svg 2x">

// @file: meta.html
<!doctype html>
<meta name="viewport" content="width=device-width">
<img id="logo" src="/logo-1x.svg"
  srcset="/logo-1x.svg 1x, /logo-2x.svg 2x">

// @file: logo-1x.svg
<svg xmlns="http://www.w3.org/2000/svg"/>

// @file: logo-2x.svg
<svg xmlns="http://www.w3.org/2000/svg"/>

// @file: run.js
const page = await open()
const get = (js) => page.eval(js)
const phone = { width: 375, mobile: true }
await page.emulate(phone)
await page.go('/')
console.log('no tag:', await get('innerWidth'))
await page.go('/meta.html')
console.log('tag:', await get('innerWidth'))
const src = "logo.currentSrc.split('/').pop()"
console.log('dpr 1:', await get(src))
await page.emulate({ ...phone, dpr: 2 })
await page.go('/meta.html')
console.log('dpr 2:', await get(src))
const mq = '(pointer: coarse)'
const coarse = \`matchMedia('\${mq}').matches\`
console.log('coarse:', await get(coarse))
await page.emulate({ touch: true })
await page.go('/meta.html')
console.log('touch, coarse:', await get(coarse))
await page.emulate({
  ua: 'Mozilla/5.0 (iPhone) Version/17.0 Safari' })
const ua = await get('navigator.userAgent')
console.log('says iPhone:', ua.includes('iPhone'))
const safariOnly = "'GestureEvent' in window"
console.log('Safari API:', await get(safariOnly))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: what the page uses ·
 * cost: wrong for a phone, missing · idle: not picked, unchanged.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** What the server sent: the pages and images. */
  sent: Plate[]
  /** What the device toolbar sets. */
  panel: Plate[]
  /** What the page reads back. */
  live: Plate[]
}

const OUT = [
  'no tag: 981',
  'tag: 375',
  'dpr 1: logo-1x.svg',
  'dpr 2: logo-2x.svg',
  'coarse: false',
  'touch, coarse: true',
  'says iPhone: true',
  'Safari API: false',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const sent = (idx: S = 'held', meta: S = 'held', x1: S = 'held', x2: S = 'held') => [
  p('s-idx', 'index.html', idx),
  p('s-meta', 'meta.html', meta),
  p('s-1x', 'logo-1x.svg', x1),
  p('s-2x', 'logo-2x.svg', x2),
]
const phone = (w: S = 'held', dpr = 'dpr 1', d: S = 'held') => [p('d-w', 'width 375', w), p('d-mob', 'mobile', w), p('d-dpr', dpr, d)]

export const steps: Step[] = [
  {
    title: 'Device mode: a phone-sized viewport',
    caption: 'The device toolbar (the phone icon, Ctrl+Shift+M) sets a width, a pixel ratio and a mobile flag for this tab. Here: 375 px wide, mobile, like a small phone.',
    line: at('await page.emulate(phone)'),
    sent: sent(),
    panel: phone('focus'),
    live: [],
    out: [],
  },
  {
    title: 'No viewport tag: a 981 px page',
    caption: 'A mobile browser assumes a page without a viewport tag was built for desktop and lays it out about 980 px wide, then shrinks it. innerWidth says 981: your phone breakpoints never match.',
    line: at("console.log('no tag:'"),
    sent: sent('focus'),
    panel: phone(),
    live: [p('l-w', 'innerWidth 981', 'cost', true)],
    out: upTo(1),
  },
  {
    title: 'width=device-width',
    caption: 'meta.html has the tag. Now the layout viewport is the device’s width, 375 px, and @media (max-width: 600px) means what you meant. Device mode is the quickest way to notice a missing tag.',
    line: at('<meta name="viewport" content="width=device-width">'),
    sent: sent('held', 'focus'),
    panel: phone(),
    live: [p('l-w', 'innerWidth 375', 'ok')],
    out: upTo(2),
  },
  {
    title: 'Pixel ratio 1: the 1x image',
    caption: 'srcset lists two files and lets the browser choose. currentSrc is the one it actually picked, the same URL the Network panel shows. At ratio 1 it’s logo-1x.svg.',
    line: at("console.log('dpr 1:'"),
    sent: sent('held', 'held', 'ok', 'idle'),
    panel: phone('held', 'dpr 1', 'focus'),
    live: [p('l-w', 'innerWidth 375', 'held'), p('l-img', 'logo-1x.svg', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Pixel ratio 2: the 2x image',
    caption: 'Set the ratio to 2, as on most phones, and reload: devicePixelRatio is 2 and the browser picks logo-2x.svg. This is how you check a retina image without a retina screen.',
    line: at("console.log('dpr 2:'"),
    sent: sent('held', 'held', 'idle', 'ok'),
    panel: phone('held', 'dpr 2', 'focus'),
    live: [p('l-w', 'innerWidth 375', 'held'), p('l-img', 'logo-2x.svg', 'ok')],
    out: upTo(4),
  },
  {
    title: 'Small, but still a mouse',
    caption: 'A narrow viewport doesn’t make the pointer a finger. (pointer: coarse) is still false, so CSS that enlarges tap targets for touch doesn’t apply yet.',
    line: at("console.log('coarse:'"),
    sent: sent(),
    panel: [...phone('held', 'dpr 2'), p('d-touch', 'touch off', 'idle')],
    live: [p('l-w', 'innerWidth 375', 'held'), p('l-img', 'logo-2x.svg', 'held'), p('l-ptr', 'pointer: fine', 'cost')],
    out: upTo(5),
  },
  {
    title: 'Touch makes the pointer coarse',
    caption: 'Device mode turns touch on with a phone preset (here it’s set alone). After a reload, (pointer: coarse) matches, and the mouse cursor becomes a circle that sends touch events.',
    line: at("console.log('touch, coarse:'"),
    sent: sent(),
    panel: [...phone('held', 'dpr 2'), p('d-touch', 'touch on', 'focus')],
    live: [p('l-w', 'innerWidth 375', 'held'), p('l-img', 'logo-2x.svg', 'held'), p('l-ptr', 'pointer: coarse', 'ok')],
    out: upTo(6),
  },
  {
    title: 'The UA string says iPhone',
    caption: 'Picking an iPhone preset also swaps the user-agent string. navigator.userAgent now says iPhone, so any code that sniffs the string believes it.',
    line: at("console.log('says iPhone:'"),
    sent: sent(),
    panel: [p('d-w', 'width 375', 'held'), p('d-dpr', 'dpr 2', 'held'), p('d-ua', 'UA: iPhone', 'focus')],
    live: [p('l-ua', 'UA says iPhone', 'focus')],
    out: upTo(7),
  },
  {
    title: 'The engine is still Chromium',
    caption: 'GestureEvent exists only in Safari, and it’s still missing. Device mode changes sizes and strings, not the engine: Safari’s CSS, real touch, a real GPU and a real network need a real phone.',
    line: at("console.log('Safari API:'"),
    sent: sent(),
    panel: [p('d-w', 'width 375', 'held'), p('d-dpr', 'dpr 2', 'held'), p('d-ua', 'UA: iPhone', 'held')],
    live: [p('l-ua', 'UA says iPhone', 'held'), p('l-eng', 'engine Chromium', 'cost', true)],
    out: OUT,
  },
]
