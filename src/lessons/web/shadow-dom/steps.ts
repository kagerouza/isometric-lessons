import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-web.mjs shadow-dom.html` (served over http://localhost, 800 × 600).
 * Output copied verbatim. navy = rgb(0, 0, 128), green = rgb(0, 128, 0).
 */
export const code = `<style>
  p { color: red; font-weight: bold; }
  x-card { color: navy; }
  x-card::part(title) { color: green; }
</style>
<p>page</p>
<x-card></x-card>
<script>
  const host = document.querySelector('x-card')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = \`
    <style>
      :host { display: block; color: teal; }
      p { font-style: italic; }
    </style>
    <p>inside</p>
    <h3 part="title">title</h3>\`

  const look = (el) => {
    const s = getComputedStyle(el)
    return [s.color, s.fontWeight, s.fontStyle]
      .join(' ')
  }
  const outer = document.querySelector('p')
  const inner = root.querySelector('p')
  const title = root.querySelector('h3')
  const all = document.querySelectorAll('p')
  console.log('page p:', look(outer))
  console.log('shadow p:', look(inner))
  console.log('title:', look(title))
  const shown = getComputedStyle(host).display
  console.log('host:', shown)
  console.log('p in document:', all.length)
  console.log('children:', host.children.length)
</script>`

/** Tree nodes: the document side (doc, outerP, host) and the shadow side (root, innerP, title). */
export type NodeId = 'doc' | 'outerP' | 'host' | 'root' | 'innerP' | 'title'
/** Style rules: the page's three (pRule, hostRule, partRule) and the shadow root's two (sHost, sP). */
export type RuleId = 'pRule' | 'hostRule' | 'partRule' | 'sHost' | 'sP'
export type Id = NodeId | RuleId

export interface Link {
  from: Id
  /** 'border' = the arrow is stopped at the shadow boundary. */
  to: Id | 'border'
  /** apply: a rule matches; inherit: a value flows from parent to child. */
  kind: 'apply' | 'inherit'
}

export interface Step extends BaseStep {
  /** 0: no shadow root yet; 1: the root exists but is empty; 2: the shadow tree and its styles are in. */
  shadow: 0 | 1 | 2
  /** In focus this step (amber). */
  focus: Id[]
  /** Reached / resolved (green). */
  done: Id[]
  /** Label overrides, e.g. a node's computed style once it is logged. */
  labels?: Partial<Record<NodeId, string>>
  arrows: Link[]
  /** A page rule bounced off the shadow boundary. */
  blocked?: boolean
  /** querySelectorAll's reach: only the document side is lit. */
  scope?: 'document'
}

const L = [
  'log · page p: rgb(255, 0, 0) 700 normal',
  'log · shadow p: rgb(0, 0, 128) 400 italic',
  'log · title: rgb(0, 128, 0) 700 normal',
  'log · host: block',
  'log · p in document: 1',
  'log · children: 0',
]
const upto = (n: number) => L.slice(0, n)
const OUTER = { outerP: 'p red 700' }
const INNER = { innerP: 'p navy ital' }
const TITLE = { title: 'h3 green' }
const ALL = { ...OUTER, ...INNER, ...TITLE, host: 'x-card block' }

