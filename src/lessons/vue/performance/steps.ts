import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/performance`). Output copied verbatim;
 * identical over three runs. No timings: the lesson counts proxies, effect runs and row renders instead, which is what
 * the time is spent on. `flush: 'sync'` makes the effect rerun the moment list changes; components batch.
 */
export const code = `import {
  createApp, reactive, shallowRef, triggerRef,
  markRaw, isReactive, watchEffect, ref,
} from 'vue'
const sync = { flush: 'sync' }
const make = () => [{ id: 1, tags: ['a'] }]

// Deep: every nested object becomes a proxy.
const deep = reactive({ rows: make() })
console.log(isReactive(deep.rows[0].tags))

// Shallow: only .value is tracked.
const list = shallowRef(make())
watchEffect(() => {
  console.log('rows:', list.value[0].id)
}, sync)
list.value[0].id = 2   // not seen
triggerRef(list)       // "I changed it"
list.value = make()    // a new array is seen

// markRaw: never wrapped, even inside reactive.
const map = markRaw({ zoom: 3 })
const s = reactive({ map })
console.log(isReactive(s.map), s.map === map)

// v-memo: rerender a row only if its deps change.
const sel = ref(1)
let renders = 0
createApp({
  setup: () => ({ sel, rows: [1, 2, 3, 4],
    show: (id) => (renders++, id) }),
  template: \`<p v-for="id in rows" :key="id"
    v-memo="[id === sel]">{{ show(id) }}</p>\`,
}).mount('#app')
console.log('renders:', renders)
sel.value = 3
await tick()
console.log('renders:', renders)`

/**
 * A plate in the scene. focus: the statement running now · held: tracked data at rest · ok: reran or rendered because
 * it should · cost: a change nobody saw, work it didn't need · idle: not wrapped, not tracked, skipped.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the statement running now. */
  left: Plate[]
  /** What Vue wraps and tracks for the data in play. */
  mid: Plate[]
  /** Effects and renders, with counts. */
  right: Plate[]
}

const OUT = ['true', 'rows: 1', 'rows: 2', 'rows: 1', 'false true', 'renders: 4', 'renders: 6']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string, alert = false) => p('l-stmt', label, 'focus', alert)
const runs = (n: number, state: Plate['state'] = 'held', alert = false) => p('r-runs', `effect ×${n}`, state, alert)
const valueP = (state: Plate['state'] = 'held') => p('m-value', 'list.value', state)
const inner = (state: Plate['state'] = 'idle') => p('m-inner', 'row: plain obj', state)
const row = (id: number, state: Plate['state']) => p(`r-row${id}`, `row ${id}`, state)

export const steps: Step[] = [
  {
    title: 'reactive goes all the way down',
    caption:
      'Reading deep.rows[0].tags hands back a proxy at every level: the array, the row, its tags. Each is made on first read and every read through it is tracked. Across 10,000 rows, that is the cost.',
    line: 10,
    left: [stmt('read tags')],
    mid: [p('m-rows', 'rows: Proxy', 'held'), p('m-row', 'row 0: Proxy', 'held'), p('m-tags', 'tags: Proxy', 'focus')],
    right: [],
    out: upTo(1),
  },
  {
    title: 'shallowRef tracks one thing',
    caption:
      'shallowRef(make()) tracks only .value. The array and its rows stay plain objects: no proxies, no tracking when you read them. The effect depends on list.value alone.',
    line: 15,
    left: [stmt('watchEffect(…)')],
    mid: [valueP('focus'), inner()],
    right: [runs(1, 'focus')],
    out: upTo(2),
  },
  {
    title: 'Changes inside go unseen',
    caption:
      'id = 2 writes to a plain object. Vue never hears about it, so the effect doesn’t rerun and anything on screen still shows 1. With shallowRef, that is your job now.',
    line: 17,
    left: [stmt('row.id = 2', true)],
    mid: [valueP(), inner('cost')],
    right: [runs(1, 'cost', true)],
    out: upTo(2),
  },
  {
    title: 'triggerRef says “I changed it”',
    caption:
      'triggerRef(list) runs everything that depends on list.value, as if it were set. The effect reruns and reads id 2. One trigger after many inner changes is the point of shallowRef.',
    line: 18,
    left: [stmt('triggerRef()')],
    mid: [valueP('ok'), inner()],
    right: [runs(2, 'ok')],
    out: upTo(3),
  },
  {
    title: 'Replacing .value is seen',
    caption:
      'Assigning a new array to list.value is a normal tracked write, so the effect reruns with the fresh row, id 1. Immutable updates work with shallowRef without any help.',
    line: 19,
    left: [stmt('.value = […]')],
    mid: [valueP('ok'), inner()],
    right: [runs(3, 'ok')],
    out: upTo(4),
  },
  {
    title: 'markRaw opts an object out',
    caption:
      'markRaw flags the object so reactive() never wraps it. Inside s it stays the same plain object: not reactive, identity kept. Use it for class instances, maps and library objects.',
    line: 24,
    left: [stmt('reactive({map})')],
    mid: [p('m-map', 'map: raw', 'idle')],
    right: [runs(3)],
    out: upTo(5),
  },
  {
    title: 'Four rows, four renders',
    caption: 'On mount each row renders once; show() counts them. v-memo stores each row’s deps, here only whether it is the selected one.',
    line: 35,
    left: [stmt('mount')],
    mid: [p('m-sel', 'sel = 1', 'held'), p('m-memo', 'memo: id===sel', 'held')],
    right: [row(1, 'ok'), row(2, 'ok'), row(3, 'ok'), row(4, 'ok')],
    out: upTo(6),
  },
  {
    title: 'The selection moves',
    caption:
      'sel = 3 triggers the list’s render. For every row, Vue first compares the memo: row 1’s went from true to false, row 3’s from false to true, rows 2 and 4 are still false.',
    line: 36,
    left: [stmt('sel.value = 3')],
    mid: [p('m-sel', 'sel = 3', 'focus'), p('m-memo', 'memo: id===sel', 'held')],
    right: [row(1, 'held'), row(2, 'held'), row(3, 'held'), row(4, 'held')],
    out: upTo(6),
  },
  {
    title: 'Only two rows rendered',
    caption:
      'Rows 2 and 4 reuse their old output; only 1 and 3 render again: 6, not 8. In a list of thousands with one selected row, v-memo turns every click from n renders into 2.',
    line: 38,
    left: [stmt('renders')],
    mid: [p('m-sel', 'sel = 3', 'held'), p('m-memo', 'memo: id===sel', 'held')],
    right: [row(1, 'ok'), row(2, 'idle'), row(3, 'ok'), row(4, 'idle')],
    out: OUT,
  },
]
