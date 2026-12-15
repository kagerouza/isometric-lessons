import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-web.mjs dom-events.html` (served over http://localhost). Output copied
 * verbatim; identical on three runs. The clicks are synthetic (el.click()): they travel the same capture → target →
 * bubble path a real click does, which is all this sample needs.
 */
export const code = `<ul id="list"><li>one</li></ul>
<a id="keep" href="#keep">keep</a>
<a id="stop" href="#stop">stop</a>
<script>
  const list = document.querySelector('#list')
  const phase = ['', 'capture', 'target', 'bubble']
  const spy = (node, name) => {
    for (const capture of [true, false])
      node.addEventListener('click', (e) => {
        console.log(name, phase[e.eventPhase])
      }, { capture, once: true })
  }
  spy(window, 'window')
  spy(list, 'ul')
  spy(list.firstChild, 'li')
  list.firstChild.click()

  list.addEventListener('click', (e) => {
    const li = e.target.closest('li')
    console.log('picked', li.textContent)
  })
  list.insertAdjacentHTML('beforeend',
    '<li><b>two</b></li>')
  list.querySelector('b').click()

  document.addEventListener('click', (e) => {
    const { id } = e.target
    console.log('doc saw', id, e.defaultPrevented)
  })
  const [keep, stop] = document.links
  keep.onclick = (e) => e.preventDefault()
  stop.onclick = (e) => e.stopPropagation()
  keep.click()
  console.log('hash:', location.hash || '(none)')
  stop.click()
  console.log('hash:', location.hash)
