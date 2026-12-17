import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { CourseId } from '../courses'
import type { ShadeName } from '../iso'
import { reactLessons, reactTracks } from './react/registry'
import { tsLessons, tsTracks } from './typescript/registry'
import { nodeLessons, nodeTracks } from './node/registry'
import { nextLessons, nextTracks } from './next/registry'
import { cssLessons, cssTracks } from './css/registry'
import { dsaLessons, dsaTracks } from './dsa/registry'
import { webLessons, webTracks } from './web/registry'
import { debugLessons, debugTracks } from './debug/registry'
import { pgLessons, pgTracks } from './pg/registry'
import { concLessons, concTracks } from './conc/registry'
import { secLessons, secTracks } from './sec/registry'
import { testingLessons, testingTracks } from './testing/registry'
import { gitLessons, gitTracks } from './git/registry'
import { shipLessons, shipTracks } from './ship/registry'
import { electronLessons, electronTracks } from './electron/registry'
import { rnLessons, rnTracks } from './rn/registry'
import { llmLessons, llmTracks } from './llm/registry'
import { shellLessons, shellTracks } from './shell/registry'
import { nestLessons, nestTracks } from './nest/registry'
import { vueLessons, vueTracks } from './vue/registry'
import { nuxtLessons, nuxtTracks } from './nuxt/registry'
import { mfeLessons, mfeTracks } from './mfe/registry'

/** Azerbaijani text. Technical terms (closure, event loop, promise…) stay in English. */
export interface AzCopy {
  title: string
  summary: string
  topic?: string
}

export interface Track {
  id: string
  course: CourseId
  title: string
  blurb: string
  az?: { title: string; blurb: string }
}

export interface LessonMeta {
  slug: string
  title: string
  /** One sentence: what the learner will be able to predict or explain. */
  summary: string
  track: Track['id']
  topic: string
  minutes: number
  tone: ShadeName
  az?: AzCopy
  /** Lessons without a component are listed as planned and not linked. */
  Component?: LazyExoticComponent<ComponentType>
}

const jsTracks: Track[] = [
  { id: 'foundations', course: 'js', title: 'Foundations refresher', blurb: 'Short lessons to warm up the basics before the deep end.', az: { title: 'Əsasların təkrarı', blurb: 'Dərinə getməzdən əvvəl əsasları yada salmaq üçün qısa dərslər.' } },
  { id: 'runtime', course: 'js', title: 'Runtime and memory', blurb: 'Where values live, who can see them, and when they go away.', az: { title: 'Runtime və yaddaş', blurb: 'Dəyərlər harada yaşayır, onları kim görür və nə vaxt yox olurlar.' } },
  { id: 'async', course: 'js', title: 'Async in depth', blurb: 'The machinery behind callbacks, promises and cancellation.', az: { title: 'Async dərindən', blurb: 'Callback-lərin, promise-lərin və ləğvetmənin arxasındakı mexanizm.' } },
  { id: 'objects', course: 'js', title: 'Objects and metaprogramming', blurb: 'Lookups, descriptors, and hooking into the language itself.', az: { title: 'Obyektlər və metaprogramming', blurb: 'Property axtarışı, descriptor-lar və dilin özünə qoşulmaq.' } },
  { id: 'engine', course: 'js', title: 'Iteration, modules and the engine', blurb: 'Pausable functions, linked modules, and how V8 gets fast.', az: { title: 'Iteration, modullar və engine', blurb: 'Dayandırıla bilən funksiyalar, bir-birinə bağlanan modullar və V8-in sürəti.' } },
]

