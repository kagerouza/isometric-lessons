import { lazy } from 'react'
import type { LessonMeta, Track } from '../registry'

/*
 * Nuxt course. Lesson folders live in src/lessons/nuxt/<slug>/. A lesson is built once its line in `built` is
 * uncommented. Samples are built and served with real Nuxt 4.7 through scripts/check-nuxt.mjs (production build, Node
 * server, headless Edge for the browser side).
 */

export const nuxtTracks: Track[] = [
  {
    id: 'nuxt-build',
    course: 'nuxt',
    title: 'How Nuxt builds your app',
    blurb: 'Folders that become routes, imports you never wrote, rendering per route, state that crosses to the browser, and the server inside.',
    az: {
      title: 'Nuxt tətbiqini necə qurur',
      blurb: 'Route-a çevrilən qovluqlar, yazmadığın import-lar, route-a görə render, brauzerə keçən state və içəridəki server.',
    },
  },
  {
    id: 'nuxt-data',
    course: 'nuxt',
    title: 'Data',
    blurb: 'Fetching once instead of twice, keys, loading states, errors on each side, and config that must not reach the browser.',
    az: {
      title: 'Data',
      blurb: 'İki dəfə yox, bir dəfə fetch etmək, key-lər, yüklənmə vəziyyətləri, hər tərəfdə error-lar və brauzerə çatmamalı olan config.',
    },
  },
  {
    id: 'nuxt-ship',
    course: 'nuxt',
    title: 'Shipping it',
    blurb: 'Middleware and redirects, plugins, head tags for crawlers, caching routes safely, and what a deploy really runs.',
    az: {
      title: 'Yayımlamaq',
      blurb: 'Middleware və redirect-lər, plugin-lər, crawler-lər üçün head tag-ları, route-ları təhlükəsiz cache etmək və deploy-un əslində nəyi işlətdiyi.',
    },
  },
]

