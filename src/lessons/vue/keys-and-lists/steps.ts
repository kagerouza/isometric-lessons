import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/keys-and-lists`). Output copied
 * verbatim; identical over three runs. Two lists render the same array, one keyed by index and one by id, so the
 * difference shows side by side. Row.vue is compiled with vue/compiler-sfc.
 */
export const code = `// @file: Row.vue
<script setup>
import { ref, onUnmounted } from 'vue'
const props = defineProps({ name: String })
const open = ref(false) // state inside the row
onUnmounted(() =>
  console.log('unmount', props.name))
</script>
<template>
  <li @click="open = !open">
    {{ name }}{{ open ? ' (open)' : '' }}
  </li>
</template>

// @file: main.js
import { createApp, ref } from 'vue'
import Row from './Row.vue'

const people = ref([{ id: 1, name: 'Ana' },
  { id: 2, name: 'Ben' }, { id: 3, name: 'Cem' }])
createApp({
  components: { Row },
  template: \`
    <ul id="i"><Row v-for="(p, i) in people"
      :key="i" :name="p.name" /></ul>
    <ul id="d"><Row v-for="p in people"
      :key="p.id" :name="p.name" /></ul>\`,
  setup: () => ({ people }),
}).mount('#app')
const show = (ul) => [...document
  .querySelectorAll(\`#\${ul} li\`)]
  .map((li) => li.textContent.trim()).join(', ')

// Open Ana in both lists.
await click('#i li')
await click('#d li')
console.log('index:', show('i'))
console.log('id:   ', show('d'))

// Remove Ana.
people.value.shift()
await tick()
console.log('index:', show('i'))
console.log('id:   ', show('d'))`

/**
 * A plate in the scene. focus: running now · held: data or a row at rest · ok: kept with its own data, the fix ·
 * cost: state attached to the wrong row · idle: removed, unmounted.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The data: the people array and the statement running now. */
  left: Plate[]
  /** The list keyed by index: one plate per Row instance, [key] and what it shows. */
  mid: Plate[]
  /** The list keyed by id: one plate per Row instance, #id and what it shows. */
  right: Plate[]
}

const OUT = [
  'index: Ana (open), Ben, Cem',
  'id:    Ana (open), Ben, Cem',
  'unmount Cem',
  'unmount Ana',
  'index: Ben (open), Cem',
  'id:    Ben, Cem',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string) => p('l-stmt', label, 'focus')
const ana = (state: Plate['state'] = 'held') => p('l-ana', '1: Ana', state)
const data3 = [ana(), p('l-ben', '2: Ben', 'held'), p('l-cem', '3: Cem', 'held')]
const data2 = [p('l-ben', '2: Ben', 'held'), p('l-cem', '3: Cem', 'held')]
const ix = (k: number, label: string, state: Plate['state'] = 'held', alert = false) => p(`m-${k}`, `[${k}] ${label}`, state, alert)
const byId = (k: number, label: string, state: Plate['state'] = 'held', alert = false) => p(`r-${k}`, `#${k} ${label}`, state, alert)
const ixAll = (s: Plate['state'] = 'held', open = false) => [ix(0, open ? 'Ana (open)' : 'Ana', s), ix(1, 'Ben', s), ix(2, 'Cem', s)]
const idAll = (s: Plate['state'] = 'held', open = false) => [byId(1, open ? 'Ana (open)' : 'Ana', s), byId(2, 'Ben', s), byId(3, 'Cem', s)]

export const steps: Step[] = [
  {
    title: 'Each row keeps its own state',
    caption:
      'open lives inside each Row instance, not in the data. The parent’s array only says who the people are. Which instance ends up showing which person is decided by the key.',
    line: 5,
    left: [stmt('ref(false)')],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Three people, each with an id',
    caption: 'The data is an array of three objects. Each has a stable id that belongs to the person, not to the position.',
    line: 19,
    left: [stmt('people = [3]'), ...data3],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'The first list keys by index',
    caption:
      ':key="i" tells Vue that the Row at position 0 is "the same row" as the last Row at position 0, whoever it shows. Three instances, keyed 0, 1, 2.',
    line: 25,
    left: [stmt(':key="i"'), ...data3],
    mid: ixAll('focus'),
    right: [],
    out: [],
  },
  {
    title: 'The second list keys by id',
    caption:
      ':key="p.id" ties each Row instance to one person. Same data, same component, three more instances keyed 1, 2, 3.',
    line: 27,
    left: [stmt('… :key="p.id"'), ...data3],
    mid: ixAll(),
    right: idAll('focus'),
    out: [],
  },
  {
    title: 'Open Ana in the index list',
    caption: 'Clicking the first li flips open in the instance keyed 0. That instance now shows Ana (open).',
    line: 35,
    left: [stmt("click('#i li')"), ...data3],
    mid: [ix(0, 'Ana (open)', 'focus'), ix(1, 'Ben'), ix(2, 'Cem')],
    right: idAll(),
    out: [],
  },
  {
    title: 'Both lists agree, for now',
    caption: 'The same click in the id list opens the instance keyed 1. Both lists print Ana (open), Ben, Cem.',
    line: 38,
    left: [stmt('show(…)'), ...data3],
    mid: ixAll('held', true),
    right: [byId(1, 'Ana (open)', 'focus'), byId(2, 'Ben'), byId(3, 'Cem')],
    out: upTo(2),
  },
  {
    title: 'Remove Ana from the data',
    caption:
      'shift() removes the first person. The array is now Ben, Cem. Nothing has rendered yet: the component updates on the next tick.',
    line: 41,
    left: [stmt('shift()'), ana('idle'), ...data2],
    mid: ixAll('held', true),
    right: idAll('held', true),
    out: upTo(2),
  },
  {
    title: 'Each list removes a different row',
    caption:
      'By index, keys 0 and 1 still exist and key 2 is gone, so Vue unmounts the instance that showed Cem. By id, key 1 is gone, so it unmounts Ana’s. Same data, different rows destroyed.',
    line: 42,
    left: [stmt('await tick()'), ...data2],
    mid: [ix(0, '→ Ben', 'focus'), ix(1, '→ Cem', 'focus'), ix(2, 'Cem', 'idle', true)],
    right: [byId(1, 'Ana (open)', 'idle'), byId(2, 'Ben', 'ok'), byId(3, 'Cem', 'ok')],
    out: upTo(4),
  },
  {
    title: 'By index, the state moved',
    caption:
      'Instance 0 was patched to show Ben, but its open is still true. Ben now looks open, and nobody clicked him. Any state inside a row (a toggle, an input’s text, focus) slides to the next person.',
    line: 43,
    left: [stmt("show('i')"), ...data2],
    mid: [ix(0, 'Ben (open)', 'cost', true), ix(1, 'Cem', 'held')],
    right: [byId(2, 'Ben'), byId(3, 'Cem')],
    out: upTo(5),
  },
  {
    title: 'By id, each row kept its person',
    caption:
      'The id list destroyed Ana’s instance with her state and left Ben’s and Cem’s untouched: Ben, Cem. Key rows by something that belongs to the item, never by its position.',
    line: 44,
    left: [stmt("show('d')"), ...data2],
    mid: [ix(0, 'Ben (open)', 'cost'), ix(1, 'Cem', 'held')],
    right: [byId(2, 'Ben', 'ok'), byId(3, 'Cem', 'ok')],
    out: OUT,
  },
]
