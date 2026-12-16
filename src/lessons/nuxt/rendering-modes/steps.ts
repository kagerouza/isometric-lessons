import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/rendering-modes`):
 * production build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs.
 * The prerender of /about runs during the build, so its render line is not shown (only server lines at runtime are).
 * swr: 60 is plenty: the second request comes within the 60 s.
 */
export const code = `// @file: nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/about': { prerender: true },
    '/news': { swr: 60 },
    '/app': { ssr: false },
  },
})

// @file: app/pages/[name].vue
<script setup lang="ts">
const name = useRoute().params.name
if (import.meta.server) console.log('render', name)
</script>
<template><p>{{ name }} page</p></template>

// @file: run.js
const paths = ['/home', '/about', '/news', '/app']
for (const path of paths) {
  for (const n of [1, 2]) {
    const html = await page(path)
    const full = html.includes(' page</p>')
    const what = full ? 'content' : 'empty shell'
    console.log(path, n, what)
  }
}
const tab = await open('/app')
console.log(await tab.html('p'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the request or rule in play now · held: a rule at rest · ok: served as the rule says ·
 * cost: rendered on every request, or an empty shell · idle: not involved.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The request in flight. */
  request: Plate[]
  /** The rule that applies to each route. */
  rules: Plate[]
  /** Who produced the HTML, and what it held. */
  response: Plate[]
}

const OUT = [
  'build · prerender /about',
  'server · render home',
  '/home 1 content',
  'server · render home',
  '/home 2 content',
  '/about 1 content',
  '/about 2 content',
  'server · render news',
  '/news 1 content',
  '/news 2 content',
  '/app 1 empty shell',
  '/app 2 empty shell',
  'app page',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })

