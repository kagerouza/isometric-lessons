import { lazy } from 'react'
import type { LessonMeta, Track } from '../registry'

/*
 * Micro-frontends course. Lesson folders live in src/lessons/mfe/<slug>/. A lesson is built once its line in `built`
 * is uncommented. Samples are real webpack 5 (@module-federation/enhanced) and Vite 8 (@module-federation/vite) builds,
 * served on localhost and opened in headless Edge through scripts/check-mfe.mjs.
 */

export const mfeTracks: Track[] = [
  {
    id: 'mfe-join',
    course: 'mfe',
    title: 'How the pieces join',
    blurb: 'One page from several builds: joining at build time or at runtime, the file that makes it work, and the libraries both sides need.',
    az: {
      title: 'Hissələr necə birləşir',
      blurb: 'Bir neçə build-dən bir səhifə: build zamanı və ya runtime-da birləşmək, bunu işlədən fayl və iki tərəfin də lazım olan library-ləri.',
    },
  },
  {
    id: 'mfe-tools',
    course: 'mfe',
    title: 'Webpack and Vite',
    blurb: 'Module Federation in webpack and in Vite, choosing remotes at runtime, surviving a remote that is down, and routes across apps.',
    az: {
      title: 'Webpack və Vite',
      blurb: 'Webpack-də və Vite-da Module Federation, remote-ları runtime-da seçmək, çökmüş remote-dan sağ çıxmaq və app-lar arası route-lar.',
    },
  },
  {
    id: 'mfe-live',
    course: 'mfe',
    title: 'Living with it',
    blurb: 'Apps that talk to each other, styles that leak, deploys that break cached pages, the cost in bytes, and when not to split at all.',
    az: {
      title: 'Bununla yaşamaq',
      blurb: 'Bir-biri ilə danışan app-lar, sızan style-lar, cache-dəki səhifələri sındıran deploy-lar, byte-larla qiymət və heç bölməmək lazım olan hallar.',
    },
  },
]

