import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { LangLink, useLang, useT } from '../i18n'
import { ui } from '../i18n/ui'
import { LessonThumb } from '../components/LessonThumb'
import { courseInfo, coursePath, type CourseId } from '../courses'
import { lessonsFor, lessonText, trackText, tracksFor, type LessonMeta } from '../lessons/registry'
import { builtLessons, doneCount } from '../learn/lessonRef'
import { lessonKey, useProgress } from '../learn/progress'
import { HeroScene } from './HeroScene'
import { PRACTICE } from '../components/CourseMenu'

const hero = {
  js: { kicker: ui.heroKicker, title: ui.heroTitle, body: ui.heroBody, scene: ui.heroSceneLabel, blocks: undefined },
  react: {
    kicker: ui.reactKicker,
    title: ui.reactTitle,
    body: ui.reactBody,
    scene: ui.reactSceneLabel,
    blocks: ['<App/>', 'render', 'commit', 'effect', 'setState'],
  },
  typescript: {
    kicker: ui.tsKicker,
    title: ui.tsTitle,
    body: ui.tsBody,
    scene: ui.tsSceneLabel,
    blocks: ['string', 'T', 'never', 'keyof', 'infer'],
  },
  node: {
    kicker: ui.nodeKicker,
    title: ui.nodeTitle,
    body: ui.nodeBody,
    scene: ui.nodeSceneLabel,
    blocks: ['timers', 'poll', 'check', 'nextTick', 'Buffer'],
  },
  next: {
    kicker: ui.nextKicker,
    title: ui.nextTitle,
    body: ui.nextBody,
    scene: ui.nextSceneLabel,
    blocks: ['layout', 'page', 'use cache', 'proxy', 'RSC'],
  },
  css: {
    kicker: ui.cssKicker,
    title: ui.cssTitle,
    body: ui.cssBody,
    scene: ui.cssSceneLabel,
    blocks: ['@layer', 'z-index', 'flex', 'layout', 'paint'],
  },
  dsa: {
    kicker: ui.dsaKicker,
    title: ui.dsaTitle,
    body: ui.dsaBody,
    scene: ui.dsaSceneLabel,
    blocks: ['O(n)', 'Map', 'heap', 'BFS', 'sort'],
  },
  web: {
    kicker: ui.webKicker,
    title: ui.webTitle,
    body: ui.webBody,
    scene: ui.webSceneLabel,
    blocks: ['DNS', 'TLS', 'HTTP/2', 'worker', '#shadow'],
  },
  debug: {
    kicker: ui.debugKicker,
    title: ui.debugTitle,
    body: ui.debugBody,
    scene: ui.debugSceneLabel,
    blocks: ['at main', 'flame', 'heap', 'retainer', 'leak'],
  },
  pg: {
    kicker: ui.pgKicker,
    title: ui.pgTitle,
    body: ui.pgBody,
    scene: ui.pgSceneLabel,
    blocks: ['B-tree', 'xmin', 'lock', 'MVCC', 'plan'],
  },
  conc: {
    kicker: ui.concKicker,
    title: ui.concTitle,
    body: ui.concBody,
    scene: ui.concSceneLabel,
    blocks: ['await', 'mutex', 'retry', 'key', 'outbox'],
  },
  sec: {
    kicker: ui.secKicker,
    title: ui.secTitle,
    body: ui.secBody,
    scene: ui.secSceneLabel,
    blocks: ['OR 1=1', '<script>', 'scrypt', 'SameSite', 'PKCE'],
  },
  testing: {
    kicker: ui.testingKicker,
    title: ui.testingTitle,
    body: ui.testingBody,
    scene: ui.testingSceneLabel,
    blocks: ['✔ pass', 'await', 'mock', 'expect', '✖ fail'],
  },
  git: {
    kicker: ui.gitKicker,
    title: ui.gitTitle,
    body: ui.gitBody,
    scene: ui.gitSceneLabel,
    blocks: ['blob', 'tree', 'commit', 'HEAD', 'main'],
  },
  ship: {
    kicker: ui.shipKicker,
    title: ui.shipTitle,
    body: ui.shipBody,
    scene: ui.shipSceneLabel,
    blocks: ['build', 'v1', 'v2', 'p99', 'deploy'],
  },
  electron: {
    kicker: ui.electronKicker,
    title: ui.electronTitle,
    body: ui.electronBody,
    scene: ui.electronSceneLabel,
    blocks: ['main', 'preload', 'page', 'ipc', 'app'],
  },
  rn: {
    kicker: ui.rnKicker,
    title: ui.rnTitle,
    body: ui.rnBody,
    scene: ui.rnSceneLabel,
    blocks: ['JS', 'UI', 'View', 'FlatList', 'Hermes'],
  },
  llm: {
    kicker: ui.llmKicker,
    title: ui.llmTitle,
    body: ui.llmBody,
    scene: ui.llmSceneLabel,
    blocks: ['prompt', 'token', 'tool', 'cache', 'eval'],
  },
} as const

