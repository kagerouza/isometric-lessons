import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/auto-imports`):
 * production build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs.
 * Two files export useCount on purpose: the build warning and the failing click are the lesson.
 */
export const code = `// @file: app/components/base/Button.vue
<template><button><slot /></button></template>

// @file: app/components/Chart.vue
<script setup lang="ts">
console.log('Chart set up')
</script>
<template><i>chart</i></template>

// @file: app/composables/useCount.ts
export const useCount = () => useState('n', () => 0)

// @file: app/utils/useCount.ts
export const useCount = () => 1

// @file: app/utils/money.ts
export const money = (c: number) =>
  (c / 100).toFixed(2) + ' €'

// @file: app/pages/index.vue
<script setup lang="ts">
const n = useCount()
const show = ref(false)
console.log('n is', isRef(n) ? 'a ref' : n)
</script>
<template>
  <p>{{ money(450) }}</p>
  <BaseButton @click="n++">{{ n }}</BaseButton>
  <a @click="show = true">more</a>
  <LazyChart v-if="show" />
</template>

// @file: run.js
const tab = await open('/')
console.log(await tab.html('p'))
await tab.click('button')
await tab.click('a')
console.log(await tab.html('i'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the file or name in play now · held: scanned, registered · ok: resolved as meant, rendered ·
 * cost: the wrong file won, an error · idle: not loaded yet.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Files in components/, composables/ and utils/. */
  files: Plate[]
  /** The names Nuxt registered for them. */
  names: Plate[]
  /** What the page did with them, and where. */
  page: Plate[]
}

const OUT = [
  'build · Duplicated imports "useCount", the one from "app/composables/useCount.ts" has been ignored and "app/utils/useCount.ts" is used',
  'server · n is 1',
  'browser · n is 1',
  '4.50 €',
  'browser · error · TypeError: Cannot create property \'value\' on number \'1\'',
  'browser · Chart set up',
  'chart',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })

