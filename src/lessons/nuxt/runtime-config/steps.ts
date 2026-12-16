import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/runtime-config`): production
 * build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs. The
 * `// @env:` lines set the server’s environment when it starts, after the build. The secret is fake (sk_live_42).
 */
export const code = `// @env: NUXT_API_SECRET=sk_live_42
// @env: NUXT_PUBLIC_SHOP=Tea Shop
// @env: BAKED=set at start
// @file: nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    apiSecret: '',
    baked: process.env.BAKED ?? 'unset at build',
    public: { shop: 'Dev Shop' },
  },
})

// @file: server/api/order.ts
export default defineEventHandler(() => {
  const c = useRuntimeConfig()
  console.log('api:', c.apiSecret, c.baked)
  return 'ok'
})

// @file: app/pages/index.vue
<script setup lang="ts">
const c = useRuntimeConfig()
console.log('page:', c.apiSecret, c.public.shop)
</script>
<template><p>{{ c.public.shop }}</p></template>

// @file: run.js
await http('/api/order')
const html = await page('/')
console.log('shop:', html.includes('Tea Shop'))
console.log('secret:', html.includes('sk_live'))
const tab = await open('/')`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the value being read now · held: config or env at rest · ok: a value read where it
 * belongs, the fix · cost: a value that stayed baked in, or would leak · idle: undefined, not there.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** nuxt.config.ts keys and the environment at start-up. */
  conf: Plate[]
  /** What useRuntimeConfig() returns where it is called. */
  runtime: Plate[]
  /** The API, the page on the server, the HTML, the browser. */
  seen: Plate[]
}

const OUT = [
  'server · api: sk_live_42 unset at build',
  'server · page: sk_live_42 Tea Shop',
  'shop: true',
  'secret: false',
  'server · page: sk_live_42 Tea Shop',
  'browser · page: undefined Tea Shop',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })

export const steps: Step[] = [
  {
    title: 'Keys declared in the config',
    caption:
      'runtimeConfig lists every setting the app reads, with a default. apiSecret is private; anything under public is meant for the browser too.',
    line: at('apiSecret: \'\','),
    conf: [p('k-sec', 'apiSecret: \'\'', 'focus'), p('k-shop', 'shop: Dev Shop', 'focus')],
    runtime: [],
    seen: [],
    out: [],
  },
  {
    title: 'The environment overrides them at start-up',
    caption:
      'The build is done; then the server starts with NUXT_API_SECRET and NUXT_PUBLIC_SHOP set. Nuxt maps each to its key (camelCase to SNAKE_CASE) and replaces the default.',
    line: at('// @env: NUXT_API_SECRET=sk_live_42'),
    conf: [p('k-sec', 'apiSecret: \'\'', 'held'), p('k-shop', 'shop: Dev Shop', 'held'), p('k-env1', 'env: secret', 'focus'), p('k-env2', 'env: shop', 'focus')],
    runtime: [p('r-sec', 'sk_live_42', 'ok'), p('r-shop', 'Tea Shop', 'ok')],
    seen: [],
    out: [],
  },
  {
    title: 'The API route reads the secret',
    caption:
      'useRuntimeConfig() in a server route returns the overridden values: sk_live_42. Same build, another environment, another value: nothing is rebuilt.',
    line: at('console.log(\'api:\''),
    conf: [p('k-env1', 'env: secret', 'held')],
    runtime: [p('r-sec', 'sk_live_42', 'focus'), p('r-baked', 'baked', 'cost')],
    seen: [p('s-api', 'api route', 'ok')],
    out: upTo(1),
  },
  {
    title: 'process.env in the config is read once, at build',
    caption:
      'baked comes from process.env.BAKED inside nuxt.config.ts. That file runs during the build, when BAKED wasn’t set. Setting it at start-up changes nothing: unset at build.',
    line: at('baked: process.env.BAKED'),
    conf: [p('k-baked', 'BAKED at start', 'cost', true)],
    runtime: [p('r-baked', 'unset at build', 'cost')],
    seen: [p('s-api', 'api route', 'held')],
    out: upTo(1),
  },
  {
    title: 'The page on the server sees everything',
    caption:
      'Rendering / runs setup on the server, where useRuntimeConfig() has the private keys too: sk_live_42 and Tea Shop. Server code may read the secret.',
    line: at('console.log(\'page:\''),
    conf: [],
    runtime: [p('r-sec', 'sk_live_42', 'held'), p('r-shop', 'Tea Shop', 'focus')],
    seen: [p('s-ssr', 'page (server)', 'ok')],
    out: upTo(2),
  },
  {
    title: 'Public keys travel in the HTML',
    caption:
      'The page needs public values in the browser, so Nuxt writes the public part of the config into the HTML. Tea Shop is in it, and so is anything else under public.',
    line: at('console.log(\'shop:\''),
    conf: [],
    runtime: [p('r-shop', 'Tea Shop', 'held')],
    seen: [p('s-html', 'HTML: Tea Shop', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Private keys don’t',
    caption:
      'The HTML has no sk_live in it. Only public goes to the browser; private keys stay in the server process.',
    line: at('console.log(\'secret:\''),
    conf: [],
    runtime: [p('r-sec', 'sk_live_42', 'held')],
    seen: [p('s-html', 'HTML: no secret', 'ok')],
    out: upTo(4),
  },
  {
    title: 'In the browser, the secret is undefined',
    caption:
      'Hydration runs setup again in the browser. useRuntimeConfig() there has only public: the secret is undefined, the shop is Tea Shop. Code that needs the secret belongs in server/.',
    line: at('const tab = await open(\'/\')'),
    conf: [],
    runtime: [p('r-sec', 'undefined', 'idle'), p('r-shop', 'Tea Shop', 'ok')],
    seen: [p('s-ssr', 'page (server)', 'held'), p('s-br', 'page (browser)', 'ok')],
    out: OUT,
  },
]