const jsLessons: LessonMeta[] = [
  // Foundations refresher
  {
    slug: 'values-references',
    title: 'Values and references',
    summary: 'Primitives are copied, objects are shared: see what = really copies and what === really compares.',
    track: 'foundations',
    topic: 'Basics',
    minutes: 8,
    tone: 'macro',
    az: { title: 'Dəyərlər və reference-lar', summary: 'Primitive-lər kopyalanır, obyektlər paylaşılır: = əslində nəyi kopyalayır, === isə nəyi müqayisə edir.', topic: 'Əsaslar' },
    Component: lazy(() => import('./values-references')),
  },
  {
    slug: 'array-pipelines',
    title: 'Array methods and modern syntax',
    summary: 'map, filter and reduce as stations on a conveyor, plus destructuring, spread and ?. in one pass.',
    track: 'foundations',
    topic: 'Basics',
    minutes: 9,
    tone: 'micro',
    az: { title: 'Array metodları və müasir sintaksis', summary: 'map, filter və reduce konveyerdəki stansiyalar kimi, üstəlik destructuring, spread və ?. bir keçiddə.', topic: 'Əsaslar' },
    Component: lazy(() => import('./array-pipelines')),
  },

  {
    slug: 'equality-coercion',
    title: 'Equality and coercion',
    summary: 'Follow a value through the steps of == until it can be compared, and see why NaN, null and 0.1 + 0.2 surprise.',
    track: 'foundations',
    topic: 'Basics',
    minutes: 10,
    tone: 'stack',
    az: { title: 'Bərabərlik və coercion', summary: 'Dəyəri == addımları boyunca müqayisə oluna bilənə qədər izlə və NaN, null və 0.1 + 0.2-nin niyə təəccübləndirdiyini gör.', topic: 'Əsaslar' },
    Component: lazy(() => import('./equality-coercion')),
  },

  // Runtime and memory
  {
    slug: 'execution-context',
    title: 'Execution context and hoisting',
    summary: 'Watch the creation phase set up bindings before line one runs, and see exactly where the TDZ ends.',
    track: 'runtime',
    topic: 'Runtime',
    minutes: 10,
    tone: 'neutral',
    az: { title: 'Execution context və hoisting', summary: 'Birinci sətir işləməzdən əvvəl creation phase-in binding-ləri necə hazırladığını və TDZ-nin harada bitdiyini gör.', topic: 'Runtime' },
    Component: lazy(() => import('./execution-context')),
  },
  {
    slug: 'closures',
    title: 'Closures and scope chains',
    summary: 'See which environment record each function keeps alive, and why loops with var surprised everyone.',
    track: 'runtime',
    topic: 'Scope',
    minutes: 10,
    tone: 'micro',
    az: { title: 'Closure-lar və scope chain', summary: 'Hər funksiyanın hansı environment record-u yaşatdığını və var ilə dövrlərin niyə hamını təəccübləndirdiyini gör.', topic: 'Scope' },
    Component: lazy(() => import('./closures')),
  },
  {
    slug: 'this-binding',
    title: 'The four rules of this',
    summary: 'Default, implicit, explicit and new binding, plus arrows, traced call site by call site.',
    track: 'runtime',
    topic: 'Functions',
    minutes: 11,
    tone: 'stack',
    az: { title: 'this-in dörd qaydası', summary: 'Default, implicit, explicit və new binding, üstəlik arrow funksiyalar: hər çağırış yeri ayrıca izlənir.', topic: 'Funksiyalar' },
    Component: lazy(() => import('./this-binding')),
  },
  {
    slug: 'garbage-collection',
    title: 'Garbage collection and leaks',
    summary: 'Mark from the roots, sweep the rest, and find the reference that keeps a leak alive.',
    track: 'runtime',
    topic: 'Memory',
    minutes: 12,
    tone: 'webapi',
    az: { title: 'Garbage collection və yaddaş sızması', summary: 'Root-lardan işarələ, qalanını sil və sızmanı yaşadan reference-ı tap.', topic: 'Yaddaş' },
    Component: lazy(() => import('./garbage-collection')),
  },

  // Async in depth
  {
    slug: 'event-loop',
    title: 'The event loop',
    summary:
      'Watch the call stack, microtasks and macrotasks move, and learn to predict the exact order async code logs in.',
    track: 'async',
    topic: 'Concurrency',
    minutes: 12,
    tone: 'stack',
    az: { title: 'Event loop', summary: 'Call stack, microtask və macrotask-ların hərəkətini izlə və async kodun hansı ardıcıllıqla çap edəcəyini dəqiq təxmin etməyi öyrən.', topic: 'Concurrency' },
    Component: lazy(() => import('./event-loop')),
  },
  {
    slug: 'promises-internals',
    title: 'Promises from the inside',
    summary: 'States, reaction lists and how .then chains are wired, then all, race and allSettled on top.',
    track: 'async',
    topic: 'Promises',
    minutes: 13,
    tone: 'micro',
    az: { title: 'Promise-lər içəridən', summary: 'State-lər, reaction siyahıları və .then zəncirlərinin necə qurulduğu, üstündə isə all, race və allSettled.', topic: 'Promise-lər' },
    Component: lazy(() => import('./promises-internals')),
  },
  {
    slug: 'promise-combinators',
    title: 'Build Promise.all yourself',
    summary: 'Write all, allSettled, race and any from scratch and watch slots fill in input order as promises settle.',
    track: 'async',
    topic: 'Promises',
    minutes: 12,
    tone: 'micro',
    az: { title: 'Promise.all-u özün yaz', summary: 'all, allSettled, race və any-ni sıfırdan yaz və promise-lər settle olduqca slot-ların input sırası ilə dolduğunu gör.', topic: 'Promise-lər' },
    Component: lazy(() => import('./promise-combinators')),
  },
  {
    slug: 'async-iterators',
    title: 'Async iterators and for await',
    summary: 'Pull values from a stream one promise at a time, and see where the loop actually waits.',
    track: 'async',
    topic: 'Streams',
    minutes: 11,
    tone: 'macro',
    az: { title: 'Async iterator-lar və for await', summary: 'Stream-dən dəyərləri bir-bir, hər dəfə bir promise ilə çək və dövrün harada gözlədiyini gör.', topic: 'Stream-lər' },
    Component: lazy(() => import('./async-iterators')),
  },
  {
    slug: 'abort-controller',
    title: 'Cancellation with AbortController',
    summary: 'One signal, many listeners: cancel fetches, timers and your own async work cleanly.',
    track: 'async',
    topic: 'Cancellation',
    minutes: 9,
    tone: 'webapi',
    az: { title: 'AbortController ilə ləğvetmə', summary: 'Bir signal, çoxlu listener: fetch-ləri, timer-ləri və öz async işini təmiz şəkildə ləğv et.', topic: 'Ləğvetmə' },
    Component: lazy(() => import('./abort-controller')),
  },
  {
    slug: 'debounce-throttle',
    title: 'Debounce and throttle',
    summary: 'Write both on a fake clock and see which calls in a burst run, which are dropped, and on which edge.',
    track: 'async',
    topic: 'Timers',
    minutes: 11,
    tone: 'macro',
    az: { title: 'Debounce və throttle', summary: 'Hər ikisini saxta saat üzərində yaz və burst-dəki hansı çağırışların işlədiyini, hansıların atıldığını və hansı edge-də olduğunu gör.', topic: 'Timer-lər' },
    Component: lazy(() => import('./debounce-throttle')),
  },

  // Objects and metaprogramming
  {
    slug: 'prototypes',
    title: 'The prototype chain',
    summary: 'Follow a property lookup from object to prototype to null, and see what class syntax compiles to.',
    track: 'objects',
    topic: 'Objects',
    minutes: 12,
    tone: 'macro',
    az: { title: 'Prototype chain', summary: 'Property axtarışını obyektdən prototype-a, oradan null-a qədər izlə və class sintaksisinin nəyə çevrildiyini gör.', topic: 'Obyektlər' },
    Component: lazy(() => import('./prototypes')),
  },
  {
    slug: 'proxy-reflect',
    title: 'Proxy and Reflect',
    summary: 'Put a trap between the caller and the target, and forward to Reflect so nothing breaks.',
    track: 'objects',
    topic: 'Metaprogramming',
    minutes: 12,
    tone: 'webapi',
    az: { title: 'Proxy və Reflect', summary: 'Çağıranla target arasına trap qoy və heç nə pozulmasın deyə Reflect-ə ötür.', topic: 'Metaprogramming' },
    Component: lazy(() => import('./proxy-reflect')),
  },
  {
    slug: 'property-descriptors',
    title: 'Property descriptors',
    summary: 'writable, enumerable, configurable, getters and setters, and what freeze and seal really lock.',
    track: 'objects',
    topic: 'Objects',
    minutes: 10,
    tone: 'neutral',
    az: { title: 'Property descriptor-lar', summary: 'writable, enumerable, configurable, getter və setter-lər, freeze və seal-in əslində nəyi kilidlədiyi.', topic: 'Obyektlər' },
    Component: lazy(() => import('./property-descriptors')),
  },
  {
    slug: 'symbols',
    title: 'Symbols and the well-known hooks',
    summary: 'Unique keys, and the built-in symbols that let your objects plug into for-of, +, and instanceof.',
    track: 'objects',
    topic: 'Protocols',
    minutes: 10,
    tone: 'micro',
    az: { title: 'Symbol-lar və well-known hook-lar', summary: 'Unikal açarlar və obyektlərinin for-of, + və instanceof ilə işləməsinə imkan verən daxili symbol-lar.', topic: 'Protokollar' },
    Component: lazy(() => import('./symbols')),
  },

  // Iteration, modules and the engine
  {
    slug: 'generators',
    title: 'Generators and iterators',
    summary: 'Pause a function mid-body, resume it with a value, and build lazy pipelines from that.',
    track: 'engine',
    topic: 'Control flow',
    minutes: 14,
    tone: 'webapi',
    az: { title: 'Generator-lar və iterator-lar', summary: 'Funksiyanı ortasında dayandır, ona dəyər ötürərək davam etdir və bunun üzərində lazy pipeline-lar qur.', topic: 'İdarəetmə axını' },
    Component: lazy(() => import('./generators')),
  },
  {
    slug: 'es-modules',
    title: 'ES modules, linked',
    summary: 'Parse, link, evaluate: live bindings, circular imports, and why import order matters.',
    track: 'engine',
    topic: 'Modules',
    minutes: 12,
    tone: 'macro',
    az: { title: 'ES modulları, bağlanmış halda', summary: 'Parse, link, evaluate: live binding-lər, dairəvi import-lar və import ardıcıllığının niyə vacib olduğu.', topic: 'Modullar' },
    Component: lazy(() => import('./es-modules')),
  },
  {
    slug: 'hidden-classes',
    title: 'Hidden classes and inline caches',
    summary: 'See the shapes V8 builds for your objects, and how one stray property makes a hot path slow.',
    track: 'engine',
    topic: 'Performance',
    minutes: 12,
    tone: 'stack',
    az: { title: 'Hidden class-lar və inline cache-lər', summary: 'V8-in obyektlər üçün qurduğu shape-ləri gör və bircə artıq property-nin isti yolu necə yavaşlatdığını öyrən.', topic: 'Performans' },
    Component: lazy(() => import('./hidden-classes')),
  },
  {
    slug: 'workers-atomics',
    title: 'Workers, SharedArrayBuffer and Atomics',
    summary: 'Real parallel threads, the memory they share, and the race a plain ++ causes.',
    track: 'engine',
    topic: 'Parallelism',
    minutes: 14,
    tone: 'neutral',
    az: { title: 'Worker-lər, SharedArrayBuffer və Atomics', summary: 'Həqiqi paralel thread-lər, onların paylaşdığı yaddaş və adi ++ əməliyyatının yaratdığı race.', topic: 'Paralellik' },
    Component: lazy(() => import('./workers-atomics')),
  },
]

