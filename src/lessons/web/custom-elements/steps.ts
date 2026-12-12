import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-web.mjs custom-elements.html` (served over http://localhost).
 * Output copied verbatim.
 */
export const code = `<x-tag id="early" size="s"></x-tag>
<script>
  class XTag extends HTMLElement {
    static observedAttributes = ['size']
    constructor() {
      super()
      console.log('constructor', this.isConnected)
    }
    connectedCallback() {
      console.log('connected', this.id || '-')
    }
    attributeChangedCallback(name, old, now) {
      console.log('attr', name, old, '→', now)
    }
    disconnectedCallback() {
      console.log('disconnected')
    }
  }
  const early = document.querySelector('x-tag')
  console.log('before:', early instanceof XTag)
  customElements.define('x-tag', XTag)
  console.log('after:', early instanceof XTag)

  early.setAttribute('size', 'l')
  early.setAttribute('title', 'ignored')
  const late = document.createElement('x-tag')
  console.log('created')
  document.body.append(late)
  early.remove()
</script>`

export type Callback = 'constructor' | 'attr' | 'connected' | 'disconnected'
export type ElId = 'early' | 'late'

export interface El {
  /** In the document, or created/removed and outside it. */
  where: 'doc' | 'out'
  /** Upgraded to an XTag instance, or still a plain HTMLElement. */
  upgraded: boolean
  label: string
}

export interface Step extends BaseStep {
  /** customElements.define has run. */
  defined: boolean
  els: Partial<Record<ElId, El>>
  /** The callback running this step, and on which element. */
  fired?: Callback
  target?: ElId
  /** setAttribute on an attribute that is not observed: nothing fires. */
  ignored?: boolean
  focus?: ElId
}

const L = [
  'log · before: false',
  'log · constructor true',
  'log · attr size null → s',
  'log · connected early',
  'log · after: true',
  'log · attr size s → l',
  'log · constructor false',
  'log · created',
  'log · connected -',
  'log · disconnected',
]
const upto = (n: number) => L.slice(0, n)
const RAW: El = { where: 'doc', upgraded: false, label: 'x-tag · size s' }
const UP_S: El = { where: 'doc', upgraded: true, label: 'XTag · size s' }
const UP_L: El = { where: 'doc', upgraded: true, label: 'XTag · size l' }
const LATE_OUT: El = { where: 'out', upgraded: true, label: 'XTag · late' }
const LATE_IN: El = { where: 'doc', upgraded: true, label: 'XTag · late' }

export const steps: Step[] = [
  {
    title: 'An unknown tag is still an element',
    caption:
      'The parser meets <x-tag> before any script defines it. Names with a hyphen are valid custom element names, so it becomes a plain HTMLElement and waits, attributes and all.',
    line: 1,
    defined: false,
    els: { early: RAW },
    focus: 'early',
    out: [],
  },
  {
    title: 'Not an XTag yet',
    caption:
      'The class exists, but the browser has not connected it to the tag. instanceof XTag is false: this element is still an undefined custom element.',
    line: 20,
    defined: false,
    els: { early: RAW },
    focus: 'early',
    out: upto(1),
  },
  {
    title: 'define() upgrades what is already there',
    caption:
      'customElements.define registers the name. The browser then upgrades every <x-tag> already in the document: it runs the constructor on the existing element. It is already connected.',
    line: 21,
    defined: true,
    els: { early: UP_S },
    fired: 'constructor',
    target: 'early',
    out: upto(2),
  },
  {
    title: 'Existing attributes fire first',
    caption:
      'size was in the HTML, and size is observed. During the upgrade, attributeChangedCallback runs for it with old value null, before connectedCallback.',
    line: 13,
    defined: true,
    els: { early: UP_S },
    fired: 'attr',
    target: 'early',
    out: upto(3),
  },
  {
    title: 'Then connectedCallback',
    caption:
      'The element is in the document, so connectedCallback runs last. Do setup that needs attributes or the DOM here, not in the constructor.',
    line: 10,
    defined: true,
    els: { early: UP_S },
    fired: 'connected',
    target: 'early',
    out: upto(4),
  },
  {
    title: 'Now it is an XTag',
    caption:
      'Upgrading changed the prototype of the same object. The early reference from before define() now passes instanceof XTag; nothing was replaced.',
    line: 22,
    defined: true,
    els: { early: UP_S },
    focus: 'early',
    out: upto(5),
  },
  {
    title: 'An observed attribute changes',
    caption: 'setAttribute("size", "l") runs attributeChangedCallback synchronously, with the old and the new value.',
    line: 24,
    defined: true,
    els: { early: UP_L },
    fired: 'attr',
    target: 'early',
    out: upto(6),
  },
  {
    title: 'Unobserved attributes are silent',
    caption:
      'title is not in observedAttributes, so the attribute changes and no callback runs. The list is read once, at define() time.',
    line: 25,
    defined: true,
    els: { early: UP_L },
    ignored: true,
    focus: 'early',
    out: upto(6),
  },
  {
    title: 'createElement runs the constructor now',
    caption:
      'The name is defined, so createElement builds an XTag immediately. The constructor runs at once, but the element is not in any document: isConnected is false.',
    line: 26,
    defined: true,
    els: { early: UP_L, late: LATE_OUT },
    fired: 'constructor',
    target: 'late',
    out: upto(7),
  },
  {
    title: 'Created is not connected',
    caption: 'Between createElement and append, no connectedCallback has run. A constructor that reads children or attributes would see nothing yet.',
    line: 27,
    defined: true,
    els: { early: UP_L, late: LATE_OUT },
    focus: 'late',
    out: upto(8),
  },
  {
    title: 'append connects it',
    caption: 'Inserting the element into the document runs connectedCallback. It has no id, so it logs "-".',
    line: 28,
    defined: true,
    els: { early: UP_L, late: LATE_IN },
    fired: 'connected',
    target: 'late',
    out: upto(9),
  },
  {
    title: 'remove disconnects',
    caption:
      'Taking an element out runs disconnectedCallback. Moving it elsewhere runs disconnected, then connected again, so clean up in one and set up in the other.',
    line: 29,
    defined: true,
    els: { early: { ...UP_L, where: 'out' }, late: LATE_IN },
    fired: 'disconnected',
    target: 'early',
    out: upto(10),
  },
  {
    title: 'The order to remember',
    caption:
      'Upgrade or create: constructor. Observed attributes already present: attributeChangedCallback. In the document: connectedCallback. Out of it: disconnectedCallback.',
    defined: true,
    els: { early: { ...UP_L, where: 'out' }, late: LATE_IN },
    out: upto(10),
  },
]
