import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-web.mjs slots.html` (served over http://localhost).
 * Output copied verbatim. The default slot's 4 assigned nodes are p plus the three whitespace text nodes between
 * user-card's children (the span has slot="name", so it is not one of them).
 */
export const code = `<style>
  .name { color: green; }
</style>
<user-card>
  <span slot="name" class="name">Ada</span>
  <p>bio</p>
</user-card>
<script>
  const card = document.querySelector('user-card')
  const root = card.attachShadow({ mode: 'open' })
  root.innerHTML = \`<style>
    ::slotted(span) { color: red; font-weight: 700 }
  </style>
  <h3><slot name="name">anonymous</slot></h3>
  <slot></slot>\`

  const named = root.querySelector('slot[name]')
  const rest = root.querySelectorAll('slot')[1]
  const span = card.querySelector('span')
  const tags = (slot) => slot.assignedElements()
    .map((e) => e.localName).join(' ')
  console.log('parent:', span.parentNode.localName)
  console.log('slot:', span.assignedSlot.name)
  console.log('named:', tags(named))
  console.log('default:', tags(rest))
  console.log('nodes:', rest.assignedNodes().length)
  const s = getComputedStyle(span)
  console.log('span:', s.color, s.fontWeight)

  rest.addEventListener('slotchange', () => {
    console.log('slotchange:', tags(rest))
  })
  card.append(document.createElement('em'))
  console.log('appended')
</script>`

/** Light DOM (children of user-card) and the shadow tree's nodes. */
export type NodeId = 'host' | 'span' | 'p' | 'em' | 'root' | 'h3' | 'named' | 'rest'
export type RuleId = 'pageRule' | 'slotted'
export type Id = NodeId | RuleId

export interface Link {
  from: Id
  to: Id
  /** assign: a light child renders in a slot; style: a rule reaches an element. */
  kind: 'assign' | 'style'
}

export interface Step extends BaseStep {
  /** The shadow tree exists. */
  shadow: boolean
  /** The <em> has been appended. */
  em: boolean
  focus: Id[]
  /** Assigned to a slot / resolved (green). */
  done: Id[]
  labels?: Partial<Record<NodeId, string>>
  arrows: Link[]
}

const L = [
  'log · parent: user-card',
  'log · slot: name',
  'log · named: span',
  'log · default: p',
  'log · nodes: 4',
  'log · span: rgb(0, 128, 0) 700',
  'log · appended',
  'log · slotchange: p em',
]
const upto = (n: number) => L.slice(0, n)
const ASSIGN: Link[] = [
  { from: 'span', to: 'named', kind: 'assign' },
  { from: 'p', to: 'rest', kind: 'assign' },
]

export const steps: Step[] = [
  {
    title: 'Children of the host',
    caption:
      'user-card has two children in the page: a <span slot="name"> and a <p>. They are ordinary light DOM: the page wrote them, and the page’s .name rule matches the span.',
    line: 5,
    shadow: false,
    em: false,
    focus: ['span', 'p'],
    done: [],
    arrows: [],
    out: [],
  },
  {
    title: 'A shadow tree with two slots',
    caption:
      'The shadow tree puts a named slot inside an <h3> and a default slot below it. Once a shadow root exists, the host renders the shadow tree, not its own children.',
    line: 14,
    shadow: true,
    em: false,
    focus: ['named', 'rest'],
    done: [],
    arrows: [],
    out: [],
  },
  {
    title: 'The span did not move',
    caption:
      'Slotting changes where a child renders, not where it lives. span.parentNode is still user-card, and card.querySelector finds it in the light DOM.',
    line: 22,
    shadow: true,
    em: false,
    focus: ['span'],
    done: [],
    arrows: [],
    out: upto(1),
  },
  {
    title: 'slot="name" picks the named slot',
    caption:
      'The span’s slot attribute matches <slot name="name">, so it is assigned there and renders inside the <h3>. assignedSlot points from the child to its slot.',
    line: 23,
    shadow: true,
    em: false,
    focus: ['span'],
    done: ['named'],
    arrows: [{ from: 'span', to: 'named', kind: 'assign' }],
    out: upto(2),
  },
  {
    title: 'Assigned, so no fallback',
    caption:
      'named.assignedElements() lists the span. Because something was assigned, the slot’s own content, “anonymous”, is not rendered. With nothing assigned, it would be.',
    line: 24,
    shadow: true,
    em: false,
    focus: ['named'],
    done: ['span'],
    arrows: [{ from: 'span', to: 'named', kind: 'assign' }],
    out: upto(3),
  },
  {
    title: 'Everything else goes to the default slot',
    caption: 'A <slot> without a name takes every child that has no slot attribute. Here that is the <p>.',
    line: 25,
    shadow: true,
    em: false,
    focus: ['rest'],
    done: ['span', 'p'],
    arrows: ASSIGN,
    out: upto(4),
  },
  {
    title: 'Text nodes count too',
    caption:
      'assignedNodes() returns 4, not 1: the whitespace between the tags is three text nodes, and they are slotted too. assignedElements() skips them.',
    line: 26,
    shadow: true,
    em: false,
    focus: ['rest'],
    done: ['span', 'p'],
    labels: { rest: 'slot · 4 nodes' },
    arrows: ASSIGN,
    out: upto(5),
  },
  {
    title: 'The page’s style wins on slotted children',
    caption:
      'The span is styled from both sides: .name { green } from the page and ::slotted(span) { red; 700 } from the shadow. The page wins where both speak, so it is green; 700 comes from ::slotted.',
    line: 28,
    shadow: true,
    em: false,
    focus: ['span'],
    done: ['span', 'p'],
    labels: { span: 'span green 700', rest: 'slot · 4 nodes' },
    arrows: [
      { from: 'pageRule', to: 'span', kind: 'style' },
      { from: 'slotted', to: 'span', kind: 'style' },
    ],
    out: upto(6),
  },
  {
    title: 'Listen for slotchange',
    caption: 'slotchange fires on a slot when the set of nodes assigned to it changes.',
    line: 30,
    shadow: true,
    em: false,
    focus: ['rest'],
    done: ['span', 'p'],
    labels: { span: 'span green 700' },
    arrows: ASSIGN,
    out: upto(6),
  },
  {
    title: 'Append a child to the host',
    caption:
      'A new <em> joins user-card’s light DOM. It has no slot attribute, so it is assigned to the default slot. The script carries on and logs "appended" first.',
    line: 34,
    shadow: true,
    em: true,
    focus: ['em'],
    done: ['span', 'p'],
    labels: { span: 'span green 700' },
    arrows: [...ASSIGN, { from: 'em', to: 'rest', kind: 'assign' }],
    out: upto(7),
  },
  {
    title: 'slotchange arrives later',
    caption:
      'slotchange is not fired inside append. It is queued and fires after the script finishes, once per change, with the default slot now holding p and em.',
    line: 31,
    shadow: true,
    em: true,
    focus: ['rest'],
    done: ['span', 'p', 'em'],
    labels: { span: 'span green 700' },
    arrows: [...ASSIGN, { from: 'em', to: 'rest', kind: 'assign' }],
    out: upto(8),
  },
  {
    title: 'Light DOM lives outside, renders inside',
    caption:
      'Slotted children belong to the page: page queries find them, page styles win on them. The component only decides where they appear, and adds ::slotted defaults.',
    shadow: true,
    em: true,
    focus: [],
    done: ['span', 'p', 'em'],
    labels: { span: 'span green 700' },
    arrows: [...ASSIGN, { from: 'em', to: 'rest', kind: 'assign' }],
    out: upto(8),
  },
]
