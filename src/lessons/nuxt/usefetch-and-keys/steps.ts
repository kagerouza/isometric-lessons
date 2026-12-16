import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/usefetch-and-keys`):
 * production build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs.
 * jam and egg share the key price on purpose: the third call re-runs the first one’s request, so egg is never fetched.
 * Every API hit prints a server line, so the absence of a fourth hit after the browser line is the proof of no refetch.
 */
export const code = `// @file: server/api/price.ts
let hits = 0
export default defineEventHandler((event) => {
  const { item } = getQuery(event)
  console.log('api hit', ++hits, item)
  const cents = item === 'tea' ? 450 : 900
  return { item, cents }
})

// @file: app/pages/index.vue
<script setup lang="ts">
const { data: tea } = await useFetch('/api/price', {
  query: { item: 'tea' },
})
const { data: jam } = await useFetch('/api/price', {
  query: { item: 'jam' }, key: 'price',
})
const { data: egg } = await useFetch('/api/price', {
  query: { item: 'egg' }, key: 'price',
})
console.log('setup:', tea.value?.cents,
  jam.value?.item, egg.value?.item)
</script>
<template><p>{{ egg?.item }}</p></template>

// @file: run.js
const tab = await open('/')
console.log('egg shows:', await tab.html('p'))
const raw = await tab.eval(
  "document.querySelector('#__NUXT_DATA__')" +
  '.textContent')
