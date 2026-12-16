import { lazy } from 'react'
import type { LessonMeta, Track } from '../registry'

/*
 * Vue course. Lesson folders live in src/lessons/vue/<slug>/. A lesson is built once its line in `built` is
 * uncommented. Samples run with real Vue 3.5 (and Pinia) in jsdom through scripts/check-vue.mjs; single-file components
 * are compiled with Vue's own compiler.
 */

export const vueTracks: Track[] = [
  {
    id: 'vue-reactivity',
    course: 'vue',
    title: 'Reactivity from the inside',
    blurb: 'Proxies that track every read, ref and reactive, cached computeds, watchers, and the scheduler that batches updates.',
    az: {
      title: 'Reactivity içəridən',
      blurb: 'Hər oxumanı izləyən proxy-lər, ref və reactive, cache olunan computed-lər, watcher-lər və update-ləri toplayan scheduler.',
    },
  },
  {
    id: 'vue-components',
    course: 'vue',
    title: 'Components and rendering',
    blurb: 'What a template compiles to, props and v-model, keys in lists, slots and provide/inject, and cleaning up.',
    az: {
      title: 'Komponentlər və render',
      blurb: 'Template-in nəyə compile olunduğu, props və v-model, siyahılarda key-lər, slot-lar və provide/inject, təmizlik.',
    },
  },
  {
    id: 'vue-apps',
    course: 'vue',
    title: 'Building real apps',
    blurb: 'Composables, Pinia stores, async components and Suspense, server rendering and hydration, and performance.',
    az: {
      title: 'Real tətbiqlər qurmaq',
      blurb: 'Composable-lar, Pinia store-ları, async komponentlər və Suspense, server render və hydration, performans.',
    },
  },
]

