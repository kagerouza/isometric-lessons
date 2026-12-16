import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/plugins`): production
 * build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs. The listing
 * is three plugins, two pages and the driver (run.js) that requests the page twice, opens it and clicks a link.
 */
export const code = `// @file: app/plugins/01.money.ts
export default defineNuxtPlugin(() => {
  console.log('01 money')
  return { provide: {
    money: (c: number) =>
      (c / 100).toFixed(2) + ' €',
  } }
})

// @file: app/plugins/02.analytics.client.ts
export default defineNuxtPlugin(() => {
  console.log('02 analytics:', typeof window)
})

// @file: app/plugins/03.theme.ts
export default defineNuxtPlugin(() => {
  const saved = import.meta.client
    ? localStorage.getItem('theme') : null
  console.log('03 theme:', saved ?? 'default')
})

// @file: app/pages/index.vue
<script setup lang="ts">
const { $money } = useNuxtApp()
console.log('page /')
</script>
<template>
  <div>{{ $money(450) }}
    <NuxtLink to="/b">b</NuxtLink></div>
</template>

// @file: app/pages/b.vue
<script setup lang="ts">
console.log('page /b')
</script>
<template><p>b</p></template>

// @file: run.js
await page('/') // first visitor
await page('/') // second visitor
const tab = await open('/')
await tab.click('a')
console.log(await tab.url())`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the plugin or render running now · held: a file or result at rest · ok: ran where it
 * should, gave the page what it needs · cost: ran again · idle: skipped on this side.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The files in app/plugins. */
  plugins: Plate[]
  /** What ran for this request or page load, in order. */
  order: Plate[]
  /** Where it ran and what the page got. */
  result: Plate[]
}

const OUT = [
  'server · 01 money',
  'server · 03 theme: default',
  'server · page /',
  'server · 01 money',
  'server · 03 theme: default',
  'server · page /',
  'server · 01 money',
  'server · 03 theme: default',
  'server · page /',
  'browser · 01 money',
  'browser · 02 analytics: object',
  'browser · 03 theme: default',
  'browser · page /',
  'browser · page /b',
  '/b',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const plugins = (money: S = 'held', analytics: S = 'held', theme: S = 'held') => [
  p('f-money', '01.money', money),
  p('f-analytics', '02.analytics', analytics),
  p('f-theme', '03.theme', theme),
]
// One request on the server: 01, 03, then the page (02 is .client).
const serverRun = (state: S = 'ok') => [
  p('o-money', '01 money', state),
  p('o-analytics', '02 skipped', 'idle'),
  p('o-theme', '03 theme', state),
  p('o-page', 'page /', state),
]
const browserRun = (state: S = 'ok') => [
  p('o-money', '01 money', state),
  p('o-analytics', '02 analytics', state),
  p('o-theme', '03 theme', state),
  p('o-page', 'page /', state),
]

export const steps: Step[] = [
  {
    title: 'Plugins run before any page',
    caption:
      'Every file in app/plugins is a function Nuxt calls when it creates the app, before the page’s setup. Nobody imports them: being in the folder is enough.',
    line: at('// @file: app/plugins/01.money.ts'),
    plugins: plugins('focus', 'focus', 'focus'),
    order: [],
    result: [],
    out: [],
  },
  {
    title: 'A request runs them in filename order',
    caption:
      'The first visitor’s request creates an app on the server: 01, then 03, then the page. The number in front of the name is what fixes the order.',
    line: at("await page('/') // first visitor"),
    plugins: plugins('ok', 'idle', 'ok'),
    order: serverRun('focus'),
    result: [p('r-where', 'server ×1', 'held'), p('r-page', '4.50 €', 'ok')],
    out: upTo(3),
  },
  {
    title: '.client plugins skip the server',
    caption:
      '02.analytics.client.ts never ran on the server: the .client suffix keeps it out of the server bundle. .server does the opposite.',
    line: at('// @file: app/plugins/02.analytics.client.ts'),
    plugins: plugins('held', 'idle', 'held'),
    order: serverRun(),
    result: [p('r-where', 'server ×1', 'held'), p('r-page', '4.50 €', 'ok')],
    out: upTo(3),
  },
  {
    title: 'provide hands the page a helper',
    caption:
      'Returning { provide: { money } } puts $money on the app. The page takes it from useNuxtApp() and formats 450 cents as 4.50 €.',
    line: at('const { $money } = useNuxtApp()'),
    plugins: plugins('focus'),
    order: serverRun(),
    result: [p('r-where', 'server ×1', 'held'), p('r-page', '4.50 €', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Every request gets a fresh app',
    caption:
      'The second visitor’s request runs 01 and 03 again. On the server, plugins run once per request, so state they create belongs to that request alone.',
    line: at("await page('/') // second visitor"),
    plugins: plugins('ok', 'idle', 'ok'),
    order: serverRun('cost'),
    result: [p('r-where', 'server ×2', 'held'), p('r-page', '4.50 €', 'ok')],
    out: upTo(6),
  },
  {
    title: 'Opening the page renders it on the server',
    caption:
      'The browser’s visit is a third request, so the server runs the plugins and the page once more before sending HTML.',
    line: at("const tab = await open('/')"),
    plugins: plugins('ok', 'idle', 'ok'),
    order: serverRun('cost'),
    result: [p('r-where', 'server ×3', 'held'), p('r-page', '4.50 €', 'ok')],
    out: upTo(9),
  },
  {
    title: 'Then all of them run in the browser',
    caption:
      'Hydration builds the app again in the browser, and every plugin runs there once, 02 included: window exists, so typeof window is object.',
    line: at("console.log('02 analytics:', typeof window)"),
    plugins: plugins('ok', 'ok', 'ok'),
    order: browserRun('focus'),
    result: [p('r-where', 'browser', 'held'), p('r-page', '4.50 €', 'ok')],
    out: upTo(13),
  },
  {
    title: 'Browser-only code needs a guard',
    caption:
      '03.theme runs on both sides, so it reads localStorage only when import.meta.client is true. Without the guard the server throws and the page answers 500.',
    line: at('const saved = import.meta.client'),
    plugins: plugins('held', 'held', 'focus'),
    order: browserRun(),
    result: [p('r-where', 'browser', 'held'), p('r-page', '4.50 €', 'ok')],
    out: upTo(13),
  },
  {
    title: 'A link doesn’t run them again',
    caption:
      'Clicking the link to /b renders the new page in the browser: page /b prints, and no plugin does. The browser’s app lives as long as the tab.',
    line: at("await tab.click('a')"),
    plugins: plugins('idle', 'idle', 'idle'),
    order: [p('o-b', 'page /b', 'ok')],
    result: [p('r-where', 'browser', 'held'), p('r-page', 'page /b', 'ok')],
    out: upTo(14),
  },
  {
    title: 'Server: per request. Browser: once.',
    caption:
      'That’s the whole rule. A plugin is the place for setup every request needs (a fetch client, a formatter), and never for values that must survive between requests.',
    line: at('console.log(await tab.url())'),
    plugins: plugins(),
    order: [p('o-b', 'page /b', 'ok')],
    result: [p('r-where', 'browser', 'held'), p('r-page', 'page /b', 'ok')],
    out: OUT,
  },
]