type Plan = Omit<LessonMeta, 'Component'>
const plan: Plan[] = [
  {
    slug: 'what-is-a-microfrontend',
    title: 'What a micro-frontend is',
    summary: 'One page, several builds: each team builds and deploys its part, and the page joins them in the browser.',
    track: 'mfe-join',
    topic: 'Basics',
    minutes: 9,
    tone: 'stack',
    az: {
      title: 'Micro-frontend nədir',
      summary: 'Bir səhifə, bir neçə build: hər komanda öz hissəsini build və deploy edir, səhifə onları brauzerdə birləşdirir.',
      topic: 'Basics',
    },
  },
  {
    slug: 'build-vs-runtime',
    title: 'Joining at build time or runtime',
    summary: 'A shared npm package is frozen into the host until it rebuilds. A federated remote changes on the live page the moment it redeploys.',
    track: 'mfe-join',
    topic: 'Composition',
    minutes: 10,
    tone: 'macro',
    az: {
      title: 'Build zamanı və ya runtime-da birləşmək',
      summary: 'Paylaşılan npm package host yenidən build olunana qədər onun içində donur. Federated remote isə redeploy olunan kimi canlı səhifədə dəyişir.',
      topic: 'Composition',
    },
  },
  {
    slug: 'remote-entry',
    title: 'remoteEntry.js',
    summary: 'The file a remote publishes: what it lists, what it carries, what the browser downloads after it, and in what order.',
    track: 'mfe-join',
    topic: 'Federation',
    minutes: 10,
    tone: 'micro',
    az: {
      title: 'remoteEntry.js',
      summary: 'Remote-un dərc etdiyi fayl: nəyi siyahıya alır, nəyi daşıyır, brauzer ondan sonra nəyi və hansı ardıcıllıqla yükləyir.',
      topic: 'Federation',
    },
  },
  {
    slug: 'shared-singletons',
    title: 'Two copies of React',
    summary: 'Host and remote each bundle React, and the remote’s hooks break. Sharing React as a singleton gives the page one copy.',
    track: 'mfe-join',
    topic: 'Shared',
    minutes: 10,
    tone: 'webapi',
    az: {
      title: 'React-in iki nüsxəsi',
      summary: 'Host və remote hər biri React-i bundle edir və remote-un hook-ları sınır. React-i singleton kimi paylaşmaq səhifəyə bir nüsxə verir.',
      topic: 'Shared',
    },
  },
  {
    slug: 'version-negotiation',
    title: 'Which version wins',
    summary: 'When host and remote ask for different versions of a shared library, the runtime picks one: requiredVersion, singleton and strictVersion decide which, and whether it warns or fails.',
    track: 'mfe-join',
    topic: 'Shared',
    minutes: 11,
    tone: 'neutral',
    az: {
      title: 'Hansı versiya qalib gəlir',
      summary: 'Host və remote paylaşılan library-nin fərqli versiyalarını istəyəndə runtime birini seçir: requiredVersion, singleton və strictVersion hansını və xəbərdarlıq edəcəyini, ya da dayanacağını həll edir.',
      topic: 'Shared',
    },
  },
  {
    slug: 'webpack-federation',
    title: 'Module Federation in webpack',
    summary: 'The host and remote configs line by line, and why the entry must import a bootstrap file instead of starting the app.',
    track: 'mfe-tools',
    topic: 'Webpack',
    minutes: 11,
    tone: 'stack',
    az: {
      title: 'Webpack-də Module Federation',
      summary: 'Host və remote config-ləri sətir-sətir və niyə entry app-i başlatmaq əvəzinə bootstrap faylını import etməlidir.',
      topic: 'Webpack',
    },
  },
  {
    slug: 'vite-federation',
    title: 'Federation in Vite',
    summary: 'The same remote built with Vite: an ES module remote entry that a webpack host can still load.',
    track: 'mfe-tools',
    topic: 'Vite',
    minutes: 10,
    tone: 'micro',
    az: {
      title: 'Vite-da federation',
      summary: 'Vite ilə build olunmuş eyni remote: webpack host-unun da yükləyə bildiyi ES module remote entry.',
      topic: 'Vite',
    },
  },
  {
    slug: 'dynamic-remotes',
    title: 'Choosing remotes at runtime',
    summary: 'Remote addresses read from a manifest when the page starts, not baked into the build, so one build runs in every environment.',
    track: 'mfe-tools',
    topic: 'Runtime',
    minutes: 10,
    tone: 'macro',
    az: {
      title: 'Remote-ları runtime-da seçmək',
      summary: 'Remote ünvanları build-ə yazılmır, səhifə başlayanda manifest-dən oxunur, ona görə bir build hər mühitdə işləyir.',
      topic: 'Runtime',
    },
  },
  {
    slug: 'remote-down',
    title: 'When a remote is down',
    summary: 'A static import of a remote takes the whole page down with it. A lazy import behind an error boundary loses only that part.',
    track: 'mfe-tools',
    topic: 'Failure',
    minutes: 10,
    tone: 'webapi',
    az: {
      title: 'Remote çökəndə',
      summary: 'Remote-un statik import-u bütün səhifəni özü ilə aparır. Error boundary arxasındakı lazy import isə yalnız həmin hissəni itirir.',
      topic: 'Failure',
    },
  },
  {
    slug: 'routing-across-apps',
    title: 'Routing across apps',
    summary: 'The host owns the URL and hands each team a path prefix. Deep links and the back button work when only one router writes history.',
    track: 'mfe-tools',
    topic: 'Routing',
    minutes: 10,
    tone: 'neutral',
    az: {
      title: 'App-lar arası routing',
      summary: 'URL host-a məxsusdur, o hər komandaya path prefix-i verir. Yalnız bir router history yazanda deep link-lər və geri düyməsi işləyir.',
      topic: 'Routing',
    },
  },
  {
    slug: 'talking-between-apps',
    title: 'Talking between apps',
    summary: 'Props, browser events and a shared store: how each one lets apps talk, and how much each one ties their releases together.',
    track: 'mfe-live',
    topic: 'Contracts',
    minutes: 10,
    tone: 'stack',
    az: {
      title: 'App-lar arası danışıq',
      summary: 'Props, brauzer event-ləri və paylaşılan store: hər biri app-ları necə danışdırır və onların release-lərini bir-birinə nə qədər bağlayır.',
      topic: 'Contracts',
    },
  },
  {
    slug: 'css-leaks',
    title: 'CSS that leaks',
    summary: 'Every app’s CSS lands on the same page, so one team’s button rule restyles another’s. Prefixes, CSS modules and Shadow DOM keep them apart.',
    track: 'mfe-live',
    topic: 'Styles',
    minutes: 10,
    tone: 'webapi',
    az: {
      title: 'Sızan CSS',
      summary: 'Hər app-in CSS-i eyni səhifəyə düşür, ona görə bir komandanın button qaydası digərininkini dəyişir. Prefix-lər, CSS modules və Shadow DOM onları ayrı saxlayır.',
      topic: 'Styles',
    },
  },
  {
    slug: 'deploys-and-caching',
    title: 'Deploys and caching',
    summary: 'A cached remoteEntry.js points at chunks a new deploy deleted. Short caching for the entry and hashed names for the rest fix it.',
    track: 'mfe-live',
    topic: 'Deploys',
    minutes: 11,
    tone: 'macro',
    az: {
      title: 'Deploy-lar və caching',
      summary: 'Cache-dəki remoteEntry.js yeni deploy-un sildiyi chunk-lara işarə edir. Entry üçün qısa caching, qalanı üçün hash-li adlar bunu düzəldir.',
      topic: 'Deploys',
    },
  },
  {
    slug: 'performance-cost',
    title: 'What it costs',
    summary: 'Libraries duplicated across remotes, and a waterfall of host, entry and chunk requests: count the bytes and the round trips.',
    track: 'mfe-live',
    topic: 'Performance',
    minutes: 10,
    tone: 'micro',
    az: {
      title: 'Bunun qiyməti',
      summary: 'Remote-lar arasında təkrarlanan library-lər və host, entry və chunk sorğularından ibarət şəlalə: byte-ları və gediş-gəlişləri say.',
      topic: 'Performance',
    },
  },
  {
    slug: 'when-not-to-split',
    title: 'When not to split',
    summary: 'Micro-frontends solve a team problem, not a code problem. When one team owns the page, a monorepo or plain packages cost less.',
    track: 'mfe-live',
    topic: 'Design',
    minutes: 9,
    tone: 'neutral',
    az: {
      title: 'Nə vaxt bölməmək lazımdır',
      summary: 'Micro-frontend-lər kod problemini yox, komanda problemini həll edir. Səhifə bir komandaya məxsus olanda monorepo və ya adi package-lər daha ucuz başa gəlir.',
      topic: 'Design',
    },
  },
]

const built: Partial<Record<string, LessonMeta['Component']>> = {
  'what-is-a-microfrontend': lazy(() => import('./what-is-a-microfrontend')),
  'build-vs-runtime': lazy(() => import('./build-vs-runtime')),
  'remote-entry': lazy(() => import('./remote-entry')),
  'shared-singletons': lazy(() => import('./shared-singletons')),
  'version-negotiation': lazy(() => import('./version-negotiation')),
  'webpack-federation': lazy(() => import('./webpack-federation')),
  'vite-federation': lazy(() => import('./vite-federation')),
  'dynamic-remotes': lazy(() => import('./dynamic-remotes')),
  'remote-down': lazy(() => import('./remote-down')),
  'routing-across-apps': lazy(() => import('./routing-across-apps')),
  'talking-between-apps': lazy(() => import('./talking-between-apps')),
  'css-leaks': lazy(() => import('./css-leaks')),
  'deploys-and-caching': lazy(() => import('./deploys-and-caching')),
  'performance-cost': lazy(() => import('./performance-cost')),
  'when-not-to-split': lazy(() => import('./when-not-to-split')),
}

export const mfeLessons: LessonMeta[] = plan.map((l) => ({ ...l, Component: built[l.slug] }))
