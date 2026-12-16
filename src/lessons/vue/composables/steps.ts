import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/composables`). Output copied verbatim;
 * identical over three runs. Clicks are the checker's click() helper, which waits a tick so the batched render lands.
 */
export const code = `import {
  createApp, defineComponent, ref, onUnmounted,
} from 'vue'

// Made once, when the file loads.
const shared = ref(0)
function useShared() {
  const inc = () => shared.value++
  return { count: shared, inc }
}

// A new ref on every call, and its own cleanup.
function useCounter(id) {
  const count = ref(0)
  onUnmounted(() => console.log('cleanup', id))
  return { count, inc: () => count.value++ }
}

const Box = (use) => defineComponent({
  props: ['id'],
  setup: (props) => use(props.id),
  template: \`<button :id="id" @click="inc">
    {{ count }}</button>\`,
})

const app = createApp({
  components: { A: Box(useShared) },
  template: \`<A id="a1"/><A id="a2"/>
    <B id="b1"/><B id="b2"/>\`,
})
app.component('B', Box(useCounter))
app.mount('#app')

const bs = () => document.querySelectorAll('button')
const show = () => [...bs()]
  .map((b) => b.id + '=' + b.textContent.trim())
  .join(' ')
console.log(show())
await click('#a1')
console.log(show())
await click('#b1')
console.log(show())
app.unmount()
console.log('shared is still', shared.value)`

/**
 * A plate in the scene. focus: the call running now · held: state at rest · ok: updated as it should, cleaned up ·
 * cost: changed when nobody asked, state that outlived its app · idle: gone, unmounted.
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
  /** Where each ref lives: one at module level, one per component instance, the registered hooks. */
  mid: Plate[]
  /** The DOM: what each button shows. */
  right: Plate[]
}

const OUT = [
  'a1=0 a2=0 b1=0 b2=0',
  'a1=1 a2=1 b1=0 b2=0',
  'a1=1 a2=1 b1=1 b2=0',
  'cleanup b1',
  'cleanup b2',
  'shared is still 1',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string, alert = false) => p('l-stmt', label, 'focus', alert)
const shared = (v: number, state: Plate['state'] = 'held', alert = false) => p('m-shared', `shared = ${v}`, state, alert)
const bRef = (id: string, v: number, state: Plate['state'] = 'held') => p(`m-${id}`, `${id} count = ${v}`, state)
const hooks = (state: Plate['state'] = 'held') => p('m-hooks', 'cleanup b1, b2', state)
const btn = (id: string, v: number, state: Plate['state'] = 'held', alert = false) => p(`r-${id}`, `${id} = ${v}`, state, alert)
const dom = (a: number, b1: number, s: Partial<Record<'a1' | 'a2' | 'b1' | 'b2', Plate['state']>> = {}, alertA2 = false) => [
  btn('a1', a, s.a1),
  btn('a2', a, s.a2, alertA2),
  btn('b1', b1, s.b1),
  btn('b2', 0, s.b2),
]

export const steps: Step[] = [
  {
    title: 'A ref made at module level',
    caption:
      'shared = ref(0) runs once, when the file is first imported. It doesn’t belong to any component. Every function that returns it hands out this same ref.',
    line: 6,
    left: [stmt('ref(0) on load')],
    mid: [shared(0, 'focus')],
    right: [],
    out: [],
  },
  {
    title: 'useShared returns the same ref',
    caption:
      'a1 and a2 each call useShared() in setup. Both get the module’s ref back, not a copy. A composable that returns outside state is shared state, whatever its name says.',
    line: 9,
    left: [stmt('useShared() ×2')],
    mid: [shared(0)],
    right: [],
    out: [],
  },
  {
    title: 'useCounter makes a ref per call',
    caption:
      'The ref is created inside the function, so every call makes a new one. b1 and b2 each run setup, each call useCounter, each get their own count.',
    line: 14,
    left: [stmt('useCounter() ×2')],
    mid: [shared(0), bRef('b1', 0, 'focus'), bRef('b2', 0, 'focus')],
    right: [],
    out: [],
  },
  {
    title: 'Hooks attach to the caller',
    caption:
      'onUnmounted inside a composable registers on the component whose setup is running right now. That’s why composables must be called in setup, synchronously, before any await.',
    line: 15,
    left: [stmt('onUnmounted(…)')],
    mid: [shared(0), bRef('b1', 0), bRef('b2', 0), hooks('focus')],
    right: [],
    out: [],
  },
  {
    title: 'Four buttons, all at 0',
    caption: 'The app mounts and each component renders its count. Nothing so far tells you that a1 and a2 are tied together.',
    line: 38,
    left: [stmt('show()')],
    mid: [shared(0), bRef('b1', 0), bRef('b2', 0), hooks()],
    right: dom(0, 0, { a1: 'ok', a2: 'ok', b1: 'ok', b2: 'ok' }),
    out: upTo(1),
  },
  {
    title: 'Click a1, a2 changes too',
    caption:
      'The click sets shared to 1. Both a1 and a2 read that ref during render, so both rerender. If two components were meant to count separately, this is the bug.',
    line: 39,
    left: [stmt("click('#a1')")],
    mid: [shared(1, 'ok'), bRef('b1', 0), bRef('b2', 0), hooks()],
    right: dom(1, 0, { a1: 'ok', a2: 'cost' }, true),
    out: upTo(2),
  },
  {
    title: 'Click b1, only b1 changes',
    caption: 'b1’s count is its own ref. b2 never read it, so b2 stays at 0. This is what “a composable” usually means: logic shared, state not.',
    line: 41,
    left: [stmt("click('#b1')")],
    mid: [shared(1), bRef('b1', 1, 'ok'), bRef('b2', 0), hooks()],
    right: dom(1, 1, { b1: 'ok' }),
    out: upTo(3),
  },
  {
    title: 'Unmount runs each cleanup',
    caption:
      'app.unmount() unmounts every component. Each runs the hook its own useCounter call registered, b1 then b2. Their refs go with them.',
    line: 43,
    left: [stmt('app.unmount()')],
    mid: [shared(1), bRef('b1', 1, 'idle'), bRef('b2', 0, 'idle'), hooks('ok')],
    right: [],
    out: upTo(5),
  },
  {
    title: 'Module state outlives the app',
    caption:
      'shared is still 1: it never belonged to the app. Mount a new app and it starts at 1. On a server, every request’s app would share it, so one user’s data leaks into another’s page.',
    line: 44,
    left: [stmt('shared.value')],
    mid: [shared(1, 'cost', true)],
    right: [],
    out: OUT,
  },
]
