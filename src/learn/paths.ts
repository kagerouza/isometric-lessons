import { checkRefs, ref, type LessonRef } from './lessonRef'

/** A route through lessons from several courses, in the order to take them. */
export interface LearningPath {
  id: string
  title: { en: string; az: string }
  /** Who it is for and what they come away with. */
  blurb: { en: string; az: string }
  lessons: LessonRef[]
}

const list = (s: string) => s.trim().split(/\s+/).map(ref)

export const paths: LearningPath[] = [
  {
    id: 'frontend',
    title: { en: 'Frontend', az: 'Frontend' },
    blurb: {
      en: 'For people building UIs in React and Next.js: why components re-render, how types and CSS really resolve, and what the browser does with your requests.',
      az: 'React və Next.js ilə UI quranlar üçün: komponentlər niyə yenidən render olunur, type-lar və CSS əslində necə həll olunur, brauzer request-lərinlə nə edir.',
    },
    lessons: list(`
      js/equality-coercion js/event-loop js/closures js/promises-internals js/promise-combinators js/debounce-throttle
      react/components-render react/why-rerender react/effect-timing react/stale-closures react/fetch-races react/no-effect-needed
      react/forms-error-boundaries react/memoization
      react/transitions react/suspense-use
      typescript/narrowing typescript/discriminated-unions typescript/generics typescript/runtime-validation
      css/cascade-order css/stacking-contexts css/layout-thrashing
      web/dom-events web/accessibility-tree web/web-vitals web/browser-storage web/caching web/cors web/cookies
      next/client-boundary next/static-vs-dynamic next/server-actions
      debug/network-waterfall debug/detached-dom testing/behaviour-not-implementation`),
  },
  {
    id: 'backend',
    title: { en: 'Backend', az: 'Backend' },
    blurb: {
      en: 'For people writing Node services on PostgreSQL: the event loop under load, indexes and transactions, races and retries, and shipping without dropping requests.',
      az: 'PostgreSQL üzərində Node servisləri yazanlar üçün: yük altında event loop, index-lər və transaction-lar, race-lər və retry-lar, request itirmədən deploy.',
    },
    lessons: list(`
      node/esm-cjs-interop node/loop-phases node/blocking-the-loop node/backpressure node/graceful-shutdown
      pg/btree-indexes pg/reading-plans pg/join-algorithms pg/window-functions pg/jsonb-gin pg/n-plus-one pg/transactions pg/isolation-levels pg/lost-updates
      pg/safe-migrations pg/connection-pooling
      conc/check-then-act conc/retries-backoff conc/idempotency-keys conc/outbox
      sec/sql-injection sec/ssrf sec/broken-authorization sec/password-hashing
      ship/containers ship/health-checks ship/two-versions-at-once ship/feature-flags ship/tracing-canaries
      debug/structured-logs debug/heap-snapshots`),
  },
  {
    id: 'apps',
    title: { en: 'Mobile and desktop', az: 'Mobil və desktop' },
    blurb: {
      en: 'For people shipping React Native or Electron apps: one JS thread and what blocks it, what crosses between processes, and updating an app that is already installed.',
      az: 'React Native və ya Electron tətbiqləri buraxanlar üçün: bir JS thread-i və onu nə bloklayır, process-lər arasında nə keçir, artıq quraşdırılmış tətbiqi yeniləmək.',
    },
    lessons: list(`
      js/event-loop js/workers-atomics react/why-rerender react/effect-timing
      rn/two-threads rn/rerenders-and-commits rn/flatlist-tuning rn/native-driver rn/screens-stay-mounted
      rn/app-state rn/storage-and-secrets rn/ota-updates
      electron/main-and-renderer electron/preload-and-isolation electron/what-crosses-ipc electron/freezing-main
      electron/exposing-too-much electron/auto-update
      ship/stale-clients sec/secrets`),
  },
  {
    id: 'llm',
    title: { en: 'Building with LLMs', az: 'LLM ilə qurmaq' },
    blurb: {
      en: 'For people adding a language model to a product: what tokens and the window cost, the tool loop your code runs, output you check, and the attacks and failures to plan for.',
      az: 'Məhsula dil modeli əlavə edənlər üçün: token-lərin və window-un qiyməti, kodunun işlətdiyi tool dövrü, yoxladığın output, planlaşdırmalı olduğun hücumlar və fail-lər.',
    },
    lessons: list(`
      llm/tokens llm/context-window llm/sampling llm/grounding llm/prompts-are-code
      llm/structured-output llm/tool-loop llm/streaming llm/embeddings llm/rag-chunking llm/cost-and-caching
      sec/xss llm/prompt-injection llm/too-much-power conc/retries-backoff llm/failures llm/evals`),
  },
  {
    id: 'review',
    title: { en: 'Reviewing AI-written code', az: 'AI-ın yazdığı kodu review etmək' },
    blurb: {
      en: 'For people who approve code they did not write: the holes plausible code hides, and the evidence (a trace, a count, a plan, a test that goes red) that settles a review.',
      az: 'Özlərinin yazmadığı kodu approve edənlər üçün: inandırıcı kodun gizlətdiyi boşluqlar və review-u həll edən sübut (trace, say, plan, qırmızıya dönən test).',
    },
    lessons: list(`
      testing/tests-that-cannot-fail debug/stack-traces debug/minimal-repro
      conc/check-then-act conc/double-submits pg/lost-updates pg/n-plus-one
      sec/xss sec/broken-authorization sec/review-endpoint nest/pipes-and-validation
      react/stale-closures testing/review-test-suite git/secrets-in-history git/reviewing-history
      ship/review-deploy shell/reviewing-pasted-commands llm/prompt-injection electron/review-electron-app rn/review-rn-screen debug/debugging-session`),
  },
]

for (const p of paths) checkRefs(`path ${p.id}`, p.lessons)
