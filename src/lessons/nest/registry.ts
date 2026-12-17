import { lazy } from 'react'
import type { LessonMeta, Track } from '../registry'

/*
 * NestJS course. Lesson folders live in src/lessons/nest/<slug>/. A lesson is built once its line in `built` is
 * uncommented. Samples are TypeScript run with real NestJS 12 by scripts/check-nest.mjs (type-checked, decorators and
 * metadata compiled as Nest's CLI does).
 */

export const nestTracks: Track[] = [
  {
    id: 'nest-di',
    course: 'nest',
    title: 'How Nest wires your app',
    blurb: 'Modules and providers, what decorators store, injection scopes, circular dependencies and config that fails at startup.',
    az: {
      title: 'Nest tətbiqini necə qoşur',
      blurb: 'Module-lar və provider-lər, decorator-ların saxladığı, injection scope-lar, circular dependency-lər və startup-da fail olan config.',
    },
  },
  {
    id: 'nest-pipeline',
    course: 'nest',
    title: 'The request pipeline',
    blurb: 'The order a request passes through middleware, guards, interceptors, pipes, the handler and exception filters.',
    az: {
      title: 'Request pipeline-ı',
      blurb: 'Request-in middleware, guard, interceptor, pipe, handler və exception filter-lərdən keçdiyi ardıcıllıq.',
    },
  },
  {
    id: 'nest-real',
    course: 'nest',
    title: 'Running it for real',
    blurb: 'Request context, transactions across services, startup and shutdown, testing modules, and events versus queues.',
    az: {
      title: 'Real işlətmək',
      blurb: 'Request context, service-lər arası transaction-lar, startup və shutdown, testing module-ları, event-lər və queue-lar.',
    },
  },
]

