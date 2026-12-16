import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/scheduler-and-nexttick`). Output copied
 * verbatim; identical over three runs. The components use render functions (`h`) so each render prints one line;
 * `html()` is the checker's helper that returns #app's innerHTML.
 */
export const code = `import { ref, h, createApp, nextTick } from 'vue'

const a = ref(0)
const b = ref(0)
const Child = {
  render() {
    console.log('child renders, a =', a.value)
    return h('i', a.value)
  },
}
const App = {
  render() {
    console.log('app renders, b =', b.value)
    return h('p', [b.value, ' ', h(Child)])
  },
}
createApp(App).mount('#app')
console.log(html())

// Ten writes in a row.
for (let i = 0; i < 10; i++) b.value++
console.log('after the loop:', html())
await nextTick()
console.log('after nextTick:', html())

// The child's data first, then the parent's.
a.value = 1
b.value = 11
console.log('both queued')
await nextTick()
console.log(html())

// Awaiting between writes: a render each time.
for (let i = 0; i < 3; i++) {
  b.value++
  await nextTick()
}`

/**
 * A plate in the scene. focus: the statement or render running now · held: a ref or a queued job at rest · ok: rendered,
 * the DOM up to date · cost: the DOM behind the data, a render paid for again · idle: skipped, not queued.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the statement running now and the refs it writes. */
  code_: Plate[]
  /** The scheduler's queue of component update jobs. */
  queue: Plate[]
  /** Render counts and what the DOM shows. */
  dom: Plate[]
}

const OUT = [
  'app renders, b = 0',
  'child renders, a = 0',
  '<p>0 <i>0</i></p>',
  'after the loop: <p>0 <i>0</i></p>',
  'app renders, b = 10',
  'after nextTick: <p>10 <i>0</i></p>',
  'both queued',
  'app renders, b = 11',
  'child renders, a = 1',
  '<p>11 <i>1</i></p>',
  'app renders, b = 12',
  'app renders, b = 13',
  'app renders, b = 14',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string) => p('c-stmt', label, 'focus')
const refs = (a: number, b: number, state: Plate['state'] = 'held') => p('c-refs', `a = ${a}, b = ${b}`, state)
const app = (n: number, state: Plate['state'] = 'held', alert = false) => p('d-app', `App ×${n}`, state, alert)
const child = (n: number, state: Plate['state'] = 'held') => p('d-child', `Child ×${n}`, state)
const dom = (label: string, state: Plate['state'] = 'ok', alert = false) => p('d-dom', label, state, alert)

export const steps: Step[] = [
  {
    title: 'Mounting renders right away',
    caption:
      'mount() renders App, and App’s render creates Child, which renders too. This first render is synchronous: both lines print before mount returns.',
    line: 17,
    code_: [stmt('mount(App)'), refs(0, 0)],
    queue: [],
    dom: [app(1, 'focus'), child(1, 'focus'), dom('<p>0 <i>0</i>')],
    out: upTo(2),
  },
  {
    title: 'The DOM matches the data',
    caption: 'html() reads the page: 0 and 0. Each component’s render is an effect, tracking what it read: App read b, Child read a.',
    line: 18,
    code_: [stmt('html()'), refs(0, 0)],
    queue: [],
    dom: [app(1), child(1), dom('<p>0 <i>0</i>')],
    out: upTo(3),
  },
  {
    title: 'Ten writes, one job',
    caption:
      'Every b.value++ triggers App’s render effect, but a component’s effect doesn’t run on the spot: it puts an update job in the queue. The job is already there nine of those times.',
    line: 21,
    code_: [stmt('b.value++ ×10'), refs(0, 10, 'focus')],
    queue: [p('q-app', 'job: App', 'held')],
    dom: [app(1), child(1), dom('<p>0 <i>0</i>')],
    out: upTo(3),
  },
  {
    title: 'The DOM is still old',
    caption:
      'b is 10, but the page still says 0: nothing has rendered. Reading the DOM right after a change gives you the state before it.',
    line: 22,
    code_: [stmt('html()'), refs(0, 10)],
    queue: [p('q-app', 'job: App', 'held')],
    dom: [app(1), child(1), dom('<p>0 <i>0</i>', 'cost', true)],
    out: upTo(4),
  },
  {
    title: 'One render with the final value',
    caption:
      'The queue flushes in a microtask. App renders once, with b = 10. Child isn’t rendered: its props didn’t change and a didn’t either.',
    line: 23,
    code_: [stmt('await nextTick()'), refs(0, 10)],
    queue: [],
    dom: [app(2, 'focus'), child(1, 'idle'), dom('<p>10 <i>0</i>')],
    out: upTo(5),
  },
  {
    title: 'After nextTick, the DOM is new',
    caption:
      'nextTick() returns a promise for the end of that flush. Once it resolves, the page shows 10. Await it whenever code must read the updated DOM.',
    line: 24,
    code_: [stmt('html()'), refs(0, 10)],
    queue: [],
    dom: [app(2), child(1), dom('<p>10 <i>0</i>')],
    out: upTo(6),
  },
  {
    title: 'The child’s job first',
    caption: 'a.value = 1 triggers Child’s render effect only, so Child’s job goes into the queue first.',
    line: 27,
    code_: [stmt('a.value = 1'), refs(1, 10, 'focus')],
    queue: [p('q-child', 'job: Child', 'held')],
    dom: [app(2), child(1), dom('<p>10 <i>0</i>')],
    out: upTo(6),
  },
  {
    title: 'The queue is sorted',
    caption:
      'b.value = 11 queues App’s job. Vue inserts each job by component id, and a parent is created before its children, so App now sits in front of Child.',
    line: 28,
    code_: [stmt('b.value = 11'), refs(1, 11, 'focus')],
    queue: [p('q-app', 'job: App', 'held'), p('q-child', 'job: Child', 'held')],
    dom: [app(2), child(1), dom('<p>10 <i>0</i>', 'cost')],
    out: upTo(6),
  },
  {
    title: 'Parents update before children',
    caption:
      'The flush runs App, then Child. If a parent’s render changed the child’s props, the child updates within it and its own job is dropped, so no component renders twice in one flush.',
    line: 30,
    code_: [stmt('await nextTick()'), refs(1, 11)],
    queue: [],
    dom: [app(3, 'focus'), child(2, 'focus'), dom('<p>11 <i>1</i>')],
    out: upTo(9),
  },
  {
    title: 'One flush, both up to date',
    caption: 'The page shows 11 and 1 together. Within one flush, the DOM never shows a parent’s new state with a child’s old one.',
    line: 31,
    code_: [stmt('html()'), refs(1, 11)],
    queue: [],
    dom: [app(3), child(2), dom('<p>11 <i>1</i>')],
    out: upTo(10),
  },
  {
    title: 'Awaiting in a loop renders each time',
    caption:
      'An await nextTick() after every write gives the queue a chance to flush each time: three writes, three renders. Batching only helps writes made in the same tick.',
    line: 36,
    code_: [stmt('await ×3'), refs(1, 14)],
    queue: [],
    dom: [app(6, 'cost', true), child(2), dom('<p>14 <i>1</i>')],
    out: OUT,
  },
]
