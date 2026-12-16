import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/reactive-proxies`). Output copied
 * verbatim; identical over three runs. `flush: 'sync'` makes each effect rerun the moment its data changes, so every
 * trigger shows up in order; components batch instead (see the scheduler lesson).
 */
export const code = `import {
  reactive, watchEffect, isReactive,
} from 'vue'
const sync = { flush: 'sync' }

const raw = { name: 'Ana', city: 'Baku' }
const user = reactive(raw)
console.log(user === raw, isReactive(user))

// The effect runs once and records what it read.
watchEffect(() => {
  console.log('render:', user.name)
}, sync)

user.name = 'Ben'   // was read: reruns
user.city = 'Ganja' // never read: nothing
user.name = 'Ben'   // same value: nothing

// Writing the raw object skips the proxy.
raw.name = 'Cem'
console.log('raw write, user.name =', user.name)

// Destructuring copies the value out.
let { name } = user
watchEffect(() => {
  console.log('copy:', name)
}, sync)
user.name = 'Dan'
console.log('name is still', name)

// Nested objects become proxies when read.
const s = reactive({ cart: { items: [] } })
watchEffect(() => {
  console.log('items:', s.cart.items.length)
}, sync)
s.cart.items.push('tea')
console.log(isReactive(s.cart), s.cart === s.cart)`

/**
 * A plate in the scene. focus: the statement or effect running now · held: data or a dependency at rest · ok: an
 * effect that reran because it should · cost: a change nobody saw, a stale copy · idle: not tracked, nothing to do.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the statement running now and the objects it touches. */
  code_: Plate[]
  /** The proxy's dependency map: each key and the effects that read it. */
  deps: Plate[]
  /** Effects and how many times each has run. */
  effects: Plate[]
}

const OUT = [
  'false true',
  'render: Ana',
  'render: Ben',
  'raw write, user.name = Cem',
  'copy: Cem',
  'render: Dan',
  'name is still Cem',
  'items: 0',
  'items: 1',
  'true true',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string, alert = false) => p('c-stmt', label, 'focus', alert)
const userP = p('c-user', 'user = Proxy', 'held')
const rawP = (state: Plate['state'] = 'held', alert = false) => p('c-raw', 'raw object', state, alert)
const nameDep = (state: Plate['state'] = 'held', label = 'name → render') => p('d-name', label, state)
const cityDep = (state: Plate['state'] = 'idle') => p('d-city', 'city → nobody', state)
const render = (n: number, state: Plate['state'] = 'held') => p('e-render', `render ×${n}`, state)
const copy = (state: Plate['state'] = 'held', alert = false) => p('e-copy', 'copy ×1', state, alert)

export const steps: Step[] = [
  {
    title: 'A proxy in front of the object',
    caption:
      'reactive(raw) doesn’t change raw. It returns a Proxy, a new object that forwards every read and write to raw and lets Vue watch them. So user === raw is false.',
    line: 7,
    code_: [stmt('reactive(raw)'), userP, rawP()],
    deps: [],
    effects: [],
    out: upTo(1),
  },
  {
    title: 'An effect records its reads',
    caption:
      'watchEffect runs its function once, right away. While it runs, every read through the proxy is noted: it read user.name, so name now lists this effect.',
    line: 12,
    code_: [stmt('watchEffect(…)'), userP],
    deps: [nameDep('focus')],
    effects: [render(1, 'focus')],
    out: upTo(2),
  },
  {
    title: 'A write triggers its readers',
    caption:
      'Setting user.name goes through the proxy too. Vue looks up who read name, finds the effect, and runs it again. A component’s render function is exactly such an effect.',
    line: 15,
    code_: [stmt("name = 'Ben'"), userP],
    deps: [nameDep('ok')],
    effects: [render(2, 'ok')],
    out: upTo(3),
  },
  {
    title: 'Unread keys trigger nothing',
    caption:
      'Nobody read city, so changing it reruns nothing. Vue tracks per key, not per object: an effect only reruns for the exact keys it used last time.',
    line: 16,
    code_: [stmt("city = 'Ganja'"), userP],
    deps: [nameDep(), cityDep('focus')],
    effects: [render(2)],
    out: upTo(3),
  },
  {
    title: 'The same value is not a change',
    caption: 'Writing Ben again changes nothing, so nothing reruns. Vue compares the old and new value before it triggers.',
    line: 17,
    code_: [stmt("name = 'Ben'"), userP],
    deps: [nameDep(), cityDep()],
    effects: [render(2)],
    out: upTo(3),
  },
  {
    title: 'The raw object is not watched',
    caption:
      'raw.name = Cem changes the data, and user.name reads Cem, but the effect never heard about it. Only writes through the proxy trigger. Keep using the proxy, never the original.',
    line: 20,
    code_: [stmt("raw.name='Cem'", true), rawP('cost')],
    deps: [nameDep(), cityDep()],
    effects: [render(2, 'cost')],
    out: upTo(4),
  },
  {
    title: 'Destructuring copies the value',
    caption:
      '{ name } = user reads user.name once and copies the string into a plain variable. The new effect reads that variable, not the proxy, so it depends on nothing.',
    line: 24,
    code_: [stmt('{ name } = user'), p('c-name', "name = 'Cem'", 'held')],
    deps: [nameDep(), cityDep()],
    effects: [render(2), copy('focus')],
    out: upTo(5),
  },
  {
    title: 'Only the proxy reader reruns',
    caption:
      'user.name = Dan reruns render, which reads through the proxy. The copy effect stays silent and name is still Cem: it lost its link the moment it was copied out.',
    line: 28,
    code_: [stmt("name = 'Dan'"), p('c-name', "name = 'Cem'", 'cost')],
    deps: [nameDep('ok'), cityDep()],
    effects: [render(3, 'ok'), copy('cost', true)],
    out: upTo(7),
  },
  {
    title: 'Nested objects, tracked as read',
    caption:
      'Reading s.cart returns a proxy for the inner object too, made on first access. The effect tracked cart, items and length, so push reruns it.',
    line: 36,
    code_: [stmt("push('tea')"), p('c-s', 's = Proxy', 'held')],
    deps: [p('d-cart', 'cart → items', 'held'), p('d-items', 'items → items', 'held'), p('d-len', 'length → items', 'ok')],
    effects: [p('e-items', 'items ×2', 'ok')],
    out: upTo(9),
  },
  {
    title: 'One proxy per object',
    caption:
      'isReactive(s.cart) is true, and reading s.cart twice gives the same proxy: Vue caches one proxy per raw object. That’s why identity checks on reactive data still work.',
    line: 37,
    code_: [stmt('cart === cart'), p('c-s', 's = Proxy', 'held')],
    deps: [p('d-cart', 'cart → items', 'held'), p('d-items', 'items → items', 'held'), p('d-len', 'length → items', 'held')],
    effects: [p('e-items', 'items ×2', 'held')],
    out: OUT,
  },
]
