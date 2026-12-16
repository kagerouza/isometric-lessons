import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/head-and-seo`): production
 * build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs. The listing
 * is app.vue, two pages and the driver (run.js) that reads the server HTML of both pages, then opens /jam in a browser.
 */
export const code = `// @file: app/app.vue
<script setup lang="ts">
useHead({ titleTemplate: (t) =>
  t ? \`\${t} · Shop\` : 'Shop' })
</script>
<template><NuxtPage /></template>

// @file: app/pages/tea.vue
<script setup lang="ts">
useSeoMeta({
  title: 'Green tea',
  description: 'Loose leaf, 100 g',
  ogImage: '/img/tea.png',
})
</script>
<template><h1>Green tea</h1></template>

// @file: app/pages/jam.vue
<script setup lang="ts">
onMounted(() => {
  useHead({ title: 'Plum jam' })
})
</script>
<template><h1>Plum jam</h1></template>

// @file: run.js
const pick = (html, re) =>
  html.match(re)?.[1] ?? 'none'
for (const path of ['/tea', '/jam']) {
  const html = await page(path)
  console.log(path, 'title:',
    pick(html, /<title>(.*?)</))
  console.log(path, 'og:image:',
    pick(html, /og:image" content="(.*?)"/))
}
const tab = await open('/jam')
const title = await tab.eval('document.title')
console.log('browser title:', title)`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the head call or request in play now · held: a call or tag at rest · ok: a tag in the
 * server HTML, seen without JavaScript · cost: missing from the server HTML, only set later · idle: not there.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The head calls in your app. */
  code: Plate[]
  /** The tags they produce. */
  head: Plate[]
  /** Who sees the tags: the server HTML (what a crawler reads), the browser. */
  seen: Plate[]
}

const OUT = [
  '/tea title: Green tea · Shop',
  '/tea og:image: /img/tea.png',
  '/jam title: Shop',
  '/jam og:image: none',
  'browser title: Plum jam · Shop',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const calls = (tpl: S = 'held', seo: S = 'held', mounted: S = 'held') => [
  p('c-tpl', 'titleTemplate', tpl),
  p('c-seo', 'useSeoMeta', seo),
  p('c-mounted', 'onMounted head', mounted),
]
const teaTags = (state: S = 'ok') => [
  p('h-title', 'Green tea·Shop', state),
  p('h-desc', 'description', state),
  p('h-og', 'og:image', state),
]

export const steps: Step[] = [
  {
    title: 'One template for every title',
    caption:
      'app.vue sets titleTemplate once. A page that sets a title gets “title · Shop”; a page that sets none gets just Shop.',
    line: at('useHead({ titleTemplate'),
    code: calls('focus'),
    head: [p('h-title', 'Shop', 'held')],
    seen: [],
    out: [],
  },
  {
    title: 'useSeoMeta in the page’s setup',
    caption:
      'The tea page calls useSeoMeta while its setup runs. On the server that is during the render, so the tags go into the HTML before it is sent.',
    line: at('useSeoMeta({'),
    code: calls('held', 'focus'),
    head: teaTags('focus'),
    seen: [],
    out: [],
  },
  {
    title: 'og:image is for link previews',
    caption:
      'Chat apps and social sites fetch the URL and read og: tags to draw a preview card. ogImage becomes <meta property="og:image">.',
    line: at('ogImage:'),
    code: calls('held', 'focus'),
    head: teaTags('focus'),
    seen: [],
    out: [],
  },
  {
    title: 'The server HTML has the title',
    caption:
      'Reading /tea’s HTML, with no JavaScript run, finds Green tea · Shop: the page’s title through the template. This is what a crawler indexes.',
    line: at("console.log(path, 'title:',"),
    code: calls('ok', 'ok'),
    head: teaTags(),
    seen: [p('s-html', 'server HTML', 'ok'), p('s-crawler', 'crawler', 'ok')],
    out: upTo(1),
  },
  {
    title: 'And the preview image',
    caption: 'The og:image tag is in the same HTML, so a link to /tea gets a card with its picture.',
    line: at("console.log(path, 'og:image:',"),
    code: calls('ok', 'ok'),
    head: teaTags(),
    seen: [p('s-html', 'server HTML', 'ok'), p('s-crawler', 'crawler', 'ok')],
    out: upTo(2),
  },
  {
    title: 'A title set in onMounted',
    caption:
      'The jam page sets its title inside onMounted. Mounting happens only in the browser, after hydration. The server never runs it.',
    line: at('onMounted(() => {'),
    code: calls('held', 'held', 'focus'),
    head: [p('h-title', 'Shop', 'held')],
    seen: [],
    out: upTo(2),
  },
  {
    title: 'The crawler sees the default',
    caption:
      'The server HTML for /jam has just Shop and no og:image. A crawler or a preview bot reads that and stops: the page is listed as Shop, with no picture.',
    line: at('const html = await page(path)'),
    code: calls('held', 'held', 'cost'),
    head: [p('h-title', 'Shop', 'cost'), p('h-og', 'og:image', 'idle')],
    seen: [p('s-html', 'server HTML', 'cost', true), p('s-crawler', 'crawler', 'cost')],
    out: upTo(4),
  },
  {
    title: 'The browser fixes it, too late',
    caption:
      'In a real browser the page mounts and the tab says Plum jam · Shop. A person sees the right title; anything that reads the HTML without running JavaScript doesn’t.',
    line: at("const tab = await open('/jam')"),
    code: calls('held', 'held', 'ok'),
    head: [p('h-title', 'Plum jam · Shop', 'ok')],
    seen: [p('s-html', 'server HTML', 'cost'), p('s-browser', 'browser', 'ok')],
    out: OUT,
  },
  {
    title: 'Set head tags in setup, not later',
    caption:
      'The fix is moving useHead out of onMounted to the top of setup. If the title depends on data, fetch it with useFetch so it exists on the server too.',
    line: at("useHead({ title: 'Plum jam' })"),
    code: calls('ok', 'ok', 'focus'),
    head: [p('h-title', 'Plum jam · Shop', 'ok')],
    seen: [p('s-html', 'server HTML', 'ok'), p('s-browser', 'browser', 'ok')],
    out: OUT,
  },
]