export const steps: Step[] = [
  {
    title: 'One config, a rule per route',
    caption:
      'routeRules in nuxt.config maps URL patterns to how they are rendered. Every page here is the same file, [name].vue; only the rule differs. Routes without a rule are rendered on the server per request.',
    line: at('routeRules: {'),
    request: [],
    rules: [p('m-home', 'others: SSR', 'focus'), p('m-about', 'about:prerender', 'focus'), p('m-news', 'news: swr 60', 'focus'), p('m-app', 'app: ssr false', 'focus')],
    response: [],
    out: [],
  },
  {
    title: 'prerender: rendered at build time',
    caption:
      'For /about the build itself requests the page and saves the HTML as a file. That is the build · prerender line. The server will never render /about again.',
    line: at('\'/about\': { prerender: true },'),
    request: [],
    rules: [p('m-home', 'others: SSR', 'held'), p('m-about', 'about:prerender', 'ok'), p('m-news', 'news: swr 60', 'held'), p('m-app', 'app: ssr false', 'held')],
    response: [p('r-file', 'about.html file', 'ok')],
    out: upTo(1),
  },
  {
    title: 'The default renders per request',
    caption:
      '/home has no rule, so the server runs the page’s setup and renders fresh HTML for the request. The server line render home is that work.',
    line: at('if (import.meta.server)'),
    request: [p('l-req', 'GET /home #1', 'focus')],
    rules: [p('m-home', 'others: SSR', 'ok'), p('m-about', 'about:prerender', 'held'), p('m-news', 'news: swr 60', 'held'), p('m-app', 'app: ssr false', 'held')],
    response: [p('r-render', 'server render', 'ok')],
    out: upTo(3),
  },
  {
    title: 'And again for the next one',
    caption:
      'The second request for /home renders again: same work, same HTML. Fine for pages that differ per user or change by the second; wasted for pages that don’t.',
    line: at('for (const n of [1, 2])'),
    request: [p('l-req', 'GET /home #2', 'focus')],
    rules: [p('m-home', 'others: SSR', 'ok'), p('m-about', 'about:prerender', 'held'), p('m-news', 'news: swr 60', 'held'), p('m-app', 'app: ssr false', 'held')],
    response: [p('r-render', 'server render', 'cost')],
    out: upTo(5),
  },
  {
    title: 'Prerendered pages are files',
    caption:
      'Both requests for /about get full content and print no render line: the server sends the file the build wrote. As fast as static hosting, and frozen until the next build.',
    line: at('const html = await page(path)'),
    request: [p('l-req', 'GET /about ×2', 'focus')],
    rules: [p('m-home', 'others: SSR', 'held'), p('m-about', 'about:prerender', 'ok'), p('m-news', 'news: swr 60', 'held'), p('m-app', 'app: ssr false', 'held')],
    response: [p('r-file', 'about.html file', 'ok')],
    out: upTo(7),
  },
  {
    title: 'swr: render once, then cache',
    caption:
      'swr: 60 renders /news on the first request and keeps the HTML. Within 60 seconds, later requests get the cached copy, and a stale copy is refreshed in the background.',
    line: at('\'/news\': { swr: 60 },'),
    request: [p('l-req', 'GET /news #1', 'focus')],
    rules: [p('m-home', 'others: SSR', 'held'), p('m-about', 'about:prerender', 'held'), p('m-news', 'news: swr 60', 'ok'), p('m-app', 'app: ssr false', 'held')],
    response: [p('r-render', 'server render', 'ok'), p('r-cache', 'cached', 'held')],
    out: upTo(9),
  },
  {
    title: 'The second request is a cache hit',
    caption:
      'The second /news request has content and no render line: it came from the cache. The page is as fresh as the cache allows, and the server did no work.',
    line: at('const full = html.includes'),
    request: [p('l-req', 'GET /news #2', 'focus')],
    rules: [p('m-home', 'others: SSR', 'held'), p('m-about', 'about:prerender', 'held'), p('m-news', 'news: swr 60', 'ok'), p('m-app', 'app: ssr false', 'held')],
    response: [p('r-cache', 'cache hit', 'ok')],
    out: upTo(10),
  },
  {
    title: 'ssr: false sends an empty shell',
    caption:
      '/app is rendered in the browser only. The server returns the app’s shell with no page content and no render line, so crawlers and link previews see nothing.',
    line: at('\'/app\': { ssr: false },'),
    request: [p('l-req', 'GET /app ×2', 'focus')],
    rules: [p('m-home', 'others: SSR', 'held'), p('m-about', 'about:prerender', 'held'), p('m-news', 'news: swr 60', 'held'), p('m-app', 'app: ssr false', 'ok')],
    response: [p('r-shell', 'empty shell', 'cost', true)],
    out: upTo(12),
  },
  {
    title: 'The browser renders it',
    caption:
      'Opening /app in a browser loads the JavaScript, which renders the page there. Content appears only after that, which suits dashboards behind a login, not landing pages.',
    line: at('const tab = await open(\'/app\')'),
    request: [p('l-req', 'open /app', 'focus')],
    rules: [p('m-home', 'others: SSR', 'held'), p('m-about', 'about:prerender', 'held'), p('m-news', 'news: swr 60', 'held'), p('m-app', 'app: ssr false', 'ok')],
    response: [p('r-shell', 'empty shell', 'held'), p('r-browser', 'browser render', 'ok')],
    out: upTo(12),
  },
  {
    title: 'Four modes, one app',
    caption:
      'The paragraph is there once the browser has rendered it. One app mixed four ways to make HTML: per request, at build time, cached, and in the browser, chosen per route.',
    line: at('console.log(await tab.html(\'p\'))'),
    request: [],
    rules: [p('m-home', 'others: SSR', 'ok'), p('m-about', 'about:prerender', 'ok'), p('m-news', 'news: swr 60', 'ok'), p('m-app', 'app: ssr false', 'ok')],
    response: [p('r-render', 'server render', 'ok'), p('r-file', 'about.html file', 'ok'), p('r-cache', 'cache hit', 'ok'), p('r-browser', 'browser render', 'ok')],
    out: OUT,
  },
]