export function Home({ course }: { course: CourseId }) {
  const reduce = useReducedMotion()
  const location = useLocation()
  const t = useT()
  const lang = useLang()
  const copy = hero[course]
  const tracks = tracksFor(course)
  const lessons = lessonsFor(course)
  const { done } = useProgress()
  const built = builtLessons(course)
  const finished = doneCount(done, course)
  // Once something is done, the main button picks up at the first lesson not done yet.
  const resume = finished > 0 ? built.find((l) => !done[lessonKey(course, l.slug)]) : undefined

  useEffect(() => {
    document.title = courseInfo[course].docTitle
  }, [course])

  // Hash routing owns the URL fragment, so in-page jumps use ?section=… instead of #….
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('section')
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  }, [location.key, location.search, reduce])
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
        }

  return (
    <>
      <section className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 pb-16 pt-14 sm:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_1.1fr] lg:py-0">
        <div>
          <motion.p {...enter(0)} className="font-mono text-xs uppercase tracking-[0.14em] text-stack">
            {t(copy.kicker)}
          </motion.p>
          <motion.h1
            {...enter(0.06)}
            className="mt-4 font-display text-[clamp(2.4rem,5.2vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance"
          >
            {t(copy.title)}
          </motion.h1>
          <motion.p {...enter(0.12)} className="mt-6 max-w-[48ch] text-lg leading-relaxed text-muted">
            {t(copy.body)}
          </motion.p>
          <motion.div {...enter(0.18)} className="mt-9 flex flex-wrap gap-3">
            <LangLink
              to={coursePath(course, `/lessons/${(resume ?? lessons[0]).slug}`)}
              className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-md)] bg-stack px-5 font-medium text-[#1c1203] transition-[transform,background-color] duration-150 hover:bg-[#fbbf24] active:scale-[0.97]"
            >
              {resume ? `${t(ui.heroContinue)}: ${lessonText(resume, lang).title}` : t(ui.heroCta)}
              <svg
                viewBox="0 0 24 24"
                width={18}
                height={18}
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </LangLink>
            <LangLink
              to={coursePath(course, '/?section=lessons')}
              className="inline-flex h-12 items-center rounded-[var(--radius-md)] border border-line px-5 text-ink transition-[transform,border-color] duration-150 hover:border-muted active:scale-[0.97]"
            >
              {t(ui.heroBrowse)}
            </LangLink>
          </motion.div>
        </div>
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroScene labels={copy.blocks} label={t(copy.scene)} />
        </motion.div>
      </section>

      {/* The cross-course practice pages, also in the navbar's Practice menu. */}
      <section aria-labelledby="practice-title" className="mx-auto max-w-[1240px] px-5 pb-16 sm:px-8">
        <h2 id="practice-title" className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-stack">
          {t(ui.navPractice)}
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {PRACTICE.map((p) => (
            <li key={p.to}>
              <LangLink
                to={p.to}
                className="group flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-5 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-stack/50"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-lg font-semibold text-ink">{t(p.label)}</span>
                  <span className="shrink-0 font-mono text-xs text-muted">{t(p.meta)}</span>
                </span>
                <span className="mt-2 text-[15px] text-muted">{t(p.blurb)}</span>
              </LangLink>
            </li>
          ))}
        </ul>
      </section>

      <section id="lessons" className="mx-auto max-w-[1240px] scroll-mt-8 px-5 pb-28 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-14">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t(ui.lessonsTitle)}</h2>
            {finished > 0 && (
              <p className="mt-2 font-mono text-xs text-micro">
                {finished} / {built.length} {t(ui.doneMark)}
              </p>
            )}
          </div>
          <p className="max-w-[44ch] text-muted">{t(ui.lessonsIntro)}</p>
        </div>
        <div className="space-y-16">
          {tracks.map((tr, ti) => {
            const tt = trackText(tr, lang)
            return (
              <section key={tr.id} aria-labelledby={`track-${tr.id}`}>
                <div className="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-mono text-xs text-stack">
                    {t(ui.track)} {ti + 1}
                  </span>
                  <h3 id={`track-${tr.id}`} className="font-display text-xl font-semibold tracking-tight">
                    {tt.title}
                  </h3>
                  <p className="w-full text-muted sm:w-auto">{tt.blurb}</p>
                </div>
                <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {lessons
                    .filter((l) => l.track === tr.id)
                    .map((l) => (
                      <LessonCard key={l.slug} lesson={l} index={lessons.indexOf(l)} course={course} />
                    ))}
                </ul>
              </section>
            )
          })}
        </div>
      </section>
    </>
  )
}