export const tracks: Track[] = [...jsTracks, ...reactTracks, ...tsTracks, ...nodeTracks, ...nextTracks, ...cssTracks, ...dsaTracks, ...webTracks, ...debugTracks, ...pgTracks, ...concTracks, ...secTracks, ...testingTracks, ...gitTracks, ...shipTracks, ...electronTracks, ...rnTracks, ...llmTracks, ...shellTracks, ...nestTracks, ...vueTracks, ...nuxtTracks, ...mfeTracks]
export const lessons: LessonMeta[] = [...jsLessons, ...reactLessons, ...tsLessons, ...nodeLessons, ...nextLessons, ...cssLessons, ...dsaLessons, ...webLessons, ...debugLessons, ...pgLessons, ...concLessons, ...secLessons, ...testingLessons, ...gitLessons, ...shipLessons, ...electronLessons, ...rnLessons, ...llmLessons, ...shellLessons, ...nestLessons, ...vueLessons, ...nuxtLessons, ...mfeLessons]

export const tracksFor = (course: CourseId) => tracks.filter((t) => t.course === course)

/** Lessons of one course, in track order. */
export function lessonsFor(course: CourseId) {
  const ids = tracksFor(course).map((t) => t.id)
  return lessons.filter((l) => ids.includes(l.track))
}

export const findLesson = (course: CourseId, slug: string | undefined) =>
  lessonsFor(course).find((l) => l.slug === slug)

/** Title / summary / topic in the given language (Azerbaijani falls back to English). */
export function lessonText(l: LessonMeta, lang: 'en' | 'az') {
  const az = lang === 'az' ? l.az : undefined
  return { title: az?.title ?? l.title, summary: az?.summary ?? l.summary, topic: az?.topic ?? l.topic }
}

export function trackText(t: Track, lang: 'en' | 'az') {
  const az = lang === 'az' ? t.az : undefined
  return { title: az?.title ?? t.title, blurb: az?.blurb ?? t.blurb }
}