const tea = raw.includes('"tea"')
console.log('tea in payload:', tea)`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the call or key in play now · held: data at rest, in the payload · ok: fetched once and reused ·
 * cost: the wrong data, a shared key · idle: not involved.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The useFetch calls in the page’s setup. */
  calls: Plate[]
  /** Nuxt’s data entries, one per key, sent in the payload. */
  keys: Plate[]
  /** API hits and what each side ended up with. */
  result: Plate[]
}

const OUT = [
  'server · api hit 1 tea',
  'server · api hit 2 jam',
  'server · api hit 3 jam',
  'server · setup: 450 jam jam',
  'browser · setup: 450 jam jam',
  'egg shows: jam',
  'tea in payload: true',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })

export const steps: Step[] = [
  {
    title: 'An API that counts its calls',
    caption:
      'The price route logs every call with a running count. Each server · api hit line is one real request to it, so the console shows exactly how often the page fetched.',
    line: at('console.log(\'api hit\''),
    calls: [],
    keys: [],
    result: [p('r-api', '/api/price', 'held')],
    out: [],
  },
  {
    title: 'useFetch fetches during SSR',
    caption:
      'On the server, setup awaits useFetch and the API is called: hit 1, tea. With no key given, Nuxt makes one from the URL and the options, so this call gets its own entry.',
    line: at('const { data: tea } = await useFetch('),
    calls: [p('c-tea', 'useFetch tea', 'focus'), p('c-jam', 'useFetch jam', 'held'), p('c-egg', 'useFetch egg', 'held')],
    keys: [p('k-tea', 'auto key: tea', 'ok')],
    result: [p('r-hit1', 'hit 1 tea', 'ok')],
    out: upTo(1),
  },
  {
    title: 'An explicit key',
    caption:
      'The jam call sets key: price. The entry is now named by you, not by the request: anything else that uses price is the same data.',
    line: at('query: { item: \'jam\' }, key: \'price\','),
    calls: [p('c-tea', 'useFetch tea', 'held'), p('c-jam', 'useFetch jam', 'focus'), p('c-egg', 'useFetch egg', 'held')],
    keys: [p('k-tea', 'auto key: tea', 'held'), p('k-price', 'price: jam', 'ok')],
    result: [p('r-hit1', 'hit 1 tea', 'held'), p('r-hit2', 'hit 2 jam', 'ok')],
    out: upTo(2),
  },
  {
    title: 'Same key, different request',
    caption:
      'The egg call reuses key price. It joins the existing entry, whose request is still jam’s: hit 3 asks for jam again. Egg is never requested.',
    line: at('query: { item: \'egg\' }, key: \'price\','),
    calls: [p('c-tea', 'useFetch tea', 'held'), p('c-jam', 'useFetch jam', 'held'), p('c-egg', 'useFetch egg', 'focus', true)],
    keys: [p('k-tea', 'auto key: tea', 'held'), p('k-price', 'price: jam', 'cost', true)],
    result: [p('r-hit2', 'hit 2 jam', 'held'), p('r-hit3', 'hit 3 jam', 'cost', true)],
    out: upTo(3),
  },
  {
    title: 'Both refs point at one entry',
    caption:
      'The server’s setup logs tea’s cents and the two items: jam and jam. jam and egg are the same data, because they are the same key.',
    line: at('console.log(\'setup:\''),
    calls: [p('c-tea', 'useFetch tea', 'held'), p('c-jam', 'useFetch jam', 'held'), p('c-egg', 'useFetch egg', 'cost')],
    keys: [p('k-tea', 'auto key: tea', 'held'), p('k-price', 'price: jam', 'cost')],
    result: [p('r-server', 'server: jam jam', 'cost')],
    out: upTo(4),
  },
  {
    title: 'The browser reads the payload',
    caption:
      'Opening the page runs setup again in the browser. Each useFetch finds its key in the payload and takes the data from there: no fourth api hit, the API was called only during SSR.',
    line: at('const tab = await open(\'/\')'),
    calls: [p('c-tea', 'useFetch tea', 'ok'), p('c-jam', 'useFetch jam', 'ok'), p('c-egg', 'useFetch egg', 'cost')],
    keys: [p('k-tea', 'auto key: tea', 'ok'), p('k-price', 'price: jam', 'cost')],
    result: [p('r-server', 'server: jam jam', 'cost'), p('r-browser', 'browser: no hit', 'ok')],
    out: upTo(5),
  },
  {
    title: 'The page shows the wrong item',
    caption:
      'The paragraph meant to show egg shows jam. Nothing failed and nothing warned: a shared key quietly gives two calls one result.',
    line: at('<template><p>{{ egg?.item }}</p></template>'),
    calls: [p('c-tea', 'useFetch tea', 'held'), p('c-jam', 'useFetch jam', 'held'), p('c-egg', 'useFetch egg', 'cost', true)],
    keys: [p('k-price', 'price: jam', 'cost')],
    result: [p('r-egg', 'egg shows: jam', 'cost', true)],
    out: upTo(6),
  },
  {
    title: 'Results ride in the HTML',
    caption:
      'The payload script in the page holds every useFetch result, keyed. That is what lets the browser skip the request, and why anything the API returned is visible in the page source.',
    line: at('"document.querySelector(\'#__NUXT_DATA__\')"'),
    calls: [p('c-tea', 'useFetch tea', 'held'), p('c-jam', 'useFetch jam', 'held'), p('c-egg', 'useFetch egg', 'held')],
    keys: [p('k-tea', 'auto key: tea', 'held'), p('k-price', 'price: jam', 'held')],
    result: [p('r-payload', 'tea in payload', 'ok')],
    out: OUT,
  },
  {
    title: 'One key, one piece of data',
    caption:
      'Let Nuxt make the key, or make yours unique per request (include the id or query in it). Three calls cost three API hits, all on the server, none in the browser.',
    line: at('console.log(\'tea in payload:\', tea)'),
    calls: [p('c-tea', 'useFetch tea', 'ok'), p('c-jam', 'useFetch jam', 'ok'), p('c-egg', 'useFetch egg', 'cost')],
    keys: [p('k-tea', 'auto key: tea', 'ok'), p('k-price', 'price: jam', 'cost')],
    result: [p('r-hits', '3 hits, all SSR', 'ok'), p('r-egg', 'egg shows: jam', 'cost'), p('r-payload', 'tea in payload', 'ok')],
    out: OUT,
  },
]
