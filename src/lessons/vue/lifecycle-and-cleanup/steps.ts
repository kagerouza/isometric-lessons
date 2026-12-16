import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/lifecycle-and-cleanup`). Output copied
 * verbatim; identical over three runs. The resize events are dispatched by the sample on jsdom's window, so the
 * output doesn't depend on a real browser window. Widget.vue is compiled with vue/compiler-sfc.
 */
export const code = `// @file: Widget.vue
<script setup>
import { onMounted, onUnmounted } from 'vue'
const props = defineProps({
  id: String, clean: Boolean })
const onResize = () =>
  console.log(props.id, 'resize')
onMounted(() => {
  console.log(props.id, 'mounted')
  window.addEventListener('resize', onResize)
})
onUnmounted(() => {
  console.log(props.id, 'unmounted')
  if (props.clean)
    window.removeEventListener('resize', onResize)
})
</script>
<template><i>{{ id }}</i></template>

// @file: main.js
import { createApp, ref, onMounted } from 'vue'
import Widget from './Widget.vue'

const on = ref(true)
createApp({
  components: { Widget },
  template: \`<div v-if="on">
    <Widget id="A" /><Widget id="B" clean /></div>\`,
  setup() {
    onMounted(() => console.log('app mounted'))
    return { on }
  },
}).mount('#app')
const resize = () =>
  window.dispatchEvent(new Event('resize'))
resize()

// Remove both widgets, then resize again.
on.value = false
await tick()
console.log(html())
resize()
resize()`

/**
 * A plate in the scene. focus: running now · held: state, a listener or a component at rest · ok: cleaned up as it
 * should, the fix · cost: leaked, running for nothing · idle: unmounted, gone.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the statement running now and the on ref. */
  left: Plate[]
  /** The window's resize listeners: outside Vue, they live as long as someone removes them. */
  mid: Plate[]
  /** Component instances and where they are in their lifecycle. */
  right: Plate[]
}

const OUT = [
  'A mounted',
  'B mounted',
  'app mounted',
  'A resize',
  'B resize',
  'A unmounted',
  'B unmounted',
  '<!--v-if-->',
  'A resize',
  'A resize',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string) => p('l-stmt', label, 'focus')
const on = (v: boolean, state: Plate['state'] = 'held') => p('l-on', `on = ${v}`, state)
const lA = (state: Plate['state'] = 'held', alert = false) => p('m-a', 'resize → A', state, alert)
const lB = (state: Plate['state'] = 'held') => p('m-b', 'resize → B', state)
const app = (state: Plate['state'] = 'held') => p('r-app', 'app', state)
const wA = (label: string, state: Plate['state'] = 'held', alert = false) => p('r-a', label, state, alert)
const wB = (label: string, state: Plate['state'] = 'held') => p('r-b', label, state)

export const steps: Step[] = [
  {
    title: 'Hooks are registered in setup',
    caption:
      'onMounted and onUnmounted don’t run anything yet. Called during setup, they store a callback on the component instance that Vue calls at that point in its life.',
    line: 8,
    left: [stmt('onMounted(fn)')],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Two widgets, one leaky, one clean',
    caption:
      'The app renders A and B inside a v-if. Both add a resize listener when mounted. Only B, which gets the clean prop, removes it when unmounted.',
    line: 28,
    left: [stmt('<Widget …/>'), on(true)],
    mid: [],
    right: [app(), wA('A (leaky)'), wB('B (clean)')],
    out: [],
  },
  {
    title: 'Children mount first',
    caption:
      'mount renders the whole tree, inserts it, then runs mounted hooks from the inside out: A, B, then the app. When a parent’s onMounted runs, its children are already in the DOM.',
    line: 33,
    left: [stmt("mount('#app')"), on(true)],
    mid: [lA('focus'), lB('focus')],
    right: [app('ok'), wA('A mounted', 'ok'), wB('B mounted', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Both widgets hear a resize',
    caption:
      'The listeners live on window, not inside Vue. Vue knows nothing about them: they stay until someone calls removeEventListener with the same function.',
    line: 36,
    left: [stmt('resize()'), on(true)],
    mid: [lA('focus'), lB('focus')],
    right: [app(), wA('A mounted'), wB('B mounted')],
    out: upTo(5),
  },
  {
    title: 'Hide the widgets',
    caption: 'on = false. The v-if will remove the div and both widgets, on the next tick, when the app’s render reruns.',
    line: 39,
    left: [stmt('on = false'), on(false, 'focus')],
    mid: [lA(), lB()],
    right: [app(), wA('A mounted'), wB('B mounted')],
    out: upTo(5),
  },
  {
    title: 'Unmounted hooks run',
    caption:
      'The render reruns, the v-if branch is gone, and Vue unmounts A and B: their DOM is removed, their effects stopped, then each onUnmounted callback runs.',
    line: 40,
    left: [stmt('await tick()'), on(false)],
    mid: [lA(), lB()],
    right: [app(), wA('A unmounted', 'idle'), wB('B unmounted', 'idle')],
    out: upTo(7),
  },
  {
    title: 'B cleans up, A doesn’t',
    caption:
      'B’s onUnmounted removes the same onResize it added, so its listener is gone. A’s onUnmounted only logs. Vue stopped A’s own effects; the window listener was never Vue’s to stop.',
    line: 15,
    left: [stmt('removeListener'), on(false)],
    mid: [lA('cost'), lB('ok')],
    right: [app(), wA('A unmounted', 'idle'), wB('B unmounted', 'ok')],
    out: upTo(7),
  },
  {
    title: 'Nothing is on screen',
    caption: 'html() shows only <!--v-if-->: no div, no widgets. As far as the page and Vue are concerned, A is gone.',
    line: 41,
    left: [stmt('html()'), on(false)],
    mid: [lA('cost'), lB('idle')],
    right: [app(), wA('A unmounted', 'idle'), wB('B unmounted', 'idle')],
    out: upTo(8),
  },
  {
    title: 'A still runs',
    caption:
      'resize() prints A resize. The listener still points at A’s onResize, which reads A’s props, so the unmounted instance can’t be garbage collected either. B stays silent.',
    line: 42,
    left: [stmt('resize()'), on(false)],
    mid: [lA('cost', true), lB('idle')],
    right: [app(), wA('A unmounted', 'cost', true), wB('B unmounted', 'idle')],
    out: upTo(9),
  },
  {
    title: 'Every time, forever',
    caption:
      'Each resize runs A again. Mount and unmount it ten times and ten handlers run. Undo in onUnmounted everything onMounted started outside Vue: listeners, timers, sockets, observers.',
    line: 43,
    left: [stmt('resize()'), on(false)],
    mid: [lA('cost', true), lB('idle')],
    right: [app(), wA('A unmounted', 'cost'), wB('B unmounted', 'ok')],
    out: OUT,
  },
]
