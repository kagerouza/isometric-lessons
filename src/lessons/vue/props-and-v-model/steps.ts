import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/props-and-v-model`). Output copied
 * verbatim; identical over three runs. The listing is two files: Stepper.vue (compiled with vue/compiler-sfc, as the
 * Vite plugin does) and main.js. Vue's warning prints without its component trace.
 */
export const code = `// @file: Stepper.vue
<script setup>
import { ref } from 'vue'
const props = defineProps({ start: Number })
const model = defineModel()
const copy = ref(props.start) // read once

const bad = () => props.start++
const inc = () => model.value++
</script>
<template>
  <p>{{ start }} {{ copy }} {{ model }}</p>
  <button id="bad" @click="bad">bad</button>
  <button id="inc" @click="inc">+1</button>
</template>

// @file: main.js
import { createApp, ref } from 'vue'
import Stepper from './Stepper.vue'

const start = ref(1)
const count = ref(0)
createApp({
  components: { Stepper },
  template: \`<Stepper :start="start"
    v-model="count" />\`,
  setup: () => ({ start, count }),
}).mount('#app')
console.log(html('p'))

// A child writes its prop: refused.
await click('#bad')
console.log(html('p'))

// The parent changes it: the copy stays.
start.value = 5
await tick()
console.log(html('p'))

// v-model: the child asks, the parent writes.
await click('#inc')
console.log(html('p'), '· count', count.value)`

/**
 * A plate in the scene. focus: running now · held: state or a prop at rest · ok: updated as it should · cost: stale,
 * refused, a warning · idle: not involved.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The parent: its refs and the statement running now. */
  left: Plate[]
  /** The boundary: props going down, the update event coming up. */
  mid: Plate[]
  /** Stepper: what it reads and holds. */
  right: Plate[]
}

const OUT = [
  '1 1 0',
  'warn · [Vue warn] Set operation on key "start" failed: target is readonly. {"start":1,"modelValue":0}',
  '1 1 0',
  '5 1 0',
  '5 1 1 · count 1',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string) => p('l-stmt', label, 'focus')
const parent = (s: number, c: number, cs: Plate['state'] = 'held') => [p('l-start', `start = ${s}`, 'held'), p('l-count', `count = ${c}`, cs)]
const startP = (n: number, state: Plate['state'] = 'held') => p('m-start', `start: ${n}`, state)
const mv = (n: number, state: Plate['state'] = 'held') => p('m-mv', `modelValue: ${n}`, state)
const ev = (state: Plate['state'] = 'held', label = '@update:model') => p('m-ev', label, state)
const ps = (n: number, state: Plate['state'] = 'held', alert = false) => p('r-start', `props.start ${n}`, state, alert)
const copy = (state: Plate['state'] = 'held', alert = false) => p('r-copy', 'copy = 1', state, alert)
const model = (n: number, state: Plate['state'] = 'held') => p('r-model', `model → ${n}`, state)

export const steps: Step[] = [
  {
    title: 'Props come in read-only',
    caption:
      'defineProps declares what the parent may pass. props is a reactive object the child can read but not write: the parent owns these values and passes new ones down on each render.',
    line: 4,
    left: [],
    mid: [startP(1, 'focus')],
    right: [ps(1, 'focus')],
    out: [],
  },
  {
    title: 'defineModel is a prop plus an event',
    caption:
      'defineModel() declares a modelValue prop and an update:modelValue event and returns a ref. Reading it reads the prop; writing it emits the event and lets the parent decide.',
    line: 5,
    left: [],
    mid: [startP(1), mv(0, 'focus'), ev('focus')],
    right: [ps(1), model(0, 'focus')],
    out: [],
  },
  {
    title: 'A ref made from a prop is a copy',
    caption:
      'ref(props.start) reads start once, when setup runs, and stores 1 in a new ref. From now on copy is the child’s own state. Nothing links it back to the prop.',
    line: 6,
    left: [],
    mid: [startP(1), mv(0), ev()],
    right: [ps(1), copy('focus'), model(0)],
    out: [],
  },
  {
    title: 'v-model is two bindings',
    caption:
      'In the parent, v-model="count" compiles to :modelValue="count" plus @update:modelValue that assigns count. start is passed as a plain prop. Mounting runs Stepper’s setup.',
    line: 25,
    left: [stmt('<Stepper …/>'), ...parent(1, 0)],
    mid: [startP(1, 'focus'), mv(0, 'focus'), ev('focus')],
    right: [ps(1), copy(), model(0)],
    out: [],
  },
  {
    title: 'First render',
    caption: 'The child shows start, its copy and the model: 1 1 0. All three agree, for now.',
    line: 29,
    left: [stmt("html('p')"), ...parent(1, 0)],
    mid: [startP(1), mv(0), ev()],
    right: [ps(1, 'ok'), copy('ok'), model(0, 'ok')],
    out: upTo(1),
  },
  {
    title: 'Writing a prop is refused',
    caption:
      'bad() runs props.start++. The props object is readonly to the child, so the write fails and the development build warns. In production it fails silently. Nothing rerenders.',
    line: 32,
    left: [stmt("click('#bad')"), ...parent(1, 0)],
    mid: [startP(1), mv(0), ev()],
    right: [ps(1, 'cost', true), copy(), model(0)],
    out: upTo(2),
  },
  {
    title: 'The parent changes the prop',
    caption:
      'start.value = 5 in the parent reruns its render, which passes start: 5 down. The child’s props update and its render reruns. That is the only way a prop changes.',
    line: 36,
    left: [stmt('start.value = 5'), p('l-start', 'start = 5', 'ok'), p('l-count', 'count = 0', 'held')],
    mid: [startP(5, 'ok'), mv(0), ev()],
    right: [ps(5, 'ok'), copy(), model(0)],
    out: upTo(3),
  },
  {
    title: 'The copy went stale',
    caption:
      'The child now shows 5 1 0. props.start is 5, but copy still holds the 1 it read in setup. A local copy of a prop doesn’t follow it; use computed, or watch the prop, if you need to.',
    line: 38,
    left: [stmt("html('p')"), ...parent(5, 0)],
    mid: [startP(5), mv(0), ev()],
    right: [ps(5), copy('cost', true), model(0)],
    out: upTo(4),
  },
  {
    title: 'The child asks with an event',
    caption:
      'inc() runs model.value++. The child doesn’t change anything itself: defineModel emits update:modelValue with 1, and the parent’s listener (the second half of v-model) runs.',
    line: 41,
    left: [stmt("click('#inc')"), ...parent(5, 0)],
    mid: [startP(5), mv(0), ev('focus', 'emit(…, 1)')],
    right: [ps(5), copy(), model(0, 'focus')],
    out: upTo(4),
  },
  {
    title: 'The parent writes, the prop comes back',
    caption:
      'The listener sets count to 1, the parent rerenders and passes modelValue: 1 down, and model reads 1. Data still flows one way: down as props, up as events.',
    line: 42,
    left: [stmt("html('p')"), ...parent(5, 1, 'ok')],
    mid: [startP(5), mv(1, 'ok'), ev('ok')],
    right: [ps(5), copy('cost'), model(1, 'ok')],
    out: OUT,
  },
]