function LessonCard({ lesson: l, index, course }: { lesson: LessonMeta; index: number; course: CourseId }) {
  const [hover, setHover] = useState(false)
  const progress = useProgress()
  const done = Boolean(progress.done[lessonKey(course, l.slug)])
  const started = !done && (progress.at[lessonKey(course, l.slug)] ?? 0) > 0
  const t = useT()
  const text = lessonText(l, useLang())
  const ready = !!l.Component
  const body = (
    <>
      <div className="aspect-[16/9] w-full border-b border-line bg-[radial-gradient(100%_100%_at_50%_0%,#142033_0%,var(--surface)_75%)] p-6">
        <LessonThumb tone={l.tone} playing={hover && ready} />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="flex items-center gap-3 font-mono text-xs text-muted">
          <span>{String(index + 1).padStart(2, '0')}</span>
          <span>{text.topic}</span>
          <span>
            {l.minutes} {t(ui.minutes)}
          </span>
          {!ready && <span className="ml-auto rounded-full border border-line px-2 py-0.5">{t(ui.planned)}</span>}
          {done && <span className="ml-auto text-micro">✓ {t(ui.doneMark)}</span>}
          {started && (
            <span className="ml-auto inline-flex items-center gap-1.5 text-stack">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-stack" />
              {t(ui.inProgress)}
            </span>
          )}
        </p>
        <h4 className="mt-3 font-display text-lg font-semibold leading-snug tracking-tight text-ink">{text.title}</h4>
        <p className="mt-2 text-[15px] text-muted">{text.summary}</p>
      </div>
    </>
  )
  const cls =
    'flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface transition-[transform,border-color] duration-200'
  return (
    <li>
      {ready ? (
        <LangLink
          to={coursePath(course, `/lessons/${l.slug}`)}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          className={`${cls} hover:-translate-y-0.5 hover:border-stack/50`}
        >
          {body}
        </LangLink>
      ) : (
        <div className={`${cls} opacity-60`} aria-disabled="true">
          {body}
        </div>
      )}
    </li>
  )
}
