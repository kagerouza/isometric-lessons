import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 and Pinia (`node scripts/check-vue-lesson.mjs src/lessons/vue/pinia-stores`). Output copied
 * verbatim; identical over three runs. `flush: 'sync'` makes the badge effect rerun the moment count changes;
 * components batch instead.
 */
export const code = `import { createApp, watchEffect } from 'vue'
import {
  createPinia, defineStore, storeToRefs,
} from 'pinia'
const sync = { flush: 'sync' }

const useCart = defineStore('cart', {
  state: () => ({ items: [], coupon: '' }),
  getters: { count: (s) => s.items.length },
  actions: {
    add(name) { this.items.push(name) },
  },
})

const pinia = createPinia()
createApp({ template: '<p/>' }).use(pinia)
  .mount('#app')

const cart = useCart()
console.log(cart === useCart())

// Destructuring copies the values out.
const { count } = cart
// storeToRefs keeps them linked.
const { count: live } = storeToRefs(cart)
watchEffect(() => {
  console.log('badge:', live.value)
}, sync)

cart.add('tea')
console.log('copy', count, 'live', live.value)

// $patch: several changes, one notice.
cart.$subscribe((m) => console.log('sub:', m.type))
cart.$patch((s) => {
  s.items.push('jam')
  s.coupon = 'HALF'
})
cart.$reset()
console.log(cart.count, JSON.stringify(cart.coupon))`

/**
 * A plate in the scene. focus: the call running now · held: state at rest · ok: updated as it should, reset ·
 * cost: a stale copy · idle: not created yet.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the call running now and values it copied out. */
  left: Plate[]
  /** The store: whether Pinia is active, its state and its getter. */
  mid: Plate[]
  /** Readers: the badge effect and the $subscribe callback, with run counts. */
  right: Plate[]
}

const OUT = [
  'true',
  'badge: 0',
  'badge: 1',
  'copy 0 live 1',
  'badge: 2',
  'sub: patch function',
  'badge: 0',
  'sub: patch function',
  '0 ""',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string, alert = false) => p('l-stmt', label, 'focus', alert)
const copy = (state: Plate['state'] = 'held', alert = false) => p('l-copy', 'count 0 (copy)', state, alert)
const pinia = (state: Plate['state'] = 'held') => p('m-pinia', 'pinia: active', state)
const items = (n: number, state: Plate['state'] = 'held') => p('m-items', `items: ${n}`, state)
const count = (n: number, state: Plate['state'] = 'held') => p('m-count', `count: ${n}`, state)
const coupon = (v: string, state: Plate['state'] = 'held') => p('m-coupon', `coupon: '${v}'`, state)
const badge = (n: number, state: Plate['state'] = 'held') => p('r-badge', `badge ×${n}`, state)
const sub = (n: number, state: Plate['state'] = 'held') => p('r-sub', `$subscribe ×${n}`, state)

export const steps: Step[] = [
  {
    title: 'defineStore only describes it',
    caption:
      'defineStore returns a function, useCart. Nothing is created yet: no state, no proxy. The id cart is the key Pinia will keep the store under.',
    line: 7,
    left: [stmt('defineStore(…)')],
    mid: [p('m-pinia', 'no store yet', 'idle')],
    right: [],
    out: [],
  },
  {
    title: 'app.use(pinia) makes it active',
    caption:
      'createPinia() makes the container that will hold every store of this app. app.use(pinia) installs it and marks it active, so useCart() knows where to look.',
    line: 16,
    left: [stmt('app.use(pinia)')],
    mid: [pinia('focus')],
    right: [],
    out: [],
  },
  {
    title: 'One store per pinia',
    caption:
      'The first useCart() runs state() and wraps the result in reactive(). Every later call returns the same store, so cart === useCart() is true. Each app (or each server request) has its own pinia, so its own cart.',
    line: 20,
    left: [stmt('useCart()')],
    mid: [pinia(), items(0, 'focus'), count(0, 'focus'), coupon('', 'focus')],
    right: [],
    out: upTo(1),
  },
  {
    title: 'Destructuring copies the value',
    caption: 'The store is a reactive object. { count } = cart reads the getter once and keeps the number 0, the same trap as any reactive object.',
    line: 23,
    left: [stmt('{count} = cart'), copy()],
    mid: [pinia(), items(0), count(0), coupon('')],
    right: [],
    out: upTo(1),
  },
  {
    title: 'storeToRefs keeps the link',
    caption:
      'storeToRefs(cart) returns a ref for each state key and getter, skipping actions. live.value reads through the store, so the badge effect tracks count.',
    line: 26,
    left: [stmt('storeToRefs(…)'), copy()],
    mid: [pinia(), items(0), count(0), coupon('')],
    right: [badge(1, 'focus')],
    out: upTo(2),
  },
  {
    title: 'An action changes the state',
    caption:
      'add is an action: a method whose this is the store. It pushes to items, the count getter recomputes, and the badge reruns with 1.',
    line: 30,
    left: [stmt("add('tea')"), copy()],
    mid: [pinia(), items(1, 'ok'), count(1, 'ok'), coupon('')],
    right: [badge(2, 'ok')],
    out: upTo(3),
  },
  {
    title: 'The copy never moved',
    caption: 'count is still 0, live is 1. A template that used the destructured count would show 0 forever. Destructure through storeToRefs, or read cart.count.',
    line: 31,
    left: [stmt('console.log'), copy('cost', true)],
    mid: [pinia(), items(1), count(1), coupon('')],
    right: [badge(2)],
    out: upTo(4),
  },
  {
    title: '$patch groups the changes',
    caption:
      '$patch with a function makes several changes as one: $subscribe hears one patch function, not two writes. The badge reran once, for the push; nothing it reads touched coupon.',
    line: 35,
    left: [stmt('$patch(fn)'), copy()],
    mid: [pinia(), items(2, 'ok'), count(2, 'ok'), coupon('HALF', 'ok')],
    right: [badge(3, 'ok'), sub(1, 'ok')],
    out: upTo(6),
  },
  {
    title: '$reset runs state() again',
    caption:
      '$reset calls state() for a fresh object and patches it in, which is why the subscription hears another patch function. Only option stores have $reset; a setup store has no state() to call.',
    line: 39,
    left: [stmt('$reset()'), copy()],
    mid: [pinia(), items(0, 'ok'), count(0, 'ok'), coupon('', 'ok')],
    right: [badge(4, 'ok'), sub(2, 'ok')],
    out: upTo(8),
  },
  {
    title: 'Back to the start',
    caption: 'count is 0 and coupon is empty again: the same store object, new state inside it. Every component reading cart updated with it.',
    line: 40,
    left: [stmt('console.log'), copy()],
    mid: [pinia(), items(0), count(0), coupon('')],
    right: [badge(4), sub(2)],
    out: OUT,
  },
]
