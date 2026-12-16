import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/deploying`): production
 * `nuxt build` with the default node-server preset, then `node .output/server/index.mjs` with the `// @env:` lines set
 * in its environment only (the build doesn't see them). Output copied verbatim; identical over three runs. The driver
 * (run.js) looks inside .output and prints facts that don't change between builds (names, yes/no), never sizes or
 * hashes, then requests both pages.
 */
export const code = `// @env: LABEL=from-start
// @env: NUXT_PUBLIC_SHOP=Tea House
// @file: nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      label: process.env.LABEL ?? 'unset',
      shop: 'dev shop',
    },
  },
  routeRules: { '/about': { prerender: true } },
})

// @file: app/pages/index.vue
<script setup lang="ts">
const { shop, label } = useRuntimeConfig().public
console.log('render /')
</script>
<template><p>{{ shop }} · {{ label }}</p></template>

// @file: app/pages/about.vue
<script setup lang="ts">
console.log('render /about')
</script>
<template><p>About us</p></template>

// @file: run.js
import * as fs from 'node:fs'
const out = new URL('./.output/', import.meta.url)
const file = (p) => new URL(p, out)
const has = (p) => fs.existsSync(file(p))
console.log('.output:', ...fs.readdirSync(out))
for (const p of [
  'server/index.mjs',
  'server/node_modules/vue',
  'public/about/index.html',
]) console.log(p, has(p))
const json = fs.readFileSync(file('nitro.json'))
console.log('preset:', JSON.parse(json).preset)
for (const path of ['/', '/about']) {
  const html = await page(path)
  const p = html.match(/<p>(.*?)<\\/p>/)[1]
  console.log(path, '→', p)
}`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the step in play now · held: a file or setting at rest · ok: in the build, read at
 * start, served as meant · cost: frozen at build when it should come from the start · idle: ignored.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your source: pages and config. */
  project: Plate[]
  /** What nuxt build wrote into .output. */
  output: Plate[]
  /** The started server: its environment and what it served. */
  running: Plate[]
}

const OUT = [
  'build · prerender /about',
  '.output: nitro.json public server',
  'server/index.mjs true',
  'server/node_modules/vue true',
  'public/about/index.html true',
  'preset: node-server',
  'server · render /',
  '/ → Tea House · unset',
  '/about → About us',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const project = (config: S = 'held', index: S = 'held', about: S = 'held') => [
  p('p-config', 'nuxt.config.ts', config),
  p('p-index', 'pages/index', index),
  p('p-about', 'pages/about', about),
]
const output = (server: S = 'ok', modules: S = 'ok', pub: S = 'ok') => [
  p('o-server', 'index.mjs', server),
  p('o-modules', 'node_modules', modules),
  p('o-about', 'about/index', pub),
]
const env = (state: S = 'held') => [p('e-shop', 'NUXT_…_SHOP', state), p('e-label', 'LABEL', 'idle')]

export const steps: Step[] = [
  {
    title: 'Config read at build time',
    caption:
      'nuxt.config.ts runs once, when nuxt build runs. process.env.LABEL is read then, on the build machine, and whatever it was is written into the build.',
    line: at("label: process.env.LABEL ?? 'unset',"),
    project: project('focus'),
    output: [],
    running: [],
    out: [],
  },
  {
    title: 'A route rule: prerender',
    caption:
      'prerender: true makes the build render /about itself and save the HTML as a file. The checker prints build · prerender /about as it happens.',
    line: at("routeRules: { '/about': { prerender: true } },"),
    project: project('held', 'held', 'focus'),
    output: [p('o-about', 'about/index', 'focus')],
    running: [],
    out: upTo(1),
  },
  {
    title: 'The build is one folder',
    caption:
      '.output holds three things: nitro.json (how it was built), public (files served as they are) and server (the app). Deploying means copying this folder.',
    line: at("console.log('.output:', ...fs.readdirSync(out))"),
    project: project(),
    output: [p('o-nitro', 'nitro.json'), p('o-public', 'public/'), p('o-serverdir', 'server/')],
    running: [],
    out: upTo(2),
  },
  {
    title: 'Its own node_modules',
    caption:
      'server/index.mjs is the entry, and server/node_modules holds the packages it imports, Vue included, traced and copied by the build. The project’s node_modules isn’t needed on the server.',
    line: at("'server/node_modules/vue',"),
    project: project('idle', 'idle', 'idle'),
    output: output('ok', 'focus', 'held'),
    running: [],
    out: upTo(5),
  },
  {
    title: 'The prerendered page is a file',
    caption:
      'public/about/index.html is plain HTML. Anything that serves files (the Node server, a CDN, nginx) can send it without running Vue.',
    line: at("'public/about/index.html',"),
    project: project(),
    output: output('held', 'held', 'focus'),
    running: [],
    out: upTo(6),
  },
  {
    title: 'The preset decided the shape',
    caption:
      'node-server is the default preset: a Node HTTP server you start with node .output/server/index.mjs. Other presets (vercel, netlify, cloudflare-pages, static) write .output in their platform’s shape.',
    line: at("console.log('preset:', JSON.parse(json).preset)"),
    project: project(),
    output: [p('o-nitro', 'node-server', 'focus'), ...output('held', 'held', 'held')],
    running: [],
    out: upTo(7),
  },
  {
    title: 'The server starts with its own env',
    caption:
      'The deploy starts the server with LABEL=from-start and NUXT_PUBLIC_SHOP=Tea House. PORT and HOST are read the same way, at start.',
    line: at('// @env: NUXT_PUBLIC_SHOP=Tea House'),
    project: project(),
    output: output('held', 'held', 'held'),
    running: env('focus'),
    out: upTo(7),
  },
  {
    title: 'NUXT_ variables win at start',
    caption:
      'Rendering / reads the runtime config. NUXT_PUBLIC_SHOP matches public.shop, so it replaces dev shop: Tea House. That’s how one build runs in staging and production.',
    line: at("const html = await page(path)"),
    project: project('held', 'focus'),
    output: output('focus', 'held', 'held'),
    running: [...env('ok'), p('r-index', 'Tea House', 'ok')],
    out: upTo(9),
  },
  {
    title: 'LABEL was frozen at build',
    caption:
      'label prints unset. It was evaluated when the build ran, where LABEL wasn’t set; setting LABEL at start changes nothing, because nobody reads it then.',
    line: at("label: process.env.LABEL ?? 'unset',"),
    project: project('cost'),
    output: output('held', 'held', 'held'),
    running: [p('e-shop', 'NUXT_…_SHOP', 'ok'), p('e-label', 'LABEL ignored', 'cost', true), p('r-index', 'unset', 'cost')],
    out: upTo(9),
  },
  {
    title: 'The file is served, nothing renders',
    caption:
      '/about returns About us with no render /about line: the server sent the file the build wrote. A prerendered page is the same for everyone until the next build.',
    line: at("for (const path of ['/', '/about']) {"),
    project: project('held', 'held', 'ok'),
    output: output('held', 'held', 'ok'),
    running: [p('r-index', 'Tea House', 'ok'), p('r-about', 'About us', 'ok')],
    out: OUT,
  },
]
