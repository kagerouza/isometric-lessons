import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-web.mjs detached-dom.html` (or
 * `node scripts/check-web-lesson.mjs src/lessons/debug/detached-dom`). Output copied verbatim; identical over three
 * runs. A page cannot call gc(), so untilGC() allocates until a probe element nobody references is collected: then
 * a full GC has run. The number of rounds that takes varies, so the sample never prints it. done() is the checker's
 * signal that the page has finished.
 */
export const code = `<script type="module">
  const el = (tag) => document.createElement(tag)
  let junk // allocate until a probe is collected
  async function untilGC() {
    const probe = new WeakRef(el('p'))
    while (probe.deref()) {
      junk = Array.from({ length: 1e5 }, () => ({}))
      await new Promise((r) => setTimeout(r))
    }
  }
  const show = (n, ref) =>
    console.log(n, ref.deref() ? 'kept' : 'freed')
  const rows = (li) => li.parentNode.children.length

  function render(n) {
    const ul = el('ul')
    for (let i = 0; i < n; i++) ul.append(el('li'))
    document.body.append(ul)
    return ul
  }

  const state = { selected: null }
  let a = render(1000), b = render(1000)
  state.selected = a.children[500]
  const refA = new WeakRef(a), refB = new WeakRef(b)
  a.remove(); b.remove()
  a = b = null
  const lis = document.querySelectorAll('li')
  console.log('li in page:', lis.length)
  await untilGC()
  show('list a:', refA)
  show('list b:', refB)
  console.log('rows held:', rows(state.selected))

  state.selected = null // the fix
  await untilGC()
  show('list a:', refA)
  done()
</script>`

/** page: in the document · detached: removed, not collected yet · kept: survived a GC · focus: this step. */
export type ListTone = 'page' | 'detached' | 'kept' | 'focus'

export interface List {
  where: 'page' | 'detached'
  tone: ListTone
}

export interface Step extends BaseStep {
  /** A missing list has been collected. */
  lists: { a?: List; b?: List }
  /** The <li> state.selected points at (row 500 of list a). */
  li?: 'rest' | 'focus' | 'held'
  /** state.selected → li is drawn. */
  selected?: boolean
  /** The GC plate on the front row. */
  gc?: 'probe' | 'ran'
}

const inPage: List = { where: 'page', tone: 'page' }
const gone: List = { where: 'detached', tone: 'detached' }
const kept: List = { where: 'detached', tone: 'kept' }
const O1 = 'log · li in page: 0'
const O2 = ['log · list a: kept', 'log · list b: freed']
const O3 = 'log · rows held: 1000'
const O4 = 'log · list a: freed'

export const steps: Step[] = [
  {
    title: 'Two lists in the page',
    caption:
      'render() builds a <ul> with 1,000 <li> rows and appends it to the body. It runs twice: list a and list b, both part of the document.',
    line: 23,
    lists: { a: inPage, b: inPage },
    li: 'rest',
    out: [],
  },
  {
    title: 'The app remembers one row',
    caption:
      'state.selected points at row 500 of list a, the way a component stores the selected item or a focused element. One small reference into a big tree.',
    line: 24,
    lists: { a: inPage, b: inPage },
    li: 'focus',
    selected: true,
    out: [],
  },
  {
    title: 'Both lists leave the page',
    caption:
      'remove() takes each <ul> out of the document, and a = b = null drops the variables. The lists are now detached: not in the page, not yet freed.',
    line: 26,
    lists: { a: gone, b: gone },
    li: 'rest',
    selected: true,
    out: [],
  },
  {
    title: 'The page has no rows',
    caption:
      'querySelectorAll finds 0 <li>. The DOM tree is empty. Whether the rows are still in memory is a different question, and the DOM cannot answer it.',
    line: 29,
    lists: { a: gone, b: gone },
    li: 'rest',
    selected: true,
    out: [O1],
  },
  {
    title: 'Wait for a real GC',
    caption:
      'A page cannot call gc(). untilGC() makes a probe element that nothing references and allocates until the probe is gone. Once it is, a full GC has run.',
    line: 7,
    lists: { a: gone, b: gone },
    li: 'rest',
    selected: true,
    gc: 'probe',
    out: [O1],
  },
  {
    title: 'List b is freed, list a is not',
    caption:
      'Nothing pointed into list b, so the GC took all 1,001 nodes. List a survived: state.selected still reaches row 500, and row 500 reaches its <ul>.',
    line: 32,
    lists: { a: kept },
    li: 'held',
    selected: true,
    gc: 'ran',
    out: [O1, ...O2],
  },
  {
    title: 'One <li> holds 1,000 rows',
    caption:
      'Every node points to its parent and its children. From row 500, parentNode reaches the <ul>, and children reaches every row. Hold any node and you hold its whole tree.',
    line: 33,
    lists: { a: { where: 'detached', tone: 'focus' } },
    li: 'held',
    selected: true,
    gc: 'ran',
    out: [O1, ...O2, O3],
  },
  {
    title: 'The fix: let go of the row',
    caption:
      'state.selected = null removes the last path from the app to list a. The fix is in app state, not in the DOM: remove() already did its part.',
    line: 35,
    lists: { a: gone },
    li: 'rest',
    gc: 'ran',
    out: [O1, ...O2, O3],
  },
  {
    title: 'Now list a goes too',
    caption:
      'After the next GC the WeakRef to list a is empty. Prove a detached-DOM fix the same way you found it: the same steps, then check again.',
    line: 37,
    lists: {},
    gc: 'ran',
    out: [O1, ...O2, O3, O4],
  },
  {
    title: 'Finding them in DevTools',
    caption:
      'In Chrome or Edge, the Memory panel lists detached elements and their retainers. In a heap snapshot, type Detached in the filter. The path ends at the variable to clear.',
    lists: {},
    gc: 'ran',
    out: [O1, ...O2, O3, O4],
  },
]
