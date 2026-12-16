import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/async-components-and-suspense`). Output
 * copied verbatim; identical over three runs. Vue's one-time notice that Suspense is
 * experimental (console.info) is left out by the checker.
 * wait() is one macrotask, enough for the awaited promises and Vue's batched render to land.
 */
export const code = `import {
  createApp, defineAsyncComponent, h,
} from 'vue'
const wait = () => new Promise((r) => setTimeout(r))

// A loader we resolve by hand.
let finish
const Chart = defineAsyncComponent(() => {
  console.log('loading chart…')
  return new Promise((r) => { finish = r })
})

// An async setup: awaits before it renders.
const Stats = {
  async setup() {
    const n = await Promise.resolve(42)
    console.log('stats ready')
    return () => h('b', 'stats ' + n)
  },
}

createApp({
  components: { Chart, Stats },
  template: \`<Suspense @resolve="done">
    <p><Stats/> <Chart/></p>
    <template #fallback>spinner</template>
  </Suspense>\`,
  methods: { done: () => console.log('resolved') },
}).mount('#app')

console.log(html())
await wait()
console.log(html())
finish({ render: () => h('i', 'chart') })
await wait()
console.log(html())`

/**
 * A plate in the scene. focus: the call running now · held: waiting, pending · ok: resolved, shown as it should ·
 * cost: a placeholder standing in · idle: not loaded yet.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the call running now. */
  left: Plate[]
  /** Suspense: each async piece it waits for, and how many are pending. */
  mid: Plate[]
  /** The DOM: what the page shows. */
  right: Plate[]
}

const OUT = [
  'loading chart…',
  'spinner',
  'stats ready',
  'spinner',
  'resolved',
  '<p><b>stats 42</b> <i>chart</i></p>',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string) => p('l-stmt', label, 'focus')
const stats = (label: string, state: Plate['state']) => p('m-stats', label, state)
const chart = (label: string, state: Plate['state']) => p('m-chart', label, state)
const pending = (n: number, state: Plate['state'] = 'held') => p('m-pending', `pending: ${n}`, state)
const spinner = (state: Plate['state'] = 'cost') => p('r-spin', 'spinner', state)

export const steps: Step[] = [
  {
    title: 'A wrapper, not the component',
    caption:
      'defineAsyncComponent returns a small component that will call the loader the first time it renders. Nothing loads yet. In a real app the loader is () => import(\'./Chart.vue\'), its own chunk.',
    line: 8,
    left: [stmt('defineAsync(…)')],
    mid: [chart('Chart: wrapper', 'idle')],
    right: [],
    out: [],
  },
  {
    title: 'An async setup',
    caption:
      'Stats has async setup(): it returns a promise, so Vue can’t render it until the promise resolves. Only a Suspense above it knows how to wait for that.',
    line: 15,
    left: [stmt('async setup()')],
    mid: [stats('Stats: async', 'idle'), chart('Chart: wrapper', 'idle')],
    right: [],
    out: [],
  },
  {
    title: 'Suspense renders off screen',
    caption:
      'On mount, Suspense renders its default slot in memory. Stats starts its setup and Chart calls its loader. Each unresolved piece is counted as pending; the page gets the #fallback slot meanwhile.',
    line: 29,
    left: [stmt('mount()')],
    mid: [stats('Stats: awaiting', 'focus'), chart('Chart: loading', 'focus'), pending(2)],
    right: [spinner()],
    out: upTo(1),
  },
  {
    title: 'The page shows the fallback',
    caption: 'html() reads the real DOM: only spinner. The default slot exists, but nothing from it has been inserted.',
    line: 31,
    left: [stmt('html()')],
    mid: [stats('Stats: awaiting', 'held'), chart('Chart: loading', 'held'), pending(2)],
    right: [spinner()],
    out: upTo(2),
  },
  {
    title: 'One piece ready, still waiting',
    caption:
      'Stats’ await finishes and its setup returns a render function. Chart is still loading, so Suspense keeps the spinner. It waits for every async piece inside it, not the first.',
    line: 32,
    left: [stmt('await wait()')],
    mid: [stats('Stats: ready', 'ok'), chart('Chart: loading', 'held'), pending(1)],
    right: [spinner()],
    out: upTo(4),
  },
  {
    title: 'The loader resolves',
    caption:
      'finish() resolves the loader’s promise with a component. That is what import() does when the chunk arrives. The wrapper caches it: later Charts never call the loader again.',
    line: 34,
    left: [stmt('finish({…})')],
    mid: [stats('Stats: ready', 'held'), chart('Chart: loaded', 'ok'), pending(0, 'ok')],
    right: [spinner()],
    out: upTo(4),
  },
  {
    title: 'Everything swaps in at once',
    caption:
      'With nothing pending, Suspense moves the finished tree into the page in one go, removes the fallback and emits resolve. The user never sees half a page.',
    line: 35,
    left: [stmt('await wait()')],
    mid: [stats('Stats: ready', 'held'), chart('Chart: loaded', 'held'), pending(0)],
    right: [p('r-b', 'b: stats 42', 'ok'), p('r-i', 'i: chart', 'ok')],
    out: upTo(5),
  },
  {
    title: 'The finished page',
    caption: 'Both pieces are in the DOM. Suspense would show the fallback again only if its root content were replaced by something new that suspends.',
    line: 36,
    left: [stmt('html()')],
    mid: [stats('Stats: ready', 'held'), chart('Chart: loaded', 'held'), pending(0)],
    right: [p('r-b', 'b: stats 42', 'held'), p('r-i', 'i: chart', 'held')],
    out: OUT,
  },
]