export const steps: Step[] = [
  {
    title: 'The page and its styles',
    caption:
      'The page has three rules and two elements: a <p> and an <x-card>. So far there is one tree, the document, and every rule can reach every element in it.',
    line: 2,
    shadow: 0,
    focus: ['pRule'],
    done: [],
    arrows: [],
    out: [],
  },
  {
    title: 'attachShadow adds a second tree',
    caption:
      'attachShadow gives x-card a shadow root: the start of a separate tree. It hangs off the host, outside the document tree. The dashed line is the only connection.',
    line: 10,
    shadow: 1,
    focus: ['host', 'root'],
    done: [],
    arrows: [],
    out: [],
  },
  {
    title: 'The shadow tree has its own styles',
    caption:
      'innerHTML fills the shadow root: a <style>, a <p> and an <h3>. That <style> applies only inside this tree; the page’s own <p> never sees it.',
    line: 13,
    shadow: 2,
    focus: ['sHost', 'sP', 'innerP', 'title'],
    done: [],
    arrows: [],
    out: [],
  },
  {
    title: 'The page’s <p> is red and bold',
    caption:
      'Nothing new here: the page rule p { color: red; font-weight: bold } matches the page’s <p>. The shadow style’s italic does not leak out, so it stays normal.',
    line: 28,
    shadow: 2,
    focus: ['pRule'],
    done: ['outerP'],
    labels: OUTER,
    arrows: [{ from: 'pRule', to: 'outerP', kind: 'apply' }],
    out: upto(1),
  },
  {
    title: 'The same rule stops at the border',
    caption:
      'The shadow <p> is a <p> too, but page selectors never match inside a shadow tree. The rule stops at the boundary: no red, no bold.',
    line: 29,
    shadow: 2,
    focus: ['innerP'],
    done: ['outerP'],
    labels: OUTER,
    arrows: [{ from: 'pRule', to: 'border', kind: 'apply' }],
    blocked: true,
    out: upto(1),
  },
  {
    title: 'The host is navy, not teal',
    caption:
      'x-card is matched from both sides: x-card { color: navy } outside, :host { color: teal } inside. For the host, the outside rule wins, so the page can always restyle a component.',
    line: 3,
    shadow: 2,
    focus: ['host'],
    done: ['outerP'],
    labels: OUTER,
    arrows: [
      { from: 'hostRule', to: 'host', kind: 'apply' },
      { from: 'sHost', to: 'host', kind: 'apply' },
    ],
    out: upto(1),
  },
  {
    title: 'Inherited values walk in',
    caption:
      'Inheritance follows the tree, and the shadow <p> sits under the host. It inherits navy from x-card and gets italic from the shadow style. Weight stays 400: nothing set it.',
    line: 29,
    shadow: 2,
    focus: ['innerP'],
    done: ['outerP', 'innerP'],
    labels: { ...OUTER, ...INNER },
    arrows: [
      { from: 'host', to: 'innerP', kind: 'inherit' },
      { from: 'sP', to: 'innerP', kind: 'apply' },
    ],
    out: upto(2),
  },
  {
    title: '::part opens one door',
    caption:
      'The <h3> has part="title", so the component exports it. x-card::part(title) is the one page selector that reaches inside, and only to elements marked that way.',
    line: 30,
    shadow: 2,
    focus: ['partRule'],
    done: ['outerP', 'innerP', 'title'],
    labels: { ...OUTER, ...INNER, ...TITLE },
    arrows: [{ from: 'partRule', to: 'title', kind: 'apply' }],
    out: upto(3),
  },
  {
    title: ':host fills in what the page leaves',
    caption:
      'The page never sets display on x-card, so :host { display: block } applies. :host is the component’s default; the page’s own rules win wherever they speak.',
    line: 32,
    shadow: 2,
    focus: ['sHost'],
    done: ['outerP', 'innerP', 'title', 'host'],
    labels: ALL,
    arrows: [{ from: 'sHost', to: 'host', kind: 'apply' }],
    out: upto(4),
  },
  {
    title: 'Queries stop at the border too',
    caption:
      'document.querySelectorAll("p") finds 1, not 2. DOM queries walk the document tree and never step into a shadow root. Reach in on purpose with host.shadowRoot.',
    line: 33,
    shadow: 2,
    focus: ['outerP'],
    done: ['host'],
    labels: ALL,
    arrows: [],
    scope: 'document',
    out: upto(5),
  },
  {
    title: 'The shadow tree is not its children',
    caption:
      'host.children is empty. The shadow tree is attached, not appended: x-card still has no child elements of its own, which is where slots come in.',
    line: 34,
    shadow: 2,
    focus: ['host', 'root'],
    done: [],
    labels: ALL,
    arrows: [],
    out: upto(6),
  },
  {
    title: 'One border, three ways through',
    caption:
      'Selectors and queries stop at a shadow root. Three things cross it: inherited values, ::part for exported elements, and outside rules on the host itself.',
    shadow: 2,
    focus: [],
    done: ['outerP', 'innerP', 'title', 'host'],
    labels: ALL,
    arrows: [
      { from: 'host', to: 'innerP', kind: 'inherit' },
      { from: 'partRule', to: 'title', kind: 'apply' },
      { from: 'hostRule', to: 'host', kind: 'apply' },
    ],
    out: upto(6),
  },
]