type Plan = Omit<LessonMeta, 'Component'>
const plan: Plan[] = [
  // How Nest wires your app
  {
    slug: 'modules-and-providers',
    title: 'Modules and providers',
    summary: 'You never call new: Nest reads each constructor, builds a graph and creates every provider once. A provider your module can’t see stops the app at startup.',
    track: 'nest-di',
    topic: 'DI',
    minutes: 10,
    tone: 'stack',
    scene: [[0.5, 0.5, 0, 3, 3, 0.12, 'neutral'], [0.9, 1, 0.12, 0.7, 0.7, 0.6], [1.6, 1.25, 0.3, 0.8, 0.2, 0.12, 'neutral'], [2.4, 1, 0.12, 0.7, 0.7, 0.6], [2.65, 1.7, 0.3, 0.2, 0.7, 0.12, 'neutral'], [2.4, 2.4, 0.12, 0.7, 0.7, 0.8, 'macro']],
    az: {
      title: 'Module-lar və provider-lər',
      summary: 'Sən heç vaxt new çağırmırsan: Nest hər constructor-u oxuyur, qraf qurur və hər provider-i bir dəfə yaradır. Module-unun görmədiyi provider tətbiqi startup-da dayandırır.',
      topic: 'DI',
    },
  },
  {
    slug: 'decorators-and-metadata',
    title: 'Decorators and metadata',
    summary: 'Decorators only store metadata; TypeScript writes the constructor’s parameter types next to it. An interface leaves nothing behind, so it can’t be injected.',
    track: 'nest-di',
    topic: 'Metadata',
    minutes: 10,
    tone: 'macro',
    scene: [[1, 1.2, 0, 1.8, 1.4, 0.8, 'neutral'], [1, 1.2, 0.95, 1.8, 1.4, 0.12], [2.8, 1.4, 0.2, 0.25, 0.4, 0.4, 'stack'], [2.8, 2, 0.2, 0.25, 0.4, 0.4, 'stack']],
    az: {
      title: 'Decorator-lar və metadata',
      summary: 'Decorator-lar yalnız metadata saxlayır; TypeScript constructor-un parametr tiplərini yanına yazır. Interface heç nə qoyub getmir, ona görə inject oluna bilmir.',
      topic: 'Metadata',
    },
  },
  {
    slug: 'injection-scopes',
    title: 'Injection scopes',
    summary: 'Providers are singletons by default. One request-scoped provider makes everything that depends on it request-scoped too, rebuilt on every request.',
    track: 'nest-di',
    topic: 'Scopes',
    minutes: 10,
    tone: 'micro',
    scene: [[0.5, 1.4, 0, 1, 1, 1], [2.3, 0.8, 0, 0.6, 0.6, 0.5, 'webapi'], [2.3, 1.7, 0, 0.6, 0.6, 0.5, 'webapi', 'ghost'], [2.3, 2.6, 0, 0.6, 0.6, 0.5, 'webapi', 'ghost']],
    az: {
      title: 'Injection scope-lar',
      summary: 'Provider-lər default olaraq singleton-dur. Bir request-scoped provider ondan asılı olan hər şeyi də request-scoped edir, hər request-də yenidən qurulur.',
      topic: 'Scope-lar',
    },
  },
  {
    slug: 'circular-dependencies',
    title: 'Circular dependencies',
    summary: 'Two providers that need each other can’t both be built first. forwardRef defers one side, and until then it is undefined.',
    track: 'nest-di',
    topic: 'DI',
    minutes: 9,
    tone: 'webapi',
    scene: [[0.6, 1.5, 0, 0.9, 0.9, 0.8], [2.5, 1.5, 0, 0.9, 0.9, 0.8, null, 'ghost'], [0.9, 1.8, 0.8, 2, 0.3, 0.15, 'neutral'], [1.75, 1.8, 0.95, 0.3, 0.3, 0.3, 'stack']],
    az: {
      title: 'Circular dependency-lər',
      summary: 'Bir-birinə ehtiyacı olan iki provider-in hər ikisi əvvəl qurula bilməz. forwardRef bir tərəfi təxirə salır, o vaxta qədər isə o undefined-dır.',
      topic: 'DI',
    },
  },
  {
    slug: 'dynamic-modules',
    title: 'Dynamic modules and config',
    summary: 'forRoot and forRootAsync build a module from options. Validate config in the factory, and a missing variable stops startup instead of the first request.',
    track: 'nest-di',
    topic: 'Config',
    minutes: 10,
    tone: 'neutral',
    scene: [[0.4, 1.5, 0.2, 0.7, 0.8, 0.12, 'macro'], [0.4, 1.5, 0.45, 0.7, 0.8, 0.12, 'macro'], [0.4, 1.5, 0.7, 0.7, 0.8, 0.12, 'webapi', 'ghost'], [1.4, 1.2, 0, 1.4, 1.4, 0.8]],
    az: {
      title: 'Dinamik module-lar və config',
      summary: 'forRoot və forRootAsync option-lardan module qurur. Config-i factory-də yoxla, itkin dəyişən ilk request-i yox, startup-ı dayandırsın.',
      topic: 'Config',
    },
  },
  // The request pipeline
  {
    slug: 'request-lifecycle',
    title: 'The request lifecycle',
    summary: 'Middleware, guards, interceptors, pipes, the handler, interceptors again, then filters: each layer printed as the request passes through it.',
    track: 'nest-pipeline',
    topic: 'Pipeline',
    minutes: 10,
    tone: 'stack',
    scene: [[0.3, 1.7, 0.2, 0.35, 0.4, 0.35, 'webapi'], [0.8, 1.2, 0, 0.12, 1.4, 0.9], [1.4, 1.2, 0, 0.12, 1.4, 0.9], [2, 1.2, 0, 0.12, 1.4, 0.9], [2.6, 1.2, 0, 0.12, 1.4, 0.9], [3.1, 1.5, 0, 0.7, 0.8, 0.7, 'macro']],
    az: {
      title: 'Request lifecycle',
      summary: 'Middleware, guard-lar, interceptor-lar, pipe-lar, handler, yenə interceptor-lar, sonra filter-lər: request keçdikcə hər qat çap olunur.',
      topic: 'Pipeline',
    },
  },
  {
    slug: 'pipes-and-validation',
    title: 'Pipes and validation',
    summary: 'A DTO class is not a check. Without ValidationPipe and whitelist, an extra isAdmin: true in the body goes straight into your save.',
    track: 'nest-pipeline',
    topic: 'Validation',
    minutes: 10,
    tone: 'webapi',
    scene: [[0.5, 1.3, 0, 0.6, 0.6, 0.5, 'micro'], [0.6, 2.1, 0, 0.5, 0.5, 0.4], [1.6, 1.1, 0, 0.15, 1.8, 0.9, 'neutral'], [2.4, 1.3, 0, 0.6, 0.6, 0.5, 'micro'], [2.5, 2.1, 0, 0.5, 0.5, 0.4, null, 'ghost']],
    az: {
      title: 'Pipe-lar və validation',
      summary: 'DTO class-ı yoxlama deyil. ValidationPipe və whitelist olmadan body-dəki əlavə isAdmin: true birbaşa save-ə gedir.',
      topic: 'Validation',
    },
  },
  {
    slug: 'guards-and-roles',
    title: 'Guards and roles',
    summary: 'A guard returns true or false before the handler runs: 403 by default, 401 if you throw it. A global guard needs a @Public() way out.',
    track: 'nest-pipeline',
    topic: 'Auth',
    minutes: 10,
    tone: 'macro',
    scene: [[1.5, 1, 0, 0.3, 0.3, 1.1, 'neutral'], [1.55, 1.3, 0.6, 0.2, 1.3, 0.15], [1.5, 2.6, 0, 0.3, 0.3, 1.1, 'neutral'], [0.5, 1.7, 0, 0.6, 0.6, 0.5, 'webapi'], [2.6, 1.4, 0, 1, 1.2, 0.8, 'stack', 'ghost']],
    az: {
      title: 'Guard-lar və rollar',
      summary: 'Guard handler işləməzdən əvvəl true və ya false qaytarır: default olaraq 403, özün atsan 401. Qlobal guard-a @Public() çıxış yolu lazımdır.',
      topic: 'Auth',
    },
  },
  {
    slug: 'interceptors',
    title: 'Interceptors',
    summary: 'An interceptor wraps the handler: code before it, an RxJS stream after it. Time it, reshape the result, or cut it off with a timeout.',
    track: 'nest-pipeline',
    topic: 'Interceptors',
    minutes: 10,
    tone: 'micro',
    scene: [[1, 0.85, 0, 2, 0.15, 1.15], [1, 1, 0, 2, 2, 0.15], [1.4, 1.4, 0.15, 1.2, 1.2, 0.7, 'macro'], [1, 1, 1, 2, 2, 0.15]],
    az: {
      title: 'Interceptor-lar',
      summary: 'Interceptor handler-i bükür: ondan əvvəl kod, ondan sonra RxJS stream-i. Vaxtını ölç, nəticəni yenidən formalaşdır və ya timeout ilə kəs.',
      topic: 'Interceptor-lar',
    },
  },
  {
    slug: 'exception-filters',
    title: 'Exception filters',
    summary: 'An HttpException becomes its status code. Any other error becomes a plain 500, and a careless filter sends the stack trace to the client.',
    track: 'nest-pipeline',
    topic: 'Errors',
    minutes: 9,
    tone: 'neutral',
    scene: [[1.5, 1.5, 0, 1, 1, 0.5, 'webapi'], [0.9, 0.9, 0.8, 2.2, 2.2, 0.15], [1.2, 1.2, 1.3, 0.5, 0.5, 0.4, 'webapi'], [2, 1.6, 1.3, 0.5, 0.5, 0.4, 'stack']],
    az: {
      title: 'Exception filter-lər',
      summary: 'HttpException öz status code-una çevrilir. Hər başqa error adi 500 olur, diqqətsiz filter isə stack trace-i client-ə göndərir.',
      topic: 'Error-lar',
    },
  },
  // Running it for real
  {
    slug: 'request-context',
    title: 'Request context',
    summary: 'A request id that every log line can read, without making half the app request-scoped: AsyncLocalStorage set once in middleware.',
    track: 'nest-real',
    topic: 'Context',
    minutes: 10,
    tone: 'stack',
    scene: [[0.8, 0.8, 0, 2.4, 0.4, 0.2, 'neutral'], [0.8, 1.5, 0, 2.4, 0.4, 0.2, 'neutral'], [0.8, 2.2, 0, 2.4, 0.4, 0.2, 'neutral'], [0.9, 0.85, 0.2, 0.3, 0.3, 0.3], [0.9, 1.55, 0.2, 0.3, 0.3, 0.3], [0.9, 2.25, 0.2, 0.3, 0.3, 0.3], [0.95, 0.85, 0.5, 0.2, 1.7, 0.1]],
    az: {
      title: 'Request context',
      summary: 'Tətbiqin yarısını request-scoped etmədən hər log sətrinin oxuya biləcəyi request id: middleware-də bir dəfə qurulan AsyncLocalStorage.',
      topic: 'Context',
    },
  },
  {
    slug: 'transactions-across-services',
    title: 'Transactions across services',
    summary: 'Two services each take their own connection, so one commits while the other fails. Pass one transaction through, and both roll back together.',
    track: 'nest-real',
    topic: 'Transactions',
    minutes: 11,
    tone: 'webapi',
    scene: [[1.9, 0.4, 0, 0.8, 0.8, 0.7], [0.4, 1.9, 0, 0.8, 0.8, 0.7], [1.6, 1.6, 0, 1.4, 1.4, 0.5, 'neutral'], [1.7, 1.7, 0.5, 0.55, 1.2, 0.15, 'micro'], [2.35, 1.7, 0.5, 0.55, 1.2, 0.15, null, 'ghost']],
    az: {
      title: 'Service-lər arası transaction-lar',
      summary: 'İki service hər biri öz connection-ını götürür, ona görə biri commit edir, digəri fail olur. Bir transaction ötür, ikisi birlikdə rollback olsun.',
      topic: 'Transaction-lar',
    },
  },
  {
    slug: 'lifecycle-and-shutdown',
    title: 'Startup and shutdown',
    summary: 'onModuleInit runs before the app listens, and onApplicationShutdown only runs if you enable shutdown hooks. Otherwise the pool is never closed.',
    track: 'nest-real',
    topic: 'Lifecycle',
    minutes: 10,
    tone: 'macro',
    scene: [[0.4, 1.5, 0, 0.7, 1, 0.4, 'micro'], [1.1, 1.5, 0, 1.8, 1, 0.9], [2.9, 1.5, 0, 0.7, 1, 0.4, 'webapi', 'ghost']],
    az: {
      title: 'Startup və shutdown',
      summary: 'onModuleInit tətbiq dinləməzdən əvvəl işləyir, onApplicationShutdown isə yalnız shutdown hook-ları açsan işləyir. Əks halda pool heç vaxt bağlanmır.',
      topic: 'Lifecycle',
    },
  },
  {
    slug: 'testing-modules',
    title: 'Testing modules',
    summary: 'Test.createTestingModule builds the real graph with the parts you swap. overrideProvider replaces a dependency; a forgotten one still calls the real thing.',
    track: 'nest-real',
    topic: 'Testing',
    minutes: 10,
    tone: 'micro',
    scene: [[0.5, 1.5, 0, 0.9, 0.9, 0.7], [1.4, 1.85, 0.2, 0.8, 0.2, 0.12, 'neutral'], [2.2, 1.5, 0, 0.9, 0.9, 0.7, 'stack'], [2.2, 1.5, 1, 0.9, 0.9, 0.7, null, 'ghost']],
    az: {
      title: 'Testing module-ları',
      summary: 'Test.createTestingModule əvəz etdiyin hissələrlə real qrafı qurur. overrideProvider asılılığı dəyişir; unudulan isə yenə realı çağırır.',
      topic: 'Testing',
    },
  },
  {
    slug: 'events-vs-queues',
    title: 'Events versus queues',
    summary: 'An in-process event is gone if the app crashes before the listener runs. A queue keeps the job until someone finishes it, and may run it twice.',
    track: 'nest-real',
    topic: 'Events',
    minutes: 10,
    tone: 'neutral',
    scene: [[1, 0.5, 0.6, 0.5, 0.5, 0.4, 'webapi', 'ghost'], [0.5, 1.8, 0, 3, 0.8, 0.12], [0.7, 1.95, 0.12, 0.5, 0.5, 0.4, 'macro'], [1.4, 1.95, 0.12, 0.5, 0.5, 0.4, 'macro'], [2.1, 1.95, 0.12, 0.5, 0.5, 0.4, 'macro']],
    az: {
      title: 'Event-lər və queue-lar',
      summary: 'Tətbiq listener işləməzdən əvvəl çöksə, process daxili event itir. Queue işi kimsə bitirənə qədər saxlayır və onu iki dəfə də işlədə bilər.',
      topic: 'Event-lər',
    },
  },
]

const built: Partial<Record<string, LessonMeta['Component']>> = {
  'modules-and-providers': lazy(() => import('./modules-and-providers')),
  'decorators-and-metadata': lazy(() => import('./decorators-and-metadata')),
  'injection-scopes': lazy(() => import('./injection-scopes')),
  'circular-dependencies': lazy(() => import('./circular-dependencies')),
  'dynamic-modules': lazy(() => import('./dynamic-modules')),
  'request-lifecycle': lazy(() => import('./request-lifecycle')),
  'pipes-and-validation': lazy(() => import('./pipes-and-validation')),
  'guards-and-roles': lazy(() => import('./guards-and-roles')),
  interceptors: lazy(() => import('./interceptors')),
  'exception-filters': lazy(() => import('./exception-filters')),
  'request-context': lazy(() => import('./request-context')),
  'transactions-across-services': lazy(() => import('./transactions-across-services')),
  'lifecycle-and-shutdown': lazy(() => import('./lifecycle-and-shutdown')),
  'testing-modules': lazy(() => import('./testing-modules')),
  'events-vs-queues': lazy(() => import('./events-vs-queues')),
}

export const nestLessons: LessonMeta[] = plan.map((l) => ({ ...l, Component: built[l.slug] }))