</script>`

/** Nodes of the page: window, document, the list and its items, the two links. */
export type NodeId = 'win' | 'doc' | 'ul' | 'li1' | 'li2' | 'keep' | 'stop'

export interface Hop {
  from: NodeId
  to: NodeId
  /** capture: on the way down; bubble: on the way up. */
  kind: 'capture' | 'bubble'
}

export interface Step extends BaseStep {
  /** The li added later (delegation) is on the page. */
  li2: boolean
  /** What the event plate says: the event, its phase and where it is. */
  event?: string
  /** Where the event is this step (amber). */
  focus: NodeId[]
  /** Listeners that ran for this event (green). */
  heard: NodeId[]
  /** Nodes holding a listener that is waiting (sky). */
  waiting: NodeId[]
  /** The path drawn so far. */
  hops: Hop[]
  /** A listener that never ran because propagation stopped before it (coral, alert ring). */
  stopped?: NodeId
  /** location.hash, and whether the default action ran (green), was cancelled (coral) or has not happened (slate). */
  hash: { label: string; tone: 'neutral' | 'webapi' | 'micro' }
}

const L = [
  'log · window capture',
  'log · ul capture',
  'log · li target',
  'log · li target',
  'log · ul bubble',
  'log · window bubble',
  'log · picked two',
  'log · doc saw keep true',
  'log · hash: (none)',
  'log · hash: #stop',
]
const upto = (n: number) => L.slice(0, n)
const NO_HASH = { label: 'hash: (none)', tone: 'neutral' } as const
const DOWN: Hop[] = [
  { from: 'win', to: 'doc', kind: 'capture' },
  { from: 'doc', to: 'ul', kind: 'capture' },
  { from: 'ul', to: 'li1', kind: 'capture' },
]
const UP: Hop[] = [
  { from: 'li1', to: 'ul', kind: 'bubble' },
  { from: 'ul', to: 'doc', kind: 'bubble' },
  { from: 'doc', to: 'win', kind: 'bubble' },
]
const SPIES: NodeId[] = ['win', 'ul', 'li1']

export const steps: Step[] = [
  {
    title: 'Six listeners, one click',
    caption:
      'spy() puts two click listeners on window, the <ul> and the first <li>: one for the capture phase, one for bubbling. Each is { once: true }. Nothing has fired yet.',
    line: 13,
    li2: false,
    focus: [],
    heard: [],
    waiting: SPIES,
    hops: [],
    hash: NO_HASH,
    out: [],
  },
  {
    title: 'Capture: from window down',
    caption:
      'li.click() dispatches a click whose target is the <li>. It does not start there: it starts at window and walks down. Capture listeners on window and the <ul> run first. document has none, so it passes silently.',
    line: 16,
    li2: false,
    event: 'click · capture · ul',
    focus: ['ul'],
    heard: ['win', 'ul'],
    waiting: ['li1'],
    hops: DOWN.slice(0, 2),
    hash: NO_HASH,
    out: upto(2),
  },
  {
    title: 'At the target, phase 2',
    caption:
      'On the <li> itself eventPhase is 2, AT_TARGET, for both of its listeners. The capture flag does not matter on the target: both run, in the order they were added.',
    line: 10,
    li2: false,
    event: 'click · target · li',
    focus: ['li1'],
    heard: ['win', 'ul', 'li1'],
    waiting: [],
    hops: DOWN,
    hash: NO_HASH,
    out: upto(4),
  },
  {
    title: 'Bubble: back up to window',
    caption:
      'Then the event climbs the same path in reverse. The bubble listeners on the <ul> and window run. Capture down, target, bubble up: every listener on the path gets one turn.',
    line: 10,
    li2: false,
    event: 'click · bubble · window',
    focus: ['win'],
    heard: ['win', 'ul', 'li1'],
    waiting: [],
    hops: [...DOWN, ...UP],
    hash: NO_HASH,
    out: upto(6),
  },
  {
    title: 'once: true removed them all',
    caption:
      'Each spy listener was added with { once: true }, so the browser removed it after its first call. The next click on the page reaches none of the six.',
    line: 11,
    li2: false,
    focus: [],
    heard: [],
    waiting: [],
    hops: [],
    hash: NO_HASH,
    out: upto(6),
  },
  {
    title: 'One listener for the whole list',
    caption:
      'Delegation: a single listener on the <ul>, added before the second <li> even exists. insertAdjacentHTML then adds <li><b>two</b></li>. No listener is attached to it.',
    line: 22,
    li2: true,
    focus: ['li2'],
    heard: [],
    waiting: ['ul'],
    hops: [],
    hash: NO_HASH,
    out: upto(6),
  },
  {
    title: 'closest finds the item',
    caption:
      'Clicking the <b> bubbles to the <ul>, where e.target is the <b>, not the <li>. e.target.closest("li") walks up to the item that was hit. One listener serves items added at any time.',
    line: 19,
    li2: true,
    event: 'click · bubble · ul',
    focus: ['ul'],
    heard: ['ul'],
    waiting: [],
    hops: [{ from: 'li2', to: 'ul', kind: 'bubble' }],
    hash: NO_HASH,
    out: upto(7),
  },
  {
    title: 'preventDefault still bubbles',
    caption:
      'keep’s handler calls preventDefault(). The event keeps travelling: document hears it, with defaultPrevented true. Only what the browser would do afterwards is cancelled, so location.hash stays empty.',
    line: 34,
    li2: true,
    event: 'click · bubble · document',
    focus: ['doc'],
    heard: ['keep', 'doc'],
    waiting: [],
    hops: [{ from: 'keep', to: 'doc', kind: 'bubble' }],
    hash: { label: 'hash: (none)', tone: 'webapi' },
    out: upto(9),
  },
  {
    title: 'stopPropagation is the opposite',
    caption:
      'stop’s handler calls stopPropagation(). The event never reaches document, so its listener stays silent. Nothing cancelled the default, so the link is followed: hash becomes #stop.',
    line: 36,
    li2: true,
    event: 'click · target · a#stop',
    focus: ['stop'],
    heard: ['stop'],
    waiting: [],
    hops: [],
    stopped: 'doc',
    hash: { label: 'hash: #stop', tone: 'micro' },
    out: upto(10),
  },
  {
    title: 'Two separate switches',
    caption:
      'Propagation decides who hears the event; the default action is what the browser does after. stopPropagation ends the trip, preventDefault cancels the action. Neither implies the other.',
    li2: true,
    focus: [],
    heard: ['keep', 'stop'],
    waiting: ['ul', 'doc'],
    hops: [],
    hash: { label: 'hash: #stop', tone: 'micro' },
    out: upto(10),
  },
]
