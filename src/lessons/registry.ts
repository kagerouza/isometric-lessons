import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { ShadeName } from '../iso'

export interface Track {
  id: string
  title: string
  blurb: string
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
  /** Lessons without a component are listed as planned and not linked. */
  Component?: LazyExoticComponent<ComponentType>
}

export const tracks: Track[] = [
  { id: 'foundations', title: 'Foundations refresher', blurb: 'Two quick lessons to warm up the basics before the deep end.' },
  { id: 'runtime', title: 'Runtime and memory', blurb: 'Where values live, who can see them, and when they go away.' },
  { id: 'async', title: 'Async in depth', blurb: 'The machinery behind callbacks, promises and cancellation.' },
  { id: 'objects', title: 'Objects and metaprogramming', blurb: 'Lookups, descriptors, and hooking into the language itself.' },
  { id: 'engine', title: 'Iteration, modules and the engine', blurb: 'Pausable functions, linked modules, and how V8 gets fast.' },
]

export const lessons: LessonMeta[] = [
  // Foundations refresher
  {
    slug: 'values-references',
    title: 'Values and references',
    summary: 'Primitives are copied, objects are shared: see what = really copies and what === really compares.',
    track: 'foundations',
    topic: 'Basics',
    minutes: 8,
    tone: 'macro',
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
    Component: lazy(() => import('./array-pipelines')),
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
    Component: lazy(() => import('./promises-internals')),
  },
  {
    slug: 'async-iterators',
    title: 'Async iterators and for await',
    summary: 'Pull values from a stream one promise at a time, and see where the loop actually waits.',
    track: 'async',
    topic: 'Streams',
    minutes: 11,
    tone: 'macro',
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
    Component: lazy(() => import('./abort-controller')),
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
    Component: lazy(() => import('./workers-atomics')),
  },
]

export const findLesson = (slug: string | undefined) => lessons.find((l) => l.slug === slug)
