import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-web.mjs shadow-events.html` (served over http://localhost).
 * Output copied verbatim. In composedPath, the shadow root prints as #document-fragment and window has no
 * nodeName, so name() falls back to 'window'.
 */
export const code = `<x-btn id="host"></x-btn>
<script>
  const host = document.querySelector('x-btn')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = '<button id="inner">ok</button>'
  const inner = root.querySelector('button')
  const name = (n) => n.id || n.nodeName || 'window'

  root.addEventListener('click', (e) => {
    console.log('root sees', name(e.target))
  })
  document.addEventListener('click', (e) => {
    console.log('document sees', name(e.target))
    const path = e.composedPath().map(name)
    console.log('path:', path.join(' '))
  })
  inner.click()

  root.addEventListener('pick', (e) => {
    console.log(e.composed, 'root got pick')
  })
  document.addEventListener('pick', (e) => {
    console.log(e.composed, 'document got pick')
  })
  for (const composed of [false, true]) {
    const e = new CustomEvent('pick',
      { bubbles: true, composed })
    inner.dispatchEvent(e)
  }
</script>`

/** The document side (doc, host) and the shadow side (root, inner). */
export type NodeId = 'doc' | 'host' | 'root' | 'inner'

export interface Step extends BaseStep {
  /** The event, where it is now and what event.target looks like from there. */
  event?: { at: NodeId; label: string; composed: boolean }
  /** Nodes the event has passed through so far, in order (drawn as arrows). */
  path: NodeId[]
  /** The event stopped at the shadow boundary. */
  blocked?: boolean
  focus: NodeId[]
  /** Listeners that heard the event (green). */
  heard: NodeId[]
}

const L = [
  'log · root sees inner',
  'log · document sees host',
  'log · path: inner #document-fragment host BODY HTML #document window',
  'log · false root got pick',
  'log · true root got pick',
  'log · true document got pick',
]
const upto = (n: number) => L.slice(0, n)

export const steps: Step[] = [
  {
    title: 'A button inside a component',
    caption:
      'x-btn’s shadow tree holds a <button id="inner">. Two listeners wait: one on the shadow root, one on the document, outside.',
    line: 5,
    path: [],
    focus: ['inner'],
    heard: [],
    out: [],
  },
  {
    title: 'The click starts at the button',
    caption:
      'inner.click() fires a click whose real target is the button, deep in the shadow tree. Like any bubbling event, it climbs toward the root.',
    line: 17,
    event: { at: 'inner', label: 'target: inner', composed: true },
    path: ['inner'],
    focus: ['inner'],
    heard: [],
    out: [],
  },
  {
    title: 'Inside, the target is the button',
    caption:
      'At the shadow root, the listener is in the same tree as the button, so event.target is inner. Code inside the component sees its own elements.',
    line: 10,
    event: { at: 'root', label: 'target: inner', composed: true },
    path: ['inner', 'root'],
    focus: ['root'],
    heard: ['root'],
    out: upto(1),
  },
  {
    title: 'Crossing out, the target is retargeted',
    caption:
      'click is composed, so it leaves the shadow root and continues at the host. From here on, event.target is rewritten to the host: the document sees host, not inner.',
    line: 13,
    event: { at: 'doc', label: 'target: host', composed: true },
    path: ['inner', 'root', 'host', 'doc'],
    focus: ['doc'],
    heard: ['root', 'doc'],
    out: upto(2),
  },
  {
    title: 'composedPath() tells the whole trip',
    caption:
      'composedPath() lists every node the event visits, from the button up through the shadow root, the host, body, html, document and window.',
    line: 15,
    event: { at: 'doc', label: 'target: host', composed: true },
    path: ['inner', 'root', 'host', 'doc'],
    focus: [],
    heard: ['root', 'doc'],
    out: upto(3),
  },
  {
    title: 'Retargeting keeps the inside private',
    caption:
      'To the page, the component is one element: clicks come from x-btn. A closed shadow root goes further: from outside, composedPath() stops at the host.',
    line: 14,
    event: { at: 'doc', label: 'target: host', composed: true },
    path: ['inner', 'root', 'host', 'doc'],
    focus: ['host'],
    heard: ['root', 'doc'],
    out: upto(3),
  },
  {
    title: 'A custom event, composed: false',
    caption:
      'new CustomEvent("pick", { bubbles: true, composed: false }) is the default for events you create. It bubbles from the button to the shadow root, and the root’s listener hears it.',
    line: 28,
    event: { at: 'root', label: 'pick · not composed', composed: false },
    path: ['inner', 'root'],
    focus: ['root'],
    heard: ['root'],
    out: upto(4),
  },
  {
    title: 'It stops at the shadow root',
    caption:
      'Not composed means it never leaves the shadow tree. The document listener does not run: bubbles: true alone is not enough to get out.',
    line: 28,
    event: { at: 'root', label: 'pick · not composed', composed: false },
    path: ['inner', 'root'],
    blocked: true,
    focus: ['doc'],
    heard: ['root'],
    out: upto(4),
  },
  {
    title: 'composed: true crosses the border',
    caption:
      'The second pick is composed. It bubbles to the root, crosses to the host and reaches the document, retargeted on the way out like the click.',
    line: 28,
    event: { at: 'doc', label: 'pick · target: host', composed: true },
    path: ['inner', 'root', 'host', 'doc'],
    focus: ['doc'],
    heard: ['root', 'doc'],
    out: upto(6),
  },
  {
    title: 'Two flags, two questions',
    caption:
      'bubbles: does it climb past its target? composed: may it leave the shadow tree? A component event meant for the page needs both. Browser UI events like click and input are already composed.',
    path: ['inner', 'root', 'host', 'doc'],
    focus: [],
    heard: ['root', 'doc'],
    out: upto(6),
  },
]
