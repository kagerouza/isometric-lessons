import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/route-caching`): production
 * build, Node server, Nitro's default in-memory cache (the checker filters its Windows cache-driver warning). Output copied
 * verbatim; identical over three runs. The driver (run.js) requests each page as different users by sending a different
 * Cookie header.
 */
export const code = `// @file: nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/price': { cache: { maxAge: 60 } },
    '/account': { cache: { maxAge: 60 } },
    '/me': { cache: {
      maxAge: 60, varies: ['cookie'],
    } },
  },
})

// @file: app/pages/price.vue
<script setup lang="ts">
console.log('render price')
</script>
<template><p>Tea: 4.50 €</p></template>

// @file: app/pages/account.vue
<script setup lang="ts">
const user = useCookie('user')
console.log('render account for', user.value)
</script>
<template><p>Hi {{ user ?? 'guest' }}</p></template>

// @file: app/pages/me.vue
<script setup lang="ts">
const user = useCookie('user')
console.log('render me for', user.value)
</script>
<template><p>Hi {{ user ?? 'guest' }}</p></template>

// @file: run.js
const get = async (path, ...users) => {
  for (const who of users) {
    const res = await http(path, {
      headers: { cookie: \`user=\${who}\` },
    })
    const html = await res.text()
    const p = html.match(/<p>(.*?)<\\/p>/)[1]
    console.log(who, path, '→', p)
  }
}
await get('/price', 'ana', 'ben', 'cem')
await get('/account', 'ana', 'ben')
await get('/me', 'ana', 'ben', 'ana')`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the request or render in play now · held: a rule or cache entry at rest · ok: served
 * correctly, a render saved · cost: the wrong page for this visitor · idle: dropped or not used.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Who sent the requests. */
  requests: Plate[]
  /** Nitro's cache entries and the renders behind them. */
  cache: Plate[]
  /** What each visitor got. */
  served: Plate[]
}

const OUT = [
  'server · render price',
  'ana /price → Tea: 4.50 €',
  'ben /price → Tea: 4.50 €',
  'cem /price → Tea: 4.50 €',
  'server · render account for undefined',
  'ana /account → Hi guest',
  'ben /account → Hi guest',
  'server · render me for ana',
  'ana /me → Hi ana',
  'server · render me for ben',
  'ben /me → Hi ben',
  'ana /me → Hi ana',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
const rules = [p('k-price', '/price 60 s'), p('k-account', '/account 60 s'), p('k-me', '/me +cookie')]
const priceServed = [p('s-ana', 'ana: 4.50 €', 'ok'), p('s-ben', 'ben: 4.50 €', 'ok'), p('s-cem', 'cem: 4.50 €', 'ok')]
const accountServed = (alert = false) => [
  p('s-ana', 'ana: Hi guest', 'cost', alert),
  p('s-ben', 'ben: Hi guest', 'cost', alert),
]

export const steps: Step[] = [
  {
    title: 'A rule turns caching on per route',
    caption:
      'routeRules in nuxt.config.ts give each path its own behaviour. cache: { maxAge: 60 } tells Nitro to keep the rendered response for 60 seconds and serve it to every request in that time.',
    line: at("'/price': { cache: { maxAge: 60 } },"),
    requests: [],
    cache: rules,
    served: [],
    out: [],
  },
  {
    title: 'Each visitor sends their cookie',
    caption:
      'The driver plays three users: every request carries a Cookie header, user=ana, user=ben, user=cem, like a logged-in browser would.',
    line: at('headers: { cookie: `user=${who}` },'),
    requests: [p('r-ana', 'ana', 'focus'), p('r-ben', 'ben', 'focus'), p('r-cem', 'cem', 'focus')],
    cache: rules,
    served: [],
    out: [],
  },
  {
    title: 'The first request renders, the rest are copies',
    caption:
      'render price prints once for three visitors. Ana’s request rendered the page and filled the cache; Ben and Cem got the stored HTML without Vue running at all.',
    line: at("await get('/price', 'ana', 'ben', 'cem')"),
    requests: [p('r-ana', 'ana', 'ok'), p('r-ben', 'ben', 'ok'), p('r-cem', 'cem', 'ok')],
    cache: [p('k-price', 'price ×1 render', 'ok'), p('k-account', '/account 60 s'), p('k-me', '/me +cookie')],
    served: priceServed,
    out: upTo(4),
  },
  {
    title: 'That is right for a public page',
    caption:
      'The price is the same for everyone, so one render serving many visitors is the whole point: less work, faster responses, same answer.',
    line: at("<template><p>Tea: 4.50 €</p></template>"),
    requests: [p('r-ana', 'ana', 'ok'), p('r-ben', 'ben', 'ok'), p('r-cem', 'cem', 'ok')],
    cache: [p('k-price', 'price ×1 render', 'ok'), p('k-account', '/account 60 s'), p('k-me', '/me +cookie')],
    served: priceServed,
    out: upTo(4),
  },
  {
    title: 'The account page reads the cookie',
    caption:
      'account.vue greets whoever useCookie(\'user\') names. It depends on the request, so the same rule now means something else.',
    line: at("console.log('render account for', user.value)"),
    requests: [p('r-ana', 'ana', 'focus')],
    cache: [p('k-price', '/price', 'idle'), p('k-account', '/account 60 s', 'focus'), p('k-me', '/me +cookie')],
    served: [],
    out: upTo(4),
  },
  {
    title: 'The cached render never sees the cookie',
    caption:
      'render account for undefined: Nitro hands the cached handler a copy of the request that keeps only the headers listed in varies. Cookie isn’t listed, so the page renders as a guest.',
    line: at("'/account': { cache: { maxAge: 60 } },"),
    requests: [p('r-ana', 'ana', 'focus')],
    cache: [p('k-price', '/price', 'idle'), p('k-account', 'no cookie', 'cost', true), p('k-me', '/me +cookie')],
    served: [],
    out: upTo(5),
  },
  {
    title: 'Everyone gets the guest page',
    caption:
      'Ana and Ben are both logged in and both see Hi guest, from one cached render. Here it’s a wrong greeting; on a page that renders from a session it can be a missing cart or a wrong price.',
    line: at("await get('/account', 'ana', 'ben')"),
    requests: [p('r-ana', 'ana', 'cost'), p('r-ben', 'ben', 'cost')],
    cache: [p('k-price', '/price', 'idle'), p('k-account', 'guest ×1 render', 'cost')],
    served: accountServed(true),
    out: upTo(7),
  },
  {
    title: 'varies puts the cookie in the key',
    caption:
      'The /me rule adds varies: [\'cookie\']. Nitro now passes the Cookie header through and adds its hash to the cache key, so each cookie gets its own entry.',
    line: at("maxAge: 60, varies: ['cookie'],"),
    requests: [],
    cache: [p('k-price', '/price', 'idle'), p('k-account', '/account', 'idle'), p('k-me', '/me +cookie', 'focus')],
    served: [],
    out: upTo(7),
  },
  {
    title: 'One entry per user',
    caption:
      'Ana’s and Ben’s first visits each render (render me for ana, for ben) and each sees their own name. Ana’s second visit prints no render: it came from her own entry.',
    line: at("await get('/me', 'ana', 'ben', 'ana')"),
    requests: [p('r-ana', 'ana', 'ok'), p('r-ben', 'ben', 'ok'), p('r-ana2', 'ana again', 'ok')],
    cache: [p('k-me-ana', 'me · ana', 'ok'), p('k-me-ben', 'me · ben', 'ok')],
    served: [p('s-ana', 'ana: Hi ana', 'ok'), p('s-ben', 'ben: Hi ben', 'ok'), p('s-ana2', 'ana: Hi ana', 'ok')],
    out: OUT,
  },
  {
    title: 'Cache what is the same for everyone',
    caption:
      'A per-user cache only pays off when a user reloads the same page within maxAge. For pages built from the session, the simpler fix is no cache rule at all; cache the public data they fetch instead.',
    line: at('routeRules: {'),
    requests: [],
    cache: [p('k-price', '/price 60 s', 'ok'), p('k-account', '/account', 'idle'), p('k-me', '/me +cookie', 'ok')],
    served: [],
    out: OUT,
  },
]
