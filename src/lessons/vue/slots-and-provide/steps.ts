import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/slots-and-provide`). Output copied
 * verbatim; identical over three runs. List.vue and Badge.vue are compiled with vue/compiler-sfc. The warning prints
 * without its component trace.
 */
export const code = `// @file: List.vue
<template>
  <p v-for="(x, i) in ['tea', 'jam']" :key="x">
    <slot :item="x" :n="i + 1" />
  </p>
</template>

// @file: Badge.vue
<script setup>
import { inject } from 'vue'
const plain = inject('plain')
const theme = inject('theme')
const lang = inject('lang', 'en') // a default
</script>
<template>
  <b @click="theme = 'pink'">
    {{ plain }} {{ theme }} {{ lang }}</b>
</template>

// @file: main.js
import { createApp, ref, provide } from 'vue'
import { readonly } from 'vue'
import List from './List.vue'
import Badge from './Badge.vue'

const theme = ref('dark')
createApp({
  components: { List, Badge },
  template: \`
    <List v-slot="{ item, n }">
      {{ n }}. {{ item.toUpperCase() }}</List>
    <Badge />\`,
  setup() {
    provide('plain', theme.value) // a copy
    provide('theme', readonly(theme))
  },
}).mount('#app')
console.log(html())

theme.value = 'light'
await tick()
console.log(html('b'))

await click('b')
console.log(html('b'))`

/**
 * A plate in the scene. focus: running now · held: a value provided or passed at rest · ok: updated as it should, the
 * fix · cost: stale, refused, a warning · idle: a default, nothing provided.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The app's root: what it provides, the slot content it writes, the statement running now. */
  left: Plate[]
  /** What crosses between components: slot props going up, provided values going down. */
  mid: Plate[]
  /** What List and Badge render. */
  right: Plate[]
}

const OUT = [
  '<p>1. TEA</p><p>2. JAM</p><b>dark dark en</b>',
  'dark light en',
  'warn · [Vue warn] Set operation on key "value" failed: target is readonly.',
  'dark light en',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string) => p('l-stmt', label, 'focus')
const themeL = (v: string, state: Plate['state'] = 'held') => p('l-theme', `theme = '${v}'`, state)
const slotP = (state: Plate['state'] = 'held') => p('m-slot', '{ item, n }', state)
const plainP = (state: Plate['state'] = 'held', alert = false) => p('m-plain', "plain: 'dark'", state, alert)
const themeP = (state: Plate['state'] = 'held', alert = false) => p('m-theme', 'theme: ro ref', state, alert)
const langP = (state: Plate['state'] = 'idle') => p('m-lang', 'lang: en (dflt)', state)
const rows = (state: Plate['state'] = 'held') => [p('r-tea', '<p>1. TEA</p>', state), p('r-jam', '<p>2. JAM</p>', state)]
const badge = (text: string, state: Plate['state'] = 'held', alert = false) => p('r-b', text, state, alert)

export const steps: Step[] = [
  {
    title: 'A scoped slot hands data up',
    caption:
      'List owns the items and loops over them, but it doesn’t decide how a row looks. For each row it renders its slot and passes item and n to whoever fills it.',
    line: 4,
    left: [],
    mid: [slotP('focus')],
    right: [],
    out: [],
  },
  {
    title: 'The parent writes the row',
    caption:
      'v-slot="{ item, n }" receives those values. The markup is the parent’s, the data is the child’s: the parent’s template calls item.toUpperCase() on each item List hands it.',
    line: 31,
    left: [stmt('v-slot="{…}"')],
    mid: [slotP('focus')],
    right: [],
    out: [],
  },
  {
    title: 'inject with a default',
    caption:
      'Badge asks for lang, plain and theme. Nobody up the tree provides lang, so inject returns the default, en. Without a default it would be undefined and Vue would warn.',
    line: 13,
    left: [],
    mid: [slotP(), langP('focus')],
    right: [],
    out: [],
  },
  {
    title: 'Providing a plain value',
    caption:
      'The root’s setup provides theme.value under the name plain. That reads the ref once and provides the string dark. Any component below can inject it, however deep.',
    line: 34,
    left: [stmt('provide(plain)'), themeL('dark')],
    mid: [slotP(), plainP('focus'), langP()],
    right: [],
    out: [],
  },
  {
    title: 'Providing the ref itself',
    caption:
      'It also provides readonly(theme): the ref, wrapped so readers can’t write it. Whoever injects it reads theme.value through it and is tracked, like reading a ref of their own.',
    line: 35,
    left: [stmt('provide(theme)'), themeL('dark')],
    mid: [slotP(), plainP(), themeP('focus'), langP()],
    right: [],
    out: [],
  },
  {
    title: 'First render',
    caption: 'List renders 1. TEA and 2. JAM with the parent’s markup. Badge shows dark dark en: the copy, the ref and the default.',
    line: 38,
    left: [stmt('html()'), themeL('dark')],
    mid: [slotP(), plainP(), themeP(), langP()],
    right: [...rows('ok'), badge('dark dark en', 'ok')],
    out: upTo(1),
  },
  {
    title: 'The root changes the theme',
    caption:
      'theme.value = light. Badge read the ref through inject, so its render reruns. Provide doesn’t pass values down on each render like props do; it hands over whatever you gave it, once.',
    line: 40,
    left: [stmt("theme = 'light'"), themeL('light', 'ok')],
    mid: [slotP(), plainP(), themeP('ok'), langP()],
    right: [...rows(), badge('dark dark en', 'focus')],
    out: upTo(1),
  },
  {
    title: 'The copy never changes',
    caption:
      'Badge now shows dark light en. The ref reached it, the plain value didn’t: plain was the string dark, read once at provide time. Provide a ref (or a computed) if it should stay live.',
    line: 42,
    left: [stmt("html('b')"), themeL('light')],
    mid: [slotP(), plainP('cost', true), themeP('ok'), langP()],
    right: [...rows(), badge('dark light en', 'ok')],
    out: upTo(2),
  },
  {
    title: 'A reader tries to write',
    caption:
      'Clicking the badge runs theme = pink in Badge’s template. The injected ref is readonly, so the write fails and the development build warns.',
    line: 44,
    left: [stmt("click('b')"), themeL('light')],
    mid: [slotP(), plainP('cost'), themeP('cost', true), langP()],
    right: [...rows(), badge('dark light en', 'focus')],
    out: upTo(3),
  },
  {
    title: 'The owner keeps control',
    caption:
      'Still dark light en. Only the root can change theme. If children must change it, provide a function next to the readonly ref, such as setTheme, so every write goes through one place.',
    line: 45,
    left: [stmt("html('b')"), themeL('light', 'ok')],
    mid: [slotP(), plainP('cost'), themeP('ok'), langP()],
    right: [...rows(), badge('dark light en', 'ok')],
    out: OUT,
  },
]
