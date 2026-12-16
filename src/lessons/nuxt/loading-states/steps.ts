import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/loading-states`): production
 * build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs. The API waits
 * 600 ms and the driver waits 800 ms before reading the page again, so each fetch has landed by then.
 */
export const code = `// @file: server/api/items.ts
let hits = 0
export default defineEventHandler(async (e) => {
  const n = getQuery(e).n
  hits++
  await new Promise((r) => setTimeout(r, 600))
  return [\`item \${n}, hit \${hits}\`]
})

// @file: app/pages/index.vue
<template>
  <NuxtLink to="/list">list</NuxtLink>
</template>

// @file: app/pages/list.vue
<script setup lang="ts">
const n = ref(1)
const { data, status, refresh } = await useFetch(
  '/api/items', { query: { n }, lazy: true })
watch(status, (s) => console.log('status:', s))
</script>
<template>
  <p v-if="status === 'pending'">loading…</p>
  <p v-else>{{ data?.[0] }}</p>
  <button id="next" @click="n++">next</button>
  <button id="re" @click="refresh()">again</button>
</template>

// @file: run.js
const html = await page('/list')
const sent = html.match(/<p>(.*?)<\\/p>/)[1]
console.log('server sent', sent)
const tab = await open('/')
const show = async () =>
  console.log(await tab.text('p'))
await tab.click('a')
await show()
await wait(800)
await show()
await tab.click('#next')
await wait(800)
await show()
await tab.click('#re')
await wait(800)
await show()`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the fetch or render in play now · held: at rest · ok: data arrived, rendered · cost: still
 * loading, a request that blocks · idle: not fetched.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The page: its fetch options and what it renders. */
  page: Plate[]
  /** The fetch: its status, its query and the API hits. */
  fetch: Plate[]
  /** What the server sent and what the browser shows. */
  seen: Plate[]
}

const OUT = [
  'server sent item 1, hit 1',
  'browser · status: pending',
  'loading…',
  'browser · status: success',
  'item 1, hit 2',
  'browser · status: pending',
  'browser · status: success',
  'item 2, hit 3',
  'browser · status: pending',
  'browser · status: success',
  'item 2, hit 4',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })

export const steps: Step[] = [
  {
    title: 'A lazy fetch with a watched query',
    caption:
      'The list page fetches /api/items with query { n } and lazy: true. The API takes 600 ms, long enough to see what the page does while it waits.',
    line: at('\'/api/items\', { query: { n }, lazy: true })'),
    page: [p('p-lazy', 'lazy: true', 'focus'), p('p-n', 'n = 1', 'held')],
    fetch: [p('f-status', 'status: idle', 'idle')],
    seen: [],
    out: [],
  },
  {
    title: 'The server waits anyway',
    caption:
      'Requesting /list renders it on the server, and the HTML already says item 1: on the server, lazy changes nothing. A server render waits for every fetch that runs there.',
    line: at('console.log(\'server sent\''),
    page: [p('p-lazy', 'lazy: true', 'held'), p('p-n', 'n = 1', 'held')],
    fetch: [p('f-status', 'status: success', 'ok'), p('f-hits', 'hits: 1', 'held')],
    seen: [p('s-html', 'HTML: item 1', 'ok')],
    out: upTo(1),
  },
  {
    title: 'lazy matters when you navigate',
    caption:
      'Clicking the link to /list navigates in the browser. Because the fetch is lazy, the page renders at once with status pending, and the request goes out.',
    line: at('await tab.click(\'a\')'),
    page: [p('p-lazy', 'lazy: true', 'focus'), p('p-n', 'n = 1', 'held')],
    fetch: [p('f-status', 'status: pending', 'focus'), p('f-hits', 'hits: 2', 'held')],
    seen: [p('s-dom', 'loading…', 'cost')],
    out: upTo(3),
  },
  {
    title: 'You draw the loading state',
    caption:
      'While status is pending, data is still empty, so the template shows loading…. Without lazy, the URL would change but the old page would stay until the data came.',
    line: at('<p v-if="status === \'pending\'">loading…</p>'),
    page: [p('p-tpl', 'pending? text', 'focus')],
    fetch: [p('f-status', 'status: pending', 'held')],
    seen: [p('s-dom', 'loading…', 'cost')],
    out: upTo(3),
  },
  {
    title: 'Status moves to success',
    caption:
      'The response lands, status turns success and the watcher logs it. The page shows item 1. Watching status is how you would track a slow API.',
    line: at('watch(status'),
    page: [p('p-tpl', 'pending? text', 'held')],
    fetch: [p('f-status', 'status: success', 'ok'), p('f-hits', 'hits: 2', 'held')],
    seen: [p('s-dom', 'item 1', 'ok')],
    out: upTo(5),
  },
  {
    title: 'A watched query fetches again',
    caption:
      'Clicking next sets n to 2. The query holds the ref n itself, so useFetch watches it: status goes pending, the API gets n = 2, and the page shows item 2.',
    line: at('@click="n++"'),
    page: [p('p-n', 'n = 2', 'focus')],
    fetch: [p('f-status', 'status: success', 'ok'), p('f-hits', 'hits: 3', 'focus')],
    seen: [p('s-dom', 'item 2', 'ok')],
    out: upTo(8),
  },
  {
    title: 'Pass the ref, not its value',
    caption:
      'query: { n } passes the ref. query: { n: n.value } would pass the number 1, and changing n later would fetch nothing. The quizzes show that one.',
    line: at('const n = ref(1)'),
    page: [p('p-n', 'n = 2 (a ref)', 'ok')],
    fetch: [p('f-q', 'query: { n }', 'held'), p('f-hits', 'hits: 3', 'held')],
    seen: [p('s-dom', 'item 2', 'ok')],
    out: upTo(8),
  },
  {
    title: 'refresh() asks again',
    caption:
      'refresh() repeats the same request: n is still 2, status goes pending and back to success, hit 4. Use it after a change you know the server made.',
    line: at('@click="refresh()"'),
    page: [p('p-n', 'n = 2', 'held')],
    fetch: [p('f-status', 'status: success', 'ok'), p('f-hits', 'hits: 4', 'focus')],
    seen: [p('s-dom', 'item 2', 'ok')],
    out: OUT,
  },
  {
    title: 'Lazy is a promise to handle empty data',
    caption:
      'With lazy you get a page before its data, so every place that reads data must cope with it being empty. That is the price of an instant navigation.',
    line: at('const { data, status, refresh } = await useFetch('),
    page: [p('p-lazy', 'lazy: true', 'focus'), p('p-tpl', 'pending? text', 'ok')],
    fetch: [p('f-status', 'status: success', 'held'), p('f-hits', 'hits: 4', 'held')],
    seen: [p('s-dom', 'item 2', 'ok')],
    out: OUT,
  },
]
