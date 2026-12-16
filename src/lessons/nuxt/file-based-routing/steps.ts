import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/file-based-routing`):
 * production build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs.
 * The listing is four page files and the driver (run.js) that requests pages and clicks a link.
 */
export const code = `// @file: app/pages/index.vue
<script setup lang="ts">
for (const r of useRouter().getRoutes())
  console.log(r.path.padEnd(18), r.name)
</script>
<template><h1>Home</h1></template>

// @file: app/pages/users.vue
<template>
  <section>Users: <NuxtPage />
    <NuxtLink to="/users/8">next</NuxtLink>
  </section>
</template>

// @file: app/pages/users/[id].vue
<script setup lang="ts">
const id = useRoute().params.id
console.log('render user', id)
</script>
<template><b>user {{ id }}</b></template>

// @file: app/pages/[...slug].vue
<script setup lang="ts">
const parts = useRoute().params.slug as string[]
</script>
<template><i>{{ parts.join(' + ') }}</i></template>

// @file: run.js
const show = async (path) => {
  const html = await page(path)
  const m = html.match(/<(h1|b|i)>.*?<\\/\\1>/)
  console.log(path, '→', m?.[0] ?? 'no child page')
}
await show('/')
await show('/users/7')
await show('/users')
await show('/blog/2024/hi')
const tab = await open('/users/7')
await tab.click('a')
console.log(await tab.url(), await tab.html('b'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the file, route or render in play now · held: a file or route at rest · ok: matched,
 * rendered · cost: rendered a second time, in the browser · idle: no match, not used.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The files in app/pages. */
  files: Plate[]
  /** The route table Nuxt generated, in the router's order. */
  routes: Plate[]
  /** Where the page rendered and what came out. */
  result: Plate[]
}

const OUT = [
  'server · /users/:id()       users-id',
  'server · /users             users',
  'server · /                  index',
  'server · /:slug(.*)*        slug',
  '/ → <h1>Home</h1>',
  'server · render user 7',
  '/users/7 → <b>user 7</b>',
  '/users → no child page',
  '/blog/2024/hi → <i>blog + 2024 + hi</i>',
  'server · render user 7',
  'browser · render user 7',
  'browser · render user 8',
  '/users/8 user 8',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const files = (index: S = 'held', users: S = 'held', id: S = 'held', slug: S = 'held') => [
  p('f-index', 'index.vue', index),
  p('f-users', 'users.vue', users),
  p('f-id', 'users/[id].vue', id),
  p('f-slug', '[...slug].vue', slug),
]
const routes = (id: S = 'held', users: S = 'held', home: S = 'held', slug: S = 'held') => [
  p('r-id', '/users/:id', id),
  p('r-users', '/users', users),
  p('r-home', '/', home),
  p('r-slug', '/:slug(.*)*', slug),
]

export const steps: Step[] = [
  {
    title: 'Every file in pages/ is a route',
    caption:
      'There is no router file. At build time Nuxt reads app/pages and writes the route table: index.vue is /, users.vue is /users, a [id] in a name is a parameter.',
    line: at('// @file: app/pages/index.vue'),
    files: files('focus', 'focus', 'focus', 'focus'),
    routes: [],
    result: [],
    out: [],
  },
  {
    title: 'The table, as the router sees it',
    caption:
      'Asking the router for its routes on the server prints the table. Nuxt named each route after its file: users-id, users, index, slug. The order is not the folder order.',
    line: at('console.log(r.path'),
    files: files(),
    routes: routes('focus', 'focus', 'focus', 'focus'),
    result: [],
    out: upTo(4),
  },
  {
    title: 'The router ranks routes by how specific they are',
    caption:
      'Static parts beat parameters, and a catch-all comes last, whatever the file names. That is why [...slug].vue never swallows /users: it only gets what nothing else matched.',
    line: at("await show('/')"),
    files: files('ok'),
    routes: routes('held', 'held', 'ok'),
    result: [p('x-where', 'server', 'held'), p('x-html', '<h1>Home</h1>', 'ok')],
    out: upTo(5),
  },
  {
    title: '[id] becomes a parameter',
    caption:
      '/users/7 matches /users/:id. The page reads the value with useRoute().params.id, and its setup runs on the server: the log line is a server line.',
    line: at('const id = useRoute().params.id'),
    files: files('held', 'held', 'focus'),
    routes: routes('ok'),
    result: [p('x-where', 'server', 'held'), p('x-html', '<b>user 7</b>', 'ok')],
    out: upTo(7),
  },
  {
    title: 'A parent page wraps its child',
    caption:
      'Because users.vue and a users/ folder both exist, users.vue is the parent and [id].vue its child. The child renders where the parent puts <NuxtPage />.',
    line: at('<section>Users: <NuxtPage />'),
    files: files('held', 'focus', 'ok'),
    routes: routes('ok', 'ok'),
    result: [p('x-where', 'server', 'held'), p('x-html', '<b>user 7</b>', 'ok')],
    out: upTo(7),
  },
  {
    title: 'A parent alone renders an empty slot',
    caption:
      '/users matches the parent, but no child matches, so <NuxtPage /> renders nothing. Add users/index.vue if /users should show something there.',
    line: at("await show('/users')"),
    files: files('held', 'ok', 'idle'),
    routes: routes('idle', 'ok'),
    result: [p('x-where', 'server', 'held'), p('x-html', 'no child page', 'cost', true)],
    out: upTo(8),
  },
  {
    title: 'A catch-all collects the rest',
    caption:
      'Nothing else matches /blog/2024/hi, so [...slug].vue gets it, and params.slug is an array of the parts. It is also where a custom 404 page usually lives.',
    line: at('const parts = useRoute().params.slug'),
    files: files('held', 'held', 'held', 'ok'),
    routes: routes('idle', 'idle', 'idle', 'ok'),
    result: [p('x-where', 'server', 'held'), p('x-html', 'blog + 2024 + hi', 'ok')],
    out: upTo(9),
  },
  {
    title: 'In the browser, setup runs again',
    caption:
      'Opening /users/7 in a browser renders it on the server, then hydrates it: the same setup runs again in the browser, so render user 7 prints on both sides.',
    line: at("await open('/users/7')"),
    files: files('held', 'held', 'focus'),
    routes: routes('ok'),
    result: [p('x-where', 'server', 'held'), p('x-browser', 'browser', 'cost')],
    out: upTo(11),
  },
  {
    title: 'A link navigates without the server',
    caption:
      'After hydration the router lives in the browser. Clicking the NuxtLink to /users/8 renders the child there: render user 8 is a browser line, and the server logs nothing.',
    line: at("await tab.click('a')"),
    files: files('held', 'held', 'focus'),
    routes: routes('ok'),
    result: [p('x-browser', 'browser', 'ok'), p('x-html', '<b>user 8</b>', 'ok')],
    out: upTo(12),
  },
  {
    title: 'Same table on both sides',
    caption:
      'The URL is /users/8 and the page shows user 8. The server and the browser use one route table, built from your files, so a link and a full page load land on the same page.',
    line: at('console.log(await tab.url()'),
    files: files(),
    routes: routes('ok'),
    result: [p('x-browser', 'browser', 'ok'), p('x-html', '<b>user 8</b>', 'ok')],
    out: OUT,
  },
]