export const steps: Step[] = [
  {
    title: 'Nuxt scans three folders',
    caption:
      'At build time Nuxt reads app/components, app/composables and app/utils and registers every export and component it finds. The page imports none of them: the build adds the imports where they are used.',
    line: at('// @file: app/components/base/Button.vue'),
    files: [p('f-button', 'base/Button.vue', 'focus'), p('f-chart', 'Chart.vue', 'focus'), p('f-count', 'useCount ×2', 'focus'), p('f-money', 'utils/money.ts', 'focus')],
    names: [],
    page: [],
    out: [],
  },
  {
    title: 'A folder becomes part of the name',
    caption:
      'components/base/Button.vue is registered as BaseButton: the folder path is the prefix. That is the name the template uses, and the only one that works.',
    line: at('<BaseButton @click'),
    files: [p('f-button', 'base/Button.vue', 'focus'), p('f-chart', 'Chart.vue', 'held'), p('f-count', 'useCount ×2', 'held'), p('f-money', 'utils/money.ts', 'held')],
    names: [p('n-button', '<BaseButton>', 'ok'), p('n-chart', '<LazyChart>', 'held'), p('n-count', 'useCount', 'held'), p('n-money', 'money()', 'held')],
    page: [],
    out: [],
  },
  {
    title: 'Two files, one name',
    caption:
      'composables/useCount.ts and utils/useCount.ts both export useCount. Auto-imports are one flat list, so they collide. The build keeps going and prints a warning that is easy to miss.',
    line: at('export const useCount = () => 1'),
    files: [p('f-button', 'base/Button.vue', 'held'), p('f-chart', 'Chart.vue', 'held'), p('f-count', 'useCount ×2', 'focus', true), p('f-money', 'utils/money.ts', 'held')],
    names: [p('n-button', '<BaseButton>', 'held'), p('n-chart', '<LazyChart>', 'held'), p('n-count', 'useCount', 'cost', true), p('n-money', 'money()', 'held')],
    page: [],
    out: upTo(1),
  },
  {
    title: 'The other file wins',
    caption:
      'The warning says it: the composable was ignored and the utils one is used. Every useCount() in the app now returns the number 1, not the shared useState ref the author meant.',
    line: at('const n = useCount()'),
    files: [p('f-button', 'base/Button.vue', 'held'), p('f-chart', 'Chart.vue', 'held'), p('f-count', 'useCount ×2', 'cost'), p('f-money', 'utils/money.ts', 'held')],
    names: [p('n-button', '<BaseButton>', 'held'), p('n-chart', '<LazyChart>', 'held'), p('n-count', 'useCount', 'cost'), p('n-money', 'money()', 'held')],
    page: [],
    out: upTo(1),
  },
  {
    title: 'Setup runs on the server',
    caption:
      'The server renders the page: setup calls useCount() and gets 1, so isRef(n) is false. Nothing fails yet, the button just shows 1.',
    line: at('console.log(\'n is\''),
    files: [p('f-button', 'base/Button.vue', 'held'), p('f-chart', 'Chart.vue', 'held'), p('f-count', 'useCount ×2', 'held'), p('f-money', 'utils/money.ts', 'held')],
    names: [p('n-button', '<BaseButton>', 'held'), p('n-chart', '<LazyChart>', 'held'), p('n-count', 'useCount', 'cost'), p('n-money', 'money()', 'held')],
    page: [p('p-server', 'server: n is 1', 'cost')],
    out: upTo(2),
  },
  {
    title: 'And again in the browser',
    caption:
      'Opening the page hydrates it, so setup runs again in the browser with the same wrong function. Both sides agree, which is why nothing complains.',
    line: at('const tab = await open(\'/\')'),
    files: [p('f-button', 'base/Button.vue', 'held'), p('f-chart', 'Chart.vue', 'held'), p('f-count', 'useCount ×2', 'held'), p('f-money', 'utils/money.ts', 'held')],
    names: [p('n-button', '<BaseButton>', 'held'), p('n-chart', '<LazyChart>', 'held'), p('n-count', 'useCount', 'cost'), p('n-money', 'money()', 'held')],
    page: [p('p-server', 'server: n is 1', 'cost'), p('p-browser', 'browser: n is 1', 'cost')],
    out: upTo(3),
  },
  {
    title: 'utils/ functions work in templates',
    caption:
      'money() from utils/money.ts is auto-imported too, in scripts and templates alike: the paragraph shows 4.50 €. Every export of every file in utils/ is in the list.',
    line: at('(c / 100).toFixed(2)'),
    files: [p('f-button', 'base/Button.vue', 'held'), p('f-chart', 'Chart.vue', 'held'), p('f-count', 'useCount ×2', 'held'), p('f-money', 'utils/money.ts', 'focus')],
    names: [p('n-button', '<BaseButton>', 'held'), p('n-chart', '<LazyChart>', 'held'), p('n-count', 'useCount', 'held'), p('n-money', 'money()', 'ok')],
    page: [p('p-money', '4.50 €', 'ok')],
    out: upTo(4),
  },
  {
    title: 'The click breaks',
    caption:
      'n++ in the template assumes a ref and writes n.value, but n is the number 1. The click throws in the browser. The bug came from a file the page never names.',
    line: at('await tab.click(\'button\')'),
    files: [p('f-button', 'base/Button.vue', 'held'), p('f-chart', 'Chart.vue', 'held'), p('f-count', 'useCount ×2', 'cost', true), p('f-money', 'utils/money.ts', 'held')],
    names: [p('n-button', '<BaseButton>', 'focus'), p('n-chart', '<LazyChart>', 'held'), p('n-count', 'useCount', 'cost'), p('n-money', 'money()', 'held')],
    page: [p('p-error', 'TypeError', 'cost', true)],
    out: upTo(5),
  },
  {
    title: 'Lazy loads a component when it shows',
    caption:
      'Writing LazyChart instead of Chart puts the component in its own chunk, fetched the first time v-if turns true. Clicking more loads it, and its setup runs then.',
    line: at('<LazyChart v-if'),
    files: [p('f-button', 'base/Button.vue', 'held'), p('f-chart', 'Chart.vue', 'focus'), p('f-count', 'useCount ×2', 'held'), p('f-money', 'utils/money.ts', 'held')],
    names: [p('n-button', '<BaseButton>', 'held'), p('n-chart', '<LazyChart>', 'ok'), p('n-count', 'useCount', 'held'), p('n-money', 'money()', 'held')],
    page: [p('p-chart', 'Chart set up', 'ok')],
    out: upTo(6),
  },
  {
    title: 'Convenient, and one flat list',
    caption:
      'The chart renders. Auto-imports save every import line, but the whole app shares one list of names. Read build warnings, and import explicitly where a name could clash.',
    line: at('console.log(await tab.html(\'i\'))'),
    files: [p('f-button', 'base/Button.vue', 'held'), p('f-chart', 'Chart.vue', 'held'), p('f-count', 'useCount ×2', 'cost', true), p('f-money', 'utils/money.ts', 'held')],
    names: [p('n-button', '<BaseButton>', 'ok'), p('n-chart', '<LazyChart>', 'ok'), p('n-count', 'useCount', 'cost'), p('n-money', 'money()', 'ok')],
    page: [p('p-money', '4.50 €', 'ok'), p('p-error', 'TypeError', 'cost'), p('p-chart', '<i>chart</i>', 'ok')],
    out: OUT,
  },
]
