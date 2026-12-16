import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/middleware`): production
 * build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs. The
 * /favicon.ico line is Edge asking for an icon; it goes through server middleware like any request.
 */
export const code = `// @file: server/middleware/log.ts
export default defineEventHandler((e) => {
  console.log('nitro', e.path)
})

// @file: app/middleware/track.global.ts
export default defineNuxtRouteMiddleware((to) => {
  console.log('global', to.path)
})

// @file: app/middleware/auth.ts
export default defineNuxtRouteMiddleware(() => {
  if (useCookie('user').value) return
  console.log('auth: no user')
  return navigateTo('/login')
})

// @file: app/pages/account.vue
<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
</script>
<template><p>account</p></template>

// @file: app/pages/login.vue
<template>
  <NuxtLink to="/account">account</NuxtLink>
</template>

// @file: server/api/ping.ts
export default defineEventHandler(() => 'pong')

// @file: run.js
const r = await http('/account')
console.log(r.status, r.headers.get('location'))
const ok = { headers: { cookie: 'user=ana' } }
console.log((await http('/account', ok)).status)
await http('/api/ping')
const tab = await open('/login')
await tab.click('a')
console.log('browser at', await tab.url())`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the request or middleware running now · held: at rest · ok: let through, rendered, the
 * fix · cost: redirected or refused · idle: skipped, not run.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The request or navigation, and where it runs. */
  req: Plate[]
  /** Middleware in the order it runs: server, global, named. */
  chain: Plate[]
  /** The status, the redirect, the page reached. */
  seen: Plate[]
}

const OUT = [
  'server · nitro /account',
  'server · global /account',
  'server · auth: no user',
  'server · global /login',
  '302 /login',
  'server · nitro /account',
  'server · global /account',
  '200',
  'server · nitro /api/ping',
  'server · nitro /login',
  'server · global /login',
  'server · nitro /favicon.ico',
  'browser · global /login',
  'browser · global /account',
  'browser · auth: no user',
  'browser at /login',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })

export const steps: Step[] = [
  {
    title: 'Server middleware runs on every request',
    caption:
      'A file in server/middleware runs before anything else in Nitro, for every request. GET /account arrives without a cookie: it logs nitro /account and lets it through.',
    line: at('console.log(\'nitro\', e.path)'),
    req: [p('q-acc', 'GET /account', 'focus')],
    chain: [p('m-nitro', 'server/log', 'focus')],
    seen: [],
    out: upTo(1),
  },
  {
    title: 'A .global route middleware runs on every route',
    caption:
      'Route middleware runs before a page renders. The .global suffix makes it run on every navigation, the first one on the server included.',
    line: at('console.log(\'global\', to.path)'),
    req: [p('q-acc', 'GET /account', 'held')],
    chain: [p('m-nitro', 'server/log', 'ok'), p('m-global', 'track.global', 'focus')],
    seen: [],
    out: upTo(2),
  },
  {
    title: 'A named one runs where a page asks for it',
    caption:
      'auth.ts has no suffix, so it runs only on pages that list it in definePageMeta. account.vue does, so auth runs next.',
    line: at('definePageMeta({ middleware: \'auth\' })'),
    req: [p('q-acc', 'GET /account', 'held')],
    chain: [p('m-nitro', 'server/log', 'ok'), p('m-global', 'track.global', 'ok'), p('m-auth', 'auth', 'focus')],
    seen: [],
    out: upTo(2),
  },
  {
    title: 'No cookie: navigateTo',
    caption:
      'useCookie reads the request’s cookie on the server. There is none, so auth returns navigateTo(\'/login\'). The page itself never renders.',
    line: at('return navigateTo(\'/login\')'),
    req: [p('q-acc', 'GET /account', 'held')],
    chain: [p('m-auth', 'auth', 'cost', true)],
    seen: [p('r-nav', '→ /login', 'focus')],
    out: upTo(3),
  },
  {
    title: 'On the server, a redirect is a 302',
    caption:
      'The router resolves /login (the global middleware runs for it), then Nuxt answers with 302 and Location: /login. The browser makes a new request for it.',
    line: at('console.log(r.status, r.headers.get(\'location\'))'),
    req: [p('q-acc', 'GET /account', 'held')],
    chain: [p('m-global', 'track.global', 'ok'), p('m-auth', 'auth', 'cost')],
    seen: [p('r-302', '302 → /login', 'cost')],
    out: upTo(5),
  },
  {
    title: 'With a cookie, the page renders',
    caption:
      'The same request with user=ana: server middleware, global, then auth returns nothing, so the navigation goes on. Status 200.',
    line: at('console.log((await http(\'/account\', ok)).status)'),
    req: [p('q-acc2', 'GET + cookie', 'focus')],
    chain: [p('m-nitro', 'server/log', 'ok'), p('m-global', 'track.global', 'ok'), p('m-auth', 'auth', 'ok')],
    seen: [p('r-200', '200 account', 'ok')],
    out: upTo(8),
  },
  {
    title: 'API routes skip route middleware',
    caption:
      'GET /api/ping logs only nitro /api/ping. Route middleware guards pages, not server routes: an API needs its own check, in server middleware or the handler.',
    line: at('await http(\'/api/ping\')'),
    req: [p('q-ping', 'GET /api/ping', 'focus')],
    chain: [p('m-nitro', 'server/log', 'ok'), p('m-global', 'track.global', 'idle'), p('m-auth', 'auth', 'idle')],
    seen: [p('r-pong', '200 pong', 'ok')],
    out: upTo(9),
  },
  {
    title: 'A real browser: global runs twice',
    caption:
      'Edge opens /login. The server runs nitro and global for the page, then nitro again for /favicon.ico. Hydration runs the global middleware once more, in the browser.',
    line: at('const tab = await open(\'/login\')'),
    req: [p('q-login', 'open /login', 'focus')],
    chain: [p('m-nitro', 'server/log', 'ok'), p('m-global', 'global ×2', 'focus')],
    seen: [p('r-login', 'login page', 'ok')],
    out: upTo(13),
  },
  {
    title: 'Navigation in the browser: no server',
    caption:
      'Clicking the link to /account navigates in the browser. Global and auth run there, with no request and no nitro line. The cookie isn’t set here either.',
    line: at('await tab.click(\'a\')'),
    req: [p('q-click', 'click /account', 'focus')],
    chain: [p('m-nitro', 'server/log', 'idle'), p('m-global', 'track.global', 'ok'), p('m-auth', 'auth', 'cost', true)],
    seen: [p('r-nav', '→ /login', 'focus')],
    out: upTo(15),
  },
  {
    title: 'Redirected to where it already is',
    caption:
      'auth redirects to /login, the page the browser is already on, so the router stays put without running middleware again. The browser is at /login.',
    line: at('console.log(\'browser at\''),
    req: [p('q-click', 'click /account', 'held')],
    chain: [p('m-auth', 'auth', 'cost')],
    seen: [p('r-login', 'still /login', 'ok')],
    out: OUT,
  },
]
