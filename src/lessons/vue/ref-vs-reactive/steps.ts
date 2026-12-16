import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/ref-vs-reactive`). Output copied
 * verbatim; identical over three runs. `log` is watchEffect with `flush: 'sync'`, so each effect reruns the moment
 * its data changes and every trigger prints in order; components batch instead (see the scheduler lesson).
 */
export const code = `import {
  ref, reactive, toRefs, watchEffect,
} from 'vue'
const sync = { flush: 'sync' }
const log = (fn) => watchEffect(fn, sync)

// ref: a box whose .value is tracked.
const count = ref(0)
log(() => console.log('count', count.value))
count.value++

// Inside a reactive object, a ref unwraps.
const state = reactive({ count, tags: [ref('a')] })
console.log(state.count, typeof state.tags[0])
state.count = 5
console.log('count.value =', count.value)

// Reassigning a reactive variable.
let user = reactive({ name: 'Ana' })
log(() => console.log('hi', user.name))
user = reactive({ name: 'Ben' })
user.name = 'Cem'
console.log('user.name =', user.name)

// A ref can be replaced wholesale.
const box = ref({ name: 'Ana' })
log(() => console.log('box', box.value.name))
box.value = { name: 'Ben' }
box.value.name = 'Cem'

// toRefs keeps destructured parts live.
const form = reactive({ email: 'a@x', age: 30 })
const { email } = toRefs(form)
form.email = 'b@x'
email.value = 'c@x'
console.log(email.value, form.email)`

/**
 * A plate in the scene. focus: the statement or effect running now · held: a ref, proxy or variable at rest · ok: an
 * effect that reran because it should · cost: stale, disconnected, a change nobody saw · idle: not tracked.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the statement running now and the variables it touches. */
  code_: Plate[]
  /** What Vue tracks: refs and proxies, and what they hold. */
  tracked: Plate[]
  /** Effects and how many times each has run. */
  effects: Plate[]
}

const OUT = [
  'count 0',
  'count 1',
  '1 object',
  'count 5',
  'count.value = 5',
  'hi Ana',
  'user.name = Cem',
  'box Ana',
  'box Ben',
  'box Cem',
  'c@x c@x',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string, alert = false) => p('c-stmt', label, 'focus', alert)

export const steps: Step[] = [
  {
    title: 'A ref is a box',
    caption:
      'ref(0) wraps the number in a small object with a value property. Reading count.value is tracked, so the effect that read it reruns on count.value++.',
    line: 10,
    code_: [stmt('count.value++'), p('c-count', 'count = ref', 'held')],
    tracked: [p('t-count', 'count.value: 1', 'ok')],
    effects: [p('e-count', 'count ×2', 'ok')],
    out: upTo(2),
  },
  {
    title: 'Unwrapped inside reactive',
    caption:
      'Put a ref inside a reactive object and reading state.count gives the number, not the box: 1. Arrays don’t unwrap, so state.tags[0] is still the ref object.',
    line: 14,
    code_: [stmt('state.count'), p('c-state', 'state = Proxy', 'held')],
    tracked: [p('t-count', 'count.value: 1', 'held'), p('t-tag', "tags[0] = ref", 'idle')],
    effects: [p('e-count', 'count ×2', 'held')],
    out: upTo(3),
  },
  {
    title: 'Writes go through to the ref',
    caption:
      'state.count = 5 writes into the same ref, not a copy. The effect that read count.value reruns, and count.value is 5 too: state and count share one box.',
    line: 15,
    code_: [stmt('state.count = 5'), p('c-state', 'state = Proxy', 'held')],
    tracked: [p('t-count', 'count.value: 5', 'ok'), p('t-tag', "tags[0] = ref", 'idle')],
    effects: [p('e-count', 'count ×3', 'ok')],
    out: upTo(5),
  },
  {
    title: 'An effect on a reactive object',
    caption:
      'user is a proxy; the effect reads user.name and prints hi Ana. It now depends on that proxy’s name key: that exact object, not the variable called user.',
    line: 20,
    code_: [stmt('log(user.name)'), p('c-user', 'user → proxy 1', 'held')],
    tracked: [p('t-p1', 'proxy 1: Ana', 'held')],
    effects: [p('e-hi', 'hi ×1', 'focus')],
    out: upTo(6),
  },
  {
    title: 'Reassigning the variable',
    caption:
      'user = reactive({...}) points the variable at a brand new proxy. The effect still holds proxy 1. Vue can’t see a variable change: only writes through a proxy or a ref.',
    line: 21,
    code_: [stmt('user = reactive'), p('c-user', 'user → proxy 2', 'cost')],
    tracked: [p('t-p1', 'proxy 1: Ana', 'held'), p('t-p2', 'proxy 2: Ben', 'held')],
    effects: [p('e-hi', 'hi ×1', 'held')],
    out: upTo(6),
  },
  {
    title: 'The new object is unwatched',
    caption:
      'Setting user.name = Cem changes proxy 2, which no effect read. Nothing prints, though user.name is Cem. In a component, this is the template that stopped updating.',
    line: 23,
    code_: [stmt("name = 'Cem'"), p('c-user', 'user → proxy 2', 'cost')],
    tracked: [p('t-p1', 'proxy 1: Ana', 'held'), p('t-p2', 'proxy 2: Cem', 'cost', true)],
    effects: [p('e-hi', 'hi ×1', 'cost')],
    out: upTo(7),
  },
  {
    title: 'A ref can be replaced',
    caption:
      'With a ref, replacing the whole object is a write to box.value, which is tracked. The effect reruns with Ben. This is the main reason to reach for ref.',
    line: 28,
    code_: [stmt('box.value = {…}'), p('c-box', 'box = ref', 'held')],
    tracked: [p('t-box', 'box.value: Ben', 'ok')],
    effects: [p('e-box', 'box ×2', 'ok')],
    out: upTo(9),
  },
  {
    title: 'And stays deep',
    caption:
      'An object put in a ref is made reactive too, so box.value.name = Cem reruns the effect as well. Use shallowRef if you only want .value itself watched.',
    line: 29,
    code_: [stmt("name = 'Cem'"), p('c-box', 'box = ref', 'held')],
    tracked: [p('t-box', 'box.value: Cem', 'ok')],
    effects: [p('e-box', 'box ×3', 'ok')],
    out: upTo(10),
  },
  {
    title: 'toRefs keeps the link',
    caption:
      'toRefs(form) turns each key into a ref that reads and writes form.email. Destructuring those refs is safe: email and form.email stay the same value in both directions.',
    line: 36,
    code_: [stmt('toRefs(form)'), p('c-email', 'email = toRef', 'held')],
    tracked: [p('t-form', 'form.email: c@x', 'ok')],
    effects: [],
    out: OUT,
  },
]