type Plan = Omit<LessonMeta, 'Component'>
const plan: Plan[] = [
  // Reactivity from the inside
  {
    slug: 'reactive-proxies',
    title: 'Reactive proxies',
    summary: 'reactive() returns a Proxy that records who read each key and reruns them when it changes. Destructure it and the link is gone.',
    track: 'vue-reactivity',
    topic: 'Reactivity',
    minutes: 10,
    tone: 'stack',
    az: {
      title: 'Reactive proxy-lər',
      summary: 'reactive() hər key-i kimin oxuduğunu qeyd edən və dəyişəndə onları yenidən işlədən Proxy qaytarır. Destructure et, əlaqə itir.',
      topic: 'Reactivity',
    },
  },
  {
    slug: 'ref-vs-reactive',
    title: 'ref and reactive',
    summary: 'A ref is a box with .value; reactive is the object itself. Replace a reactive object and everyone still holds the old one.',
    track: 'vue-reactivity',
    topic: 'Reactivity',
    minutes: 9,
    tone: 'macro',
    az: {
      title: 'ref və reactive',
      summary: 'ref .value-su olan qutudur; reactive isə object-in özüdür. Reactive object-i əvəz et, hamı köhnəsini saxlamağa davam edir.',
      topic: 'Reactivity',
    },
  },
  {
    slug: 'computed-caching',
    title: 'Computed caching',
    summary: 'A computed runs only when read, and only again after a dependency changes. Side effects inside it run once, or never.',
    track: 'vue-reactivity',
    topic: 'Computed',
    minutes: 9,
    tone: 'micro',
    az: {
      title: 'Computed cache-i',
      summary: 'Computed yalnız oxunanda işləyir, yenidən isə yalnız asılılığı dəyişəndən sonra. İçindəki side effect-lər bir dəfə və ya heç vaxt işləyir.',
      topic: 'Computed',
    },
  },
  {
    slug: 'watchers',
    title: 'Watchers',
    summary: 'watch runs when a source changes, watchEffect tracks whatever it reads. A slow request can land after a newer one unless you clean up.',
    track: 'vue-reactivity',
    topic: 'Watchers',
    minutes: 10,
    tone: 'webapi',
    az: {
      title: 'Watcher-lər',
      summary: 'watch mənbə dəyişəndə işləyir, watchEffect isə oxuduğu hər şeyi izləyir. Təmizləməsən, yavaş request yenisindən sonra gələ bilər.',
      topic: 'Watcher-lər',
    },
  },
  {
    slug: 'scheduler-and-nexttick',
    title: 'The scheduler and nextTick',
    summary: 'Ten changes in a row make one render, later. The DOM still shows the old value until you await nextTick.',
    track: 'vue-reactivity',
    topic: 'Scheduler',
    minutes: 9,
    tone: 'neutral',
    az: {
      title: 'Scheduler və nextTick',
      summary: 'Ardıcıl on dəyişiklik sonradan bir render edir. nextTick-i await edənə qədər DOM köhnə dəyəri göstərir.',
      topic: 'Scheduler',
    },
  },
  // Components and rendering
  {
    slug: 'template-compiler',
    title: 'What a template compiles to',
    summary: 'Vue’s compiler turns a template into a render function, hoists what never changes and marks what can. The diff skips the rest.',
    track: 'vue-components',
    topic: 'Compiler',
    minutes: 10,
    tone: 'stack',
    az: {
      title: 'Template nəyə compile olunur',
      summary: 'Vue-nun compiler-i template-i render funksiyasına çevirir, heç vaxt dəyişməyəni qaldırır, dəyişə biləni işarələyir. Diff qalanını buraxır.',
      topic: 'Compiler',
    },
  },
  {
    slug: 'props-and-v-model',
    title: 'Props, emits and v-model',
    summary: 'Props flow down and are read-only; changes go up as events. v-model is just a prop and an event, and defineModel writes both.',
    track: 'vue-components',
    topic: 'Props',
    minutes: 10,
    tone: 'macro',
    az: {
      title: 'Props, emits və v-model',
      summary: 'Props aşağı axır və yalnız oxunandır; dəyişikliklər event kimi yuxarı gedir. v-model sadəcə bir prop və bir event-dir, defineModel ikisini də yazır.',
      topic: 'Props',
    },
  },
  {
    slug: 'keys-and-lists',
    title: 'Keys and lists',
    summary: 'v-for reuses elements by key. With the index as key, removing a row moves the next row’s state into its place.',
    track: 'vue-components',
    topic: 'Lists',
    minutes: 9,
    tone: 'webapi',
    az: {
      title: 'Key-lər və siyahılar',
      summary: 'v-for element-ləri key-ə görə təkrar istifadə edir. Index key olanda bir sətri silmək növbəti sətrin state-ini onun yerinə köçürür.',
      topic: 'Siyahılar',
    },
  },
  {
    slug: 'slots-and-provide',
    title: 'Slots and provide/inject',
    summary: 'A scoped slot lets the child hand data back to the parent’s template. provide a plain value and it never updates; provide a ref and it does.',
    track: 'vue-components',
    topic: 'Composition',
    minutes: 10,
    tone: 'micro',
    az: {
      title: 'Slot-lar və provide/inject',
      summary: 'Scoped slot child-a data-nı parent-in template-inə qaytarmağa imkan verir. Adi dəyəri provide et, heç vaxt yenilənmir; ref provide et, yenilənir.',
      topic: 'Kompozisiya',
    },
  },
  {
    slug: 'lifecycle-and-cleanup',
    title: 'Lifecycle and cleanup',
    summary: 'A listener added in onMounted outlives the component unless onUnmounted removes it. KeepAlive deactivates instead of unmounting.',
    track: 'vue-components',
    topic: 'Lifecycle',
    minutes: 9,
    tone: 'neutral',
    az: {
      title: 'Lifecycle və təmizlik',
      summary: 'onMounted-də əlavə olunan listener onUnmounted onu silməsə, komponentdən çox yaşayır. KeepAlive unmount etmək əvəzinə deaktiv edir.',
      topic: 'Lifecycle',
    },
  },
  // Building real apps
  {
    slug: 'composables',
    title: 'Composables',
    summary: 'A composable is a function that creates state per call. Put the ref outside the function and every component shares one.',
    track: 'vue-apps',
    topic: 'Composables',
    minutes: 9,
    tone: 'stack',
    az: {
      title: 'Composable-lar',
      summary: 'Composable hər çağırışda state yaradan funksiyadır. ref-i funksiyadan kənara qoy, hər komponent eyni birini paylaşır.',
      topic: 'Composable-lar',
    },
  },
  {
    slug: 'pinia-stores',
    title: 'Pinia stores',
    summary: 'A store is one shared reactive object. Destructure it and you copy values; storeToRefs keeps them live.',
    track: 'vue-apps',
    topic: 'State',
    minutes: 10,
    tone: 'macro',
    az: {
      title: 'Pinia store-ları',
      summary: 'Store bir paylaşılan reactive object-dir. Onu destructure et, dəyərləri kopyalayırsan; storeToRefs onları canlı saxlayır.',
      topic: 'State',
    },
  },
  {
    slug: 'async-components-and-suspense',
    title: 'Async components and Suspense',
    summary: 'defineAsyncComponent loads a component when first rendered. Suspense waits for async setup, and an error there needs its own handler.',
    track: 'vue-apps',
    topic: 'Async',
    minutes: 10,
    tone: 'micro',
    az: {
      title: 'Async komponentlər və Suspense',
      summary: 'defineAsyncComponent komponenti ilk render olunanda yükləyir. Suspense async setup-ı gözləyir, oradakı error-a isə ayrıca handler lazımdır.',
      topic: 'Async',
    },
  },
  {
    slug: 'ssr-and-hydration',
    title: 'SSR and hydration',
    summary: 'The server renders HTML, the browser hydrates it and compares. A date or random value differs, and module state leaks between requests.',
    track: 'vue-apps',
    topic: 'SSR',
    minutes: 11,
    tone: 'webapi',
    az: {
      title: 'SSR və hydration',
      summary: 'Server HTML render edir, brauzer onu hydrate edib müqayisə edir. Tarix və ya təsadüfi dəyər fərqlənir, module state-i isə request-lər arasında sızır.',
      topic: 'SSR',
    },
  },
  {
    slug: 'performance',
    title: 'Performance',
    summary: 'Making a big object deeply reactive wraps every nested value. shallowRef, markRaw and v-memo skip the work you don’t need.',
    track: 'vue-apps',
    topic: 'Performance',
    minutes: 10,
    tone: 'neutral',
    az: {
      title: 'Performans',
      summary: 'Böyük object-i dərindən reactive etmək hər iç dəyəri bükür. shallowRef, markRaw və v-memo lazım olmayan işi buraxır.',
      topic: 'Performans',
    },
  },
]

const built: Partial<Record<string, LessonMeta['Component']>> = {
  'reactive-proxies': lazy(() => import('./reactive-proxies')),
  'ref-vs-reactive': lazy(() => import('./ref-vs-reactive')),
  'computed-caching': lazy(() => import('./computed-caching')),
  watchers: lazy(() => import('./watchers')),
  'scheduler-and-nexttick': lazy(() => import('./scheduler-and-nexttick')),
  'template-compiler': lazy(() => import('./template-compiler')),
  'props-and-v-model': lazy(() => import('./props-and-v-model')),
  'keys-and-lists': lazy(() => import('./keys-and-lists')),
  'slots-and-provide': lazy(() => import('./slots-and-provide')),
  'lifecycle-and-cleanup': lazy(() => import('./lifecycle-and-cleanup')),
  composables: lazy(() => import('./composables')),
  'pinia-stores': lazy(() => import('./pinia-stores')),
  'async-components-and-suspense': lazy(() => import('./async-components-and-suspense')),
  'ssr-and-hydration': lazy(() => import('./ssr-and-hydration')),
  performance: lazy(() => import('./performance')),
}

export const vueLessons: LessonMeta[] = plan.map((l) => ({ ...l, Component: built[l.slug] }))
