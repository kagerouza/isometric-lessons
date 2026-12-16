import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/watchers`). Output copied verbatim;
 * identical over three runs. Watchers use the default `flush: 'pre'`, so callbacks wait for the next tick; the fake
 * `load` keeps each request's resolve function in `pending` so the sample decides the order responses arrive in.
 */
export const code = `import {
  ref, reactive, watch, watchEffect,
  onWatcherCleanup, nextTick,
} from 'vue'

const q = ref('a')
// watch: lazy, gets the new and the old value.
watch(q, (v, old) => console.log('watch', old, v))
// watchEffect: runs now, tracks what it reads.
watchEffect(() => console.log('effect', q.value))
q.value = 'ab'
q.value = 'abc'
await nextTick()

// A getter that returns an array: shallow.
const cart = reactive({ items: [] })
const items = () => cart.items
watch(items, () => console.log('shallow fired'))
watch(items, () => console.log('deep fired'), {
  deep: true,
})
cart.items.push('tea')
await nextTick()

// Responses that come back out of order.
const pending = {}
const load = (id) =>
  new Promise((done) => (pending[id] = done))
const id = ref(1)
const shown = ref('')
watch(id, async (n) => {
  let stale = false
  onWatcherCleanup(() => (stale = true))
  const name = await load(n)
  if (stale) return console.log('dropped', name)
  shown.value = name
}, { immediate: true })
id.value = 2
await nextTick()
pending[2]('Ben')
pending[1]('Ana')
await nextTick()
console.log('shown:', shown.value)`

/**
 * A plate in the scene. focus: the statement or callback running now · held: a source, a queued job or a request in
 * flight · ok: fired as it should, applied · cost: missed, stale, dropped · idle: not run, not watching that.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the statement running now. */
  code_: Plate[]
  /** What Vue holds: sources, the queue, requests in flight. */
  vue: Plate[]
  /** Each watcher's callback and what it did. */
  cbs: Plate[]
}

const OUT = ['effect a', 'watch a abc', 'effect abc', 'deep fired', 'dropped Ana', 'shown: Ben']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string) => p('c-stmt', label, 'focus')

export const steps: Step[] = [
  {
    title: 'watch waits for a change',
    caption:
      'watch(q, cb) reads q now to remember its value, but doesn’t call cb. It will, with the new and the old value, once q changes.',
    line: 8,
    code_: [stmt('watch(q, cb)')],
    vue: [p('v-q', "q = 'a'", 'held')],
    cbs: [p('w-watch', 'watch ×0', 'idle')],
    out: [],
  },
  {
    title: 'watchEffect runs now',
    caption:
      'watchEffect has no source list. It runs right away, and whatever it reads becomes what it watches: here q.value. It prints effect a.',
    line: 10,
    code_: [stmt('watchEffect(fn)')],
    vue: [p('v-q', "q = 'a'", 'held')],
    cbs: [p('w-watch', 'watch ×0', 'idle'), p('w-eff', 'effect ×1', 'focus')],
    out: upTo(1),
  },
  {
    title: 'Two writes, nothing yet',
    caption:
      'q changes twice. Both watchers are queued once, to run before the next render, and nothing prints. Neither callback will ever see ab.',
    line: 12,
    code_: [stmt("q.value = 'abc'")],
    vue: [p('v-q', "q = 'abc'", 'held'), p('v-queue', 'queue: 2 jobs', 'held')],
    cbs: [p('w-watch', 'watch ×0', 'idle'), p('w-eff', 'effect ×1', 'held')],
    out: upTo(1),
  },
  {
    title: 'The queue flushes',
    caption:
      'At the next tick each watcher runs once. watch gets old a and new abc; ab was overwritten before anyone looked. A watcher sees values, not every write.',
    line: 13,
    code_: [stmt('await nextTick()')],
    vue: [p('v-q', "q = 'abc'", 'held')],
    cbs: [p('w-watch', 'watch ×1', 'ok'), p('w-eff', 'effect ×2', 'ok')],
    out: upTo(3),
  },
  {
    title: 'A getter is shallow',
    caption:
      'Both watchers use a getter that returns cart.items. Without deep, Vue only tracks reading cart.items itself: it fires if you replace the array, not if you change it.',
    line: 18,
    code_: [stmt('watch(items, cb)')],
    vue: [p('v-items', 'cart.items', 'held')],
    cbs: [p('w-shallow', 'shallow ×0', 'idle'), p('w-deep', 'deep ×0', 'idle')],
    out: upTo(3),
  },
  {
    title: 'push: only deep fires',
    caption:
      'push changes the array in place, and cart.items is still the same array. The shallow watcher sees nothing. deep: true walked into the array, so it fires.',
    line: 23,
    code_: [stmt("push('tea')")],
    vue: [p('v-items', 'items: [tea]', 'held')],
    cbs: [p('w-shallow', 'shallow ×0', 'cost', true), p('w-deep', 'deep ×1', 'ok')],
    out: upTo(4),
  },
  {
    title: 'immediate starts request 1',
    caption:
      'immediate: true runs the callback now with id 1. It registers a cleanup, starts load(1) and waits at the await. The response isn’t back yet.',
    line: 37,
    code_: [stmt('watch(id, …)')],
    vue: [p('v-r1', 'load(1) …', 'held')],
    cbs: [p('w-run1', 'run 1: waiting', 'focus')],
    out: upTo(4),
  },
  {
    title: 'A new id cleans up the old run',
    caption:
      'id becomes 2. Before the callback runs again, Vue calls the cleanup run 1 registered, which marks it stale. Run 2 starts load(2). Both requests are in flight.',
    line: 39,
    code_: [stmt('id = 2, tick')],
    vue: [p('v-r1', 'load(1) …', 'held'), p('v-r2', 'load(2) …', 'held')],
    cbs: [p('w-run1', 'run 1: stale', 'cost'), p('w-run2', 'run 2: waiting', 'focus')],
    out: upTo(4),
  },
  {
    title: 'The newer response lands first',
    caption:
      'Ben comes back for id 2. Run 2 isn’t stale, so when its await resumes, a microtask later, it sets shown to Ben.',
    line: 40,
    code_: [stmt("pending[2]('Ben')")],
    vue: [p('v-r1', 'load(1) …', 'held'), p('v-r2', 'Ben', 'ok')],
    cbs: [p('w-run1', 'run 1: stale', 'cost'), p('w-run2', 'shown = Ben', 'ok')],
    out: upTo(4),
  },
  {
    title: 'The old response is dropped',
    caption:
      'Ana arrives late for id 1. Without the cleanup, run 1 would now overwrite Ben with Ana. Its stale flag is set, so it prints dropped Ana and returns.',
    line: 41,
    code_: [stmt("pending[1]('Ana')")],
    vue: [p('v-r1', 'Ana (late)', 'cost', true), p('v-r2', 'Ben', 'ok')],
    cbs: [p('w-run1', 'dropped Ana', 'ok'), p('w-run2', 'shown = Ben', 'ok')],
    out: upTo(5),
  },
  {
    title: 'The screen matches the last id',
    caption:
      'shown is Ben, the answer for the id the user asked for last. onWatcherCleanup has to be called before the first await, or Vue can’t tie it to this run.',
    line: 43,
    code_: [stmt('shown.value')],
    vue: [p('v-shown', 'shown: Ben', 'ok')],
    cbs: [p('w-run1', 'dropped Ana', 'held'), p('w-run2', 'shown = Ben', 'held')],
    out: OUT,
  },
]