type Plan = Omit<LessonMeta, 'Component'>
const plan: Plan[] = [
  {
    slug: 'file-based-routing',
    title: 'File-based routing',
    summary: 'Your pages/ folder becomes a route table: [id] is a parameter, a folder with a page is a parent, [...slug] catches the rest.',
    track: 'nuxt-build',
    topic: 'Routing',
    minutes: 10,
    tone: 'stack',
    az: {
      title: 'Fayl əsaslı routing',
      summary: 'pages/ qovluğun route cədvəlinə çevrilir: [id] parametrdir, page-i olan qovluq parent-dir, [...slug] qalanını tutur.',
      topic: 'Routing',
    },
  },
  {
    slug: 'auto-imports',
    title: 'Auto-imports',
    summary: 'Components, composables and utils are imported for you. Two files that export the same name collide, and only one wins.',
    track: 'nuxt-build',
    topic: 'Build',
    minutes: 10,
    tone: 'macro',
    az: {
      title: 'Auto-import-lar',
      summary: 'Komponentlər, composable-lar və util-lər sənin yerinə import olunur. Eyni adı export edən iki fayl toqquşur və yalnız biri qalib gəlir.',
      topic: 'Build',
    },
  },
  {
    slug: 'rendering-modes',
    title: 'Rendering modes',
    summary: 'routeRules decide per route: render on every request, prerender at build time, serve stale while revalidating, or render in the browser only.',
    track: 'nuxt-build',
    topic: 'Rendering',
    minutes: 10,
    tone: 'micro',
    az: {
      title: 'Render rejimləri',
      summary: 'routeRules hər route üçün həll edir: hər request-də render, build zamanı prerender, köhnəni verib yeniləmə və ya yalnız brauzerdə render.',
      topic: 'Render',
    },
  },
  {
    slug: 'state-and-payload',
    title: 'State and the payload',
    summary: 'A module-level ref is shared by every request on the server. useState lives per request and travels to the browser in the payload.',
    track: 'nuxt-build',
    topic: 'State',
    minutes: 10,
    tone: 'webapi',
    az: {
      title: 'State və payload',
      summary: 'Module səviyyəsində ref server-də hər request tərəfindən paylaşılır. useState hər request-ə aiddir və payload-da brauzerə gedir.',
      topic: 'State',
    },
  },
  {
    slug: 'server-routes',
    title: 'Server routes',
    summary: 'Files in server/api become endpoints run by Nitro. They never ship to the browser, and the page can call them without a network hop.',
    track: 'nuxt-build',
    topic: 'Server',
    minutes: 10,
    tone: 'neutral',
    az: {
      title: 'Server route-ları',
      summary: 'server/api-dəki fayllar Nitro-nun işlətdiyi endpoint-lərə çevrilir. Onlar brauzerə getmir və səhifə onları şəbəkəyə çıxmadan çağıra bilir.',
      topic: 'Server',
    },
  },
  {
    slug: 'usefetch-and-keys',
    title: 'useFetch and keys',
    summary: 'useFetch runs on the server, puts the result in the payload, and the browser reuses it. Two calls with one key share one result.',
    track: 'nuxt-data',
    topic: 'Data fetching',
    minutes: 10,
    tone: 'stack',
    az: {
      title: 'useFetch və key-lər',
      summary: 'useFetch server-də işləyir, nəticəni payload-a qoyur, brauzer isə onu təkrar istifadə edir. Eyni key-li iki çağırış bir nəticəni paylaşır.',
      topic: 'Data fetching',
    },
  },
  {
    slug: 'fetch-in-setup',
    title: '$fetch in setup',
    summary: 'A bare $fetch in setup runs on the server and again in the browser: two requests, and the page can flash between two answers.',
    track: 'nuxt-data',
    topic: 'Data fetching',
    minutes: 10,
    tone: 'webapi',
    az: {
      title: 'Setup-da $fetch',
      summary: 'Setup-da adi $fetch server-də və yenidən brauzerdə işləyir: iki request, səhifə də iki cavab arasında yanıb-sönə bilər.',
      topic: 'Data fetching',
    },
  },
  {
    slug: 'loading-states',
    title: 'Loading states',
    summary: 'The server always waits for data. lazy lets a link change pages before it arrives, server: false moves the fetch to the browser, and refresh or a watched value fetches again.',
    track: 'nuxt-data',
    topic: 'Data fetching',
    minutes: 10,
    tone: 'macro',
    az: {
      title: 'Yüklənmə vəziyyətləri',
      summary: 'Server həmişə data-nı gözləyir. lazy link-ə data gəlməzdən əvvəl səhifəni dəyişməyə imkan verir, server: false fetch-i brauzerə köçürür, refresh və ya izlənən dəyər isə yenidən fetch edir.',
      topic: 'Data fetching',
    },
  },
  {
    slug: 'errors',
    title: 'Errors',
    summary: 'createError on the server sets the status and shows error.vue. In the browser it only does that if you ask for it.',
    track: 'nuxt-data',
    topic: 'Errors',
    minutes: 10,
    tone: 'micro',
    az: {
      title: 'Error-lar',
      summary: 'Server-də createError status-u təyin edir və error.vue-nu göstərir. Brauzerdə isə bunu yalnız sən istəsən edir.',
      topic: 'Error-lar',
    },
  },
  {
    slug: 'runtime-config',
    title: 'Runtime config',
    summary: 'runtimeConfig keys stay on the server unless they are under public. Values come from NUXT_ variables when the server starts, not when it was built.',
    track: 'nuxt-data',
    topic: 'Config',
    minutes: 10,
    tone: 'neutral',
    az: {
      title: 'Runtime config',
      summary: 'runtimeConfig key-ləri public altında olmasa server-də qalır. Dəyərlər build zamanı yox, server başlayanda NUXT_ dəyişənlərindən gəlir.',
      topic: 'Config',
    },
  },
  {
    slug: 'middleware',
    title: 'Middleware',
    summary: 'Route middleware runs before a page, on the server and on every client navigation. A redirect that matches its own target loops.',
    track: 'nuxt-ship',
    topic: 'Routing',
    minutes: 10,
    tone: 'stack',
    az: {
      title: 'Middleware',
      summary: 'Route middleware səhifədən əvvəl, server-də və hər client naviqasiyasında işləyir. Öz hədəfinə uyğun gələn redirect dövrə girir.',
      topic: 'Routing',
    },
  },
  {
    slug: 'plugins',
    title: 'Plugins',
    summary: 'Plugins run once per app, in order, before the page. A .client plugin skips the server, and code that touches window must be one.',
    track: 'nuxt-ship',
    topic: 'App',
    minutes: 10,
    tone: 'macro',
    az: {
      title: 'Plugin-lər',
      summary: 'Plugin-lər hər app-də bir dəfə, ardıcıllıqla, səhifədən əvvəl işləyir. .client plugin server-i buraxır, window-a toxunan kod da belə olmalıdır.',
      topic: 'App',
    },
  },
  {
    slug: 'head-and-seo',
    title: 'Head and SEO',
    summary: 'useHead and useSeoMeta write the title and meta tags into the server HTML, so crawlers and link previews see them without running JavaScript.',
    track: 'nuxt-ship',
    topic: 'SEO',
    minutes: 10,
    tone: 'micro',
    az: {
      title: 'Head və SEO',
      summary: 'useHead və useSeoMeta title və meta tag-ları server HTML-inə yazır, ona görə crawler-lər və link preview-lar onları JavaScript işlətmədən görür.',
      topic: 'SEO',
    },
  },
  {
    slug: 'route-caching',
    title: 'Route caching',
    summary: 'A cached route serves one render to everyone. Nitro renders it without the request’s cookie, so a personal page shows the guest version until you vary the key.',
    track: 'nuxt-ship',
    topic: 'Caching',
    minutes: 10,
    tone: 'webapi',
    az: {
      title: 'Route caching',
      summary: 'Cache olunan route hamıya bir render verir. Nitro onu request-in cookie-si olmadan render edir, ona görə key-i dəyişənə qədər şəxsi səhifə guest versiyasını göstərir.',
      topic: 'Caching',
    },
  },
  {
    slug: 'deploying',
    title: 'Deploying',
    summary: 'nuxt build writes a self-contained .output folder. A preset decides its shape, and the environment decides its config at start-up.',
    track: 'nuxt-ship',
    topic: 'Deploy',
    minutes: 10,
    tone: 'neutral',
    az: {
      title: 'Deploy etmək',
      summary: 'nuxt build özündə hər şeyi saxlayan .output qovluğu yazır. Preset onun formasını, mühit isə başlanğıcda config-ini həll edir.',
      topic: 'Deploy',
    },
  },
]

const built: Partial<Record<string, LessonMeta['Component']>> = {
  'file-based-routing': lazy(() => import('./file-based-routing')),
  'auto-imports': lazy(() => import('./auto-imports')),
  'rendering-modes': lazy(() => import('./rendering-modes')),
  'state-and-payload': lazy(() => import('./state-and-payload')),
  'server-routes': lazy(() => import('./server-routes')),
  'usefetch-and-keys': lazy(() => import('./usefetch-and-keys')),
  'fetch-in-setup': lazy(() => import('./fetch-in-setup')),
  'loading-states': lazy(() => import('./loading-states')),
  errors: lazy(() => import('./errors')),
  'runtime-config': lazy(() => import('./runtime-config')),
  middleware: lazy(() => import('./middleware')),
  plugins: lazy(() => import('./plugins')),
  'head-and-seo': lazy(() => import('./head-and-seo')),
  'route-caching': lazy(() => import('./route-caching')),
  deploying: lazy(() => import('./deploying')),
}

export const nuxtLessons: LessonMeta[] = plan.map((l) => ({ ...l, Component: built[l.slug] }))
