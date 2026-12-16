import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/computed-caching`). Output copied
 * verbatim; identical over three runs. The component uses a runtime `template` string (Vue's full build compiles it);
 * `html()` and `tick()` are the checker's helpers: the #app innerHTML and `await nextTick()`.
 */
export const code = `import { ref, computed, createApp } from 'vue'

const price = ref(10)
const qty = ref(2)
let runs = 0
const total = computed(() => {
  runs++
  return price.value * qty.value
})

// Lazy: defining it runs nothing.
console.log('runs after define:', runs)

// The first read runs the getter.
console.log('total', total.value, 'runs:', runs)

// Reading again reuses the cached value.
total.value
total.value
console.log('read 3×, runs:', runs)

// A change only marks it dirty.
qty.value = 3
console.log('after qty = 3, runs:', runs)
console.log('total', total.value, 'runs:', runs)

// In a template: a method vs a computed.
const n = ref(1)
let m = 0
let c = 0
const report = () =>
  console.log(html(), '| method', m, 'computed', c)
createApp({
  setup() {
    const twice = () => (m++, n.value * 2)
    const dbl = computed(() => (c++, n.value * 2))
    return { twice, dbl }
  },
  template: \`{{ twice() }} {{ twice() }}
    {{ dbl }} {{ dbl }}\`,
}).mount('#app')
report()
n.value++
await tick()
report()`

/**
 * A plate in the scene. focus: the statement or getter running now · held: a value or source at rest · ok: served from
 * the cache, recomputed because it should · cost: work done again for nothing, dirty · idle: not run yet.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the statement running now and the sources it changes. */
  code_: Plate[]
  /** The computed refs: their cached value or dirty flag. */
  cache: Plate[]
  /** How many times each getter or method has run. */
  runs: Plate[]
}

const OUT = [
  'runs after define: 0',
  'total 20 runs: 1',
  'read 3×, runs: 1',
  'after qty = 3, runs: 1',
  'total 30 runs: 2',
  '2 2 2 2 | method 2 computed 1',
  '4 4 4 4 | method 4 computed 2',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string) => p('c-stmt', label, 'focus')
const src = (q: number, state: Plate['state'] = 'held') => p('c-src', `price 10, qty ${q}`, state)

export const steps: Step[] = [
  {
    title: 'Defining runs nothing',
    caption:
      'computed() stores the getter and marks it dirty. Nobody has asked for total yet, so the getter hasn’t run: runs is still 0. A computed is lazy.',
    line: 12,
    code_: [stmt('computed(…)'), src(2)],
    cache: [p('k-total', 'total: dirty', 'idle')],
    runs: [p('r-total', 'total ×0', 'idle')],
    out: upTo(1),
  },
  {
    title: 'The first read runs it',
    caption:
      'Reading total.value finds it dirty, so the getter runs once. It reads price and qty, which become its dependencies, and the result 20 is cached.',
    line: 15,
    code_: [stmt('total.value'), src(2)],
    cache: [p('k-total', 'total = 20', 'ok')],
    runs: [p('r-total', 'total ×1', 'focus')],
    out: upTo(2),
  },
  {
    title: 'Later reads hit the cache',
    caption:
      'Two more reads, and runs is still 1. Nothing it depends on changed since the last run, so Vue hands back the cached 20 without calling the getter.',
    line: 20,
    code_: [stmt('total.value ×2'), src(2)],
    cache: [p('k-total', 'total = 20', 'ok')],
    runs: [p('r-total', 'total ×1', 'held')],
    out: upTo(3),
  },
  {
    title: 'A change only marks it dirty',
    caption:
      'qty.value = 3 doesn’t recompute anything. It flags total as dirty and stops there: runs is still 1. If nothing reads total again, the getter never runs.',
    line: 24,
    code_: [stmt('qty.value = 3'), src(3, 'focus')],
    cache: [p('k-total', 'total: dirty', 'cost')],
    runs: [p('r-total', 'total ×1', 'held')],
    out: upTo(4),
  },
  {
    title: 'The next read recomputes',
    caption:
      'Reading total.value now finds it dirty, runs the getter a second time and caches 30. However many changes happened in between, a read pays for one run.',
    line: 25,
    code_: [stmt('total.value'), src(3)],
    cache: [p('k-total', 'total = 30', 'ok')],
    runs: [p('r-total', 'total ×2', 'focus')],
    out: upTo(5),
  },
  {
    title: 'A method has no cache',
    caption:
      'twice is a plain function returned from setup. The template can call it, but every call runs it again: Vue has nowhere to keep its result.',
    line: 35,
    code_: [stmt('twice()'), p('c-n', 'n = ref(1)', 'held')],
    cache: [],
    runs: [p('r-m', 'twice ×0', 'idle')],
    out: upTo(5),
  },
  {
    title: 'A computed in a component',
    caption:
      'dbl is the same work as a computed. It belongs to the component and stops when the component unmounts. Like total, it waits until the render reads it.',
    line: 36,
    code_: [stmt('computed(…)'), p('c-n', 'n = ref(1)', 'held')],
    cache: [p('k-dbl', 'dbl: dirty', 'idle')],
    runs: [p('r-m', 'twice ×0', 'idle'), p('r-c', 'dbl ×0', 'idle')],
    out: upTo(5),
  },
  {
    title: 'One render, two reads each',
    caption:
      'The template uses each one twice. twice() runs twice; dbl runs once and the second read is the cache. With an expensive getter, that’s the difference.',
    line: 42,
    code_: [stmt('mount + render'), p('c-n', 'n = ref(1)', 'held')],
    cache: [p('k-dbl', 'dbl = 2', 'ok')],
    runs: [p('r-m', 'twice ×2', 'cost'), p('r-c', 'dbl ×1', 'ok')],
    out: upTo(6),
  },
  {
    title: 'A change marks dbl dirty',
    caption:
      'n.value++ marks dbl dirty and queues one re-render for later. No getter or method has run yet; the render is what will read them.',
    line: 43,
    code_: [stmt('n.value++'), p('c-n', 'n = ref(2)', 'focus')],
    cache: [p('k-dbl', 'dbl: dirty', 'cost')],
    runs: [p('r-m', 'twice ×2', 'held'), p('r-c', 'dbl ×1', 'held')],
    out: upTo(6),
  },
  {
    title: 'Every render calls the method again',
    caption:
      'The re-render shows 4 four times. twice ran two more times (4 in all), dbl once more (2 in all). Any re-render, for any reason, pays again for every method in the template.',
    line: 45,
    code_: [stmt('re-render'), p('c-n', 'n = ref(2)', 'held')],
    cache: [p('k-dbl', 'dbl = 4', 'ok')],
    runs: [p('r-m', 'twice ×4', 'cost', true), p('r-c', 'dbl ×2', 'ok')],
    out: OUT,
  },
]
