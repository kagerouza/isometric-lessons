import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/errors`): production build,
 * Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs. The driver asks
 * for text/html: without that Accept header Nuxt answers an error with JSON instead of the error page.
 */
export const code = `// @file: server/api/user.ts
export default defineEventHandler(() => {
  throw createError({
    statusCode: 503, statusMessage: 'DB down' })
})

// @file: app/pages/post/[id].vue
<script setup lang="ts">
const id = useRoute().params.id
if (id === 'x') throw new Error('pg: bad password')
if (id !== '1') throw createError({
  statusCode: 404, statusMessage: 'No post ' + id })
const { error } = await useFetch('/api/user')
const fail = () => showError({
  statusCode: 418, statusMessage: 'Teapot' })
</script>
<template>
  <p v-if="error">user: {{ error.statusCode }}</p>
  <button @click="fail">break</button>
</template>

// @file: app/error.vue
<script setup lang="ts">
defineProps(['error'])
const back = () =>
  clearError({ redirect: '/post/1' })
</script>
<template>
  <h1>{{ error.statusCode }}
    {{ error.statusMessage }}</h1>
  <button @click="back">back</button>
</template>

// @file: run.js
const html = { headers: { accept: 'text/html' } }
for (const p of ['/post/1', '/post/9', '/post/x']) {
  const r = await http(p, html)
  const t = (await r.text()).match(/<(p|h1)>(.*?)</)
  console.log(p, r.status, t[2])
}
const tab = await open('/post/1')
await tab.click('button')
console.log('browser shows', await tab.text('h1'))
await tab.click('button')
console.log(await tab.url(), await tab.text('p'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the throw or request in play now · held: at rest · ok: handled, rendered as meant, the
 * fix · cost: an error, a failed request, details kept off the page · idle: not reached.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Where it throws: the API route, the page, a click. */
  code: Plate[]
  /** The error object: its status and message, and who catches it. */
  error: Plate[]
  /** The status code and what the visitor sees. */
  seen: Plate[]
}

const OUT = [
  '/post/1 200 user: 503',
  '/post/9 404 404 No post 9',
  'server · [request error] [unhandled] [GET] http://127.0.0.1:<port>/post/x',
  'server ·  H3Error: pg: bad password',
  'server ·     ... 8 lines matching cause stack trace ...',
  'server ·   cause: Error: pg: bad password',
  'server ·   statusCode: 500,',
  'server ·   fatal: false,',
  'server ·   unhandled: true,',
  'server ·   statusMessage: undefined,',
  'server ·   data: undefined',
  'server · }',
  '/post/x 500 500 Server Error',
  'browser shows 418 Teapot',
  '/post/1 user: 503',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })

export const steps: Step[] = [
  {
    title: 'An API route that fails',
    caption:
      'createError builds an error with a status code and a message. Thrown in a server route, it becomes the response: status 503, body { statusMessage: "DB down" }.',
    line: at('statusCode: 503'),
    code: [p('c-api', 'api/user.ts', 'focus')],
    error: [p('e-503', '503 DB down', 'cost')],
    seen: [],
    out: [],
  },
  {
    title: 'useFetch catches it',
    caption:
      'The page fetches /api/user. The 503 doesn’t throw in setup: useFetch puts it in error and the page carries on. The page itself answers 200.',
    line: at('const { error } = await useFetch'),
    code: [p('c-page', 'post/[id].vue', 'focus')],
    error: [p('e-503', 'error.value 503', 'held')],
    seen: [p('s-1', '/post/1 · 200', 'ok')],
    out: upTo(1),
  },
  {
    title: 'So you render it',
    caption:
      'A failed fetch is data the page has to show. Here it prints user: 503. Forget the v-if and the page renders as if nothing happened, with empty data.',
    line: at('<p v-if="error">'),
    code: [p('c-page', 'post/[id].vue', 'held'), p('c-tpl', 'v-if="error"', 'ok')],
    error: [p('e-503', 'error.value 503', 'held')],
    seen: [p('s-1', 'user: 503', 'ok')],
    out: upTo(1),
  },
  {
    title: 'Throwing in setup stops the page',
    caption:
      'For /post/9 setup throws createError with 404. Nuxt drops the page and renders app/error.vue instead, and the response status is the error’s: 404.',
    line: at('statusCode: 404, statusMessage'),
    code: [p('c-page', 'post/[id].vue', 'cost', true)],
    error: [p('e-404', '404 No post 9', 'focus')],
    seen: [p('s-9', '/post/9 · 404', 'ok')],
    out: upTo(2),
  },
  {
    title: 'error.vue gets the error as a prop',
    caption:
      'app/error.vue replaces the whole app, layouts included. Its error prop has statusCode and statusMessage, so it shows 404 No post 9. A crawler sees a real 404.',
    line: at('<h1>{{ error.statusCode }}'),
    code: [p('c-err', 'error.vue', 'focus')],
    error: [p('e-404', '404 No post 9', 'held')],
    seen: [p('s-9', '404 No post 9', 'ok')],
    out: upTo(2),
  },
  {
    title: 'An error you didn’t plan for',
    caption:
      'For /post/x setup throws a plain Error with a database detail in it. Nuxt logs the whole thing on the server, with the message and the cause.',
    line: at('throw new Error(\'pg: bad password\')'),
    code: [p('c-page', 'post/[id].vue', 'cost', true)],
    error: [p('e-500', 'Error → 500', 'cost'), p('e-log', 'server log', 'held')],
    seen: [],
    out: upTo(12),
  },
  {
    title: 'The visitor gets 500 Server Error',
    caption:
      'The response is a 500 and error.vue shows only Server Error: an unhandled error’s message stays on the server. createError’s message, by contrast, is sent as is.',
    line: at('console.log(p, r.status, t[2])'),
    code: [p('c-err', 'error.vue', 'held')],
    error: [p('e-500', '500', 'held'), p('e-msg', 'message hidden', 'ok')],
    seen: [p('s-x', 'Server Error', 'ok')],
    out: upTo(13),
  },
  {
    title: 'showError in the browser',
    caption:
      'After hydration, the break button calls showError. It sets the app’s error, and error.vue takes over the page in place: 418 Teapot, without a page load.',
    line: at('statusCode: 418, statusMessage: \'Teapot\' })'),
    code: [p('c-btn', 'click: fail', 'focus')],
    error: [p('e-418', '418 Teapot', 'focus')],
    seen: [p('s-418', '418 Teapot', 'ok')],
    out: upTo(14),
  },
  {
    title: 'clearError puts the app back',
    caption:
      'error.vue’s back button calls clearError with a redirect. The error is cleared, the router goes to /post/1, and the page renders again, fetch error and all.',
    line: at('clearError({ redirect: \'/post/1\' })'),
    code: [p('c-err', 'error.vue', 'focus')],
    error: [p('e-418', 'cleared', 'idle')],
    seen: [p('s-1', 'user: 503', 'ok')],
    out: OUT,
  },
]
