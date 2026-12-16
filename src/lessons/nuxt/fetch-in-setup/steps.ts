import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/fetch-in-setup`): production
 * build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs. The API
 * runs on the server, so every hit prints as a server line, even when the browser asked for it.
 */
export const code = `// @file: server/api/price.ts
let hits = 0
export default defineEventHandler(() => {
  hits++
  console.log('api hit', hits)
  return { cents: 400 + hits }
})

// @file: app/pages/index.vue
<script setup lang="ts">
const a = await $fetch('/api/price')
const { data: b } = await useFetch('/api/price')
const buy = async () => {
  const c = await $fetch('/api/price')
  console.log('clicked, price now', c.cents)
}
</script>
<template>
  <p>{{ a.cents }} / {{ b?.cents }}</p>
  <button @click="buy">buy</button>
</template>

// @file: run.js
const html = await page('/')
const sent = html.match(/<p>(.*?)<\\/p>/)[1]
console.log('server sent', sent)
const tab = await open('/')
console.log('browser shows', await tab.text('p'))
await tab.click('button')`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the fetch or render running now · held: at rest · ok: served once, reused from the payload,
 * the fix · cost: a second request, a value that differs · idle: not run.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The page’s setup: the two fetches and the click handler. */
  page: Plate[]
  /** The API route: who called it, and the hit count. */
  api: Plate[]
  /** What the server sent and what the browser shows. */
  seen: Plate[]
}

const OUT = [
  'server · api hit 1',
  'server · api hit 2',
  'server sent 401 / 402',
  'server · api hit 3',
  'server · api hit 4',
  'server · api hit 5',
  'browser · error · Hydration completed but contains mismatches.',
  'browser shows 405 / 404',
  'server · api hit 6',
  'browser · clicked, price now 406',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })

export const steps: Step[] = [
  {
    title: 'Two ways to fetch in setup',
    caption:
      'The page loads a price twice: once with a bare $fetch, once with useFetch. Both look the same in the code, and both await before the page renders.',
    line: at('const a = await $fetch(\'/api/price\')'),
    page: [p('p-a', '$fetch', 'focus'), p('p-b', 'useFetch', 'focus')],
    api: [p('a-hits', 'hits: 0', 'idle')],
    seen: [],
    out: [],
  },
  {
    title: 'On the server, $fetch calls the route directly',
    caption:
      'Rendering / on the server runs setup. $fetch to your own /api skips the network and calls the handler in the same process: hit 1, price 401.',
    line: at('console.log(\'api hit\', hits)'),
    page: [p('p-a', '$fetch', 'focus'), p('p-b', 'useFetch', 'held')],
    api: [p('a-hits', 'hits: 1', 'focus'), p('a-from1', 'server $fetch', 'ok')],
    seen: [],
    out: upTo(1),
  },
  {
    title: 'useFetch fetches too, and keeps the answer',
    caption:
      'useFetch is hit 2, price 402. The difference is what happens next: useFetch stores its result in the payload, the JSON sent inside the HTML for the browser.',
    line: at('const { data: b } = await useFetch(\'/api/price\')'),
    page: [p('p-a', '$fetch', 'ok'), p('p-b', 'useFetch', 'focus')],
    api: [p('a-hits', 'hits: 2', 'focus'), p('a-from1', 'server $fetch', 'ok'), p('a-from2', 'server useFetch', 'ok')],
    seen: [p('s-pay', 'payload: 402', 'held')],
    out: upTo(2),
  },
  {
    title: 'The server HTML has both prices',
    caption:
      'The HTML says 401 / 402. So far nothing is wrong: one request, two API calls, one page. Search engines and the first paint see exactly this.',
    line: at('console.log(\'server sent\''),
    page: [p('p-a', '$fetch', 'ok'), p('p-b', 'useFetch', 'ok')],
    api: [p('a-hits', 'hits: 2', 'held')],
    seen: [p('s-html', 'HTML 401 / 402', 'ok'), p('s-pay', 'payload: 402', 'held')],
    out: upTo(3),
  },
  {
    title: 'Opening it in a browser renders it again',
    caption:
      'A browser is a new request, so the server renders the page again: hits 3 and 4. Its HTML says 403 / 404, and the payload carries 404.',
    line: at('const tab = await open(\'/\')'),
    page: [p('p-a', '$fetch', 'ok'), p('p-b', 'useFetch', 'ok')],
    api: [p('a-hits', 'hits: 4', 'focus')],
    seen: [p('s-html', 'HTML 403 / 404', 'ok'), p('s-pay', 'payload: 404', 'held')],
    out: upTo(5),
  },
  {
    title: 'Hydration runs setup again, and $fetch with it',
    caption:
      'To hydrate, the browser runs setup once more. The bare $fetch has no idea it already ran, so it sends a real HTTP request: hit 5, price 405.',
    line: at('const a = await $fetch(\'/api/price\')'),
    page: [p('p-a', '$fetch', 'cost', true), p('p-b', 'useFetch', 'held')],
    api: [p('a-hits', 'hits: 5', 'cost'), p('a-from3', 'browser $fetch', 'cost')],
    seen: [p('s-html', 'HTML 403 / 404', 'held'), p('s-pay', 'payload: 404', 'held')],
    out: upTo(6),
  },
  {
    title: 'useFetch reads the payload instead',
    caption:
      'useFetch finds its key in the payload and returns 404 without a request. That is the whole point of it: fetched on the server, reused in the browser.',
    line: at('const { data: b } = await useFetch(\'/api/price\')'),
    page: [p('p-a', '$fetch', 'cost'), p('p-b', 'useFetch', 'ok')],
    api: [p('a-hits', 'hits: 5', 'held')],
    seen: [p('s-pay', 'payload: 404', 'ok')],
    out: upTo(6),
  },
  {
    title: 'The two sides disagree',
    caption:
      'The server said 403, the browser computed 405. Vue patches the page to the browser’s value and, in a production build, prints just this one line. In development it names the node.',
    line: at('<p>{{ a.cents }} / {{ b?.cents }}</p>'),
    page: [p('p-a', '$fetch', 'cost', true), p('p-b', 'useFetch', 'ok')],
    api: [p('a-hits', 'hits: 5', 'held')],
    seen: [p('s-html', 'HTML 403 / 404', 'cost'), p('s-dom', 'DOM 405 / 404', 'cost', true)],
    out: upTo(7),
  },
  {
    title: 'The visitor sees a number change',
    caption:
      'The page shows 405 / 404: the first price flipped after load, and the API did the work twice. With slow APIs it is a visible flash and double the load.',
    line: at('console.log(\'browser shows\''),
    page: [p('p-a', '$fetch', 'cost'), p('p-b', 'useFetch', 'ok')],
    api: [p('a-hits', 'hits: 5', 'held')],
    seen: [p('s-dom', 'DOM 405 / 404', 'cost')],
    out: upTo(8),
  },
  {
    title: '$fetch is right in a click handler',
    caption:
      'A click runs only in the browser, once, when someone asks. There is nothing to reuse, so a plain $fetch is exactly right here: one request, hit 6.',
    line: at('const c = await $fetch(\'/api/price\')'),
    page: [p('p-a', '$fetch', 'held'), p('p-b', 'useFetch', 'held'), p('p-c', 'click: $fetch', 'ok')],
    api: [p('a-hits', 'hits: 6', 'ok'), p('a-from4', 'click (browser)', 'ok')],
    seen: [p('s-log', 'price now 406', 'ok')],
    out: OUT,
  },
]
