import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { LangLink, useLang, useT } from '../i18n'
import { ui } from '../i18n/ui'
import { LessonScene } from '../components/LessonScene'
import { CourseIcon } from '../components/CourseIcon'
import { courseInfo, coursePath, type CourseId } from '../courses'
import { lessonsFor, lessonText, trackText, tracksFor, type LessonMeta } from '../lessons/registry'
import { builtLessons, doneCount } from '../learn/lessonRef'
import { lessonKey, useProgress } from '../learn/progress'
import { HeroScene } from './HeroScene'
import { PracticeStrip } from '../components/PracticeStrip'
import { hero } from './courseHero'
import { courseTheme } from '../courseColors'
import type { CSSProperties } from 'react'

export function Home({ course }: { course: CourseId }) {
  const reduce = useReducedMotion()
  const location = useLocation()
  const t = useT()
  const lang = useLang()
  const copy = hero[course]
  const theme = courseTheme(course)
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
    <div
      style={
        {
          '--course': theme.accent,
          '--course-text': theme.text,
          '--course-on': theme.on,
        } as CSSProperties
      }
    >
      <div
        className="relative overflow-hidden border-b border-line"
        style={{ background: `linear-gradient(160deg, ${theme.bandTop} 0%, ${theme.bandDeep} 55%, var(--bg) 100%)` }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-16 lg:right-[4%] lg:top-[8%]"
          style={{ opacity: theme.mark }}
        >
          <CourseIcon course={course} className="size-[min(40rem,110vw)]" />
        </div>
        <section className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-5 pb-16 pt-14 sm:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_1.1fr] lg:py-0">
          <div>
            <motion.p {...enter(0)} className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--course-text)]">
              {t(copy.kicker)}
            </motion.p>
            <motion.h1
              {...enter(0.06)}
              className="mt-4 font-display text-[clamp(2.4rem,5.2vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance"
            >
              {t(copy.title)}
            </motion.h1>
            <motion.p {...enter(0.12)} className="mt-6 max-w-[48ch] text-lg leading-relaxed text-[#c9d4e2]">
              {t(copy.body)}
            </motion.p>
            <motion.div {...enter(0.18)} className="mt-9 flex flex-wrap gap-3">
              <LangLink
                to={coursePath(course, `/lessons/${(resume ?? lessons[0]).slug}`)}
                className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--course)] px-5 font-medium text-[var(--course-on)] transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.97]"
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
                className="inline-flex h-12 items-center rounded-[var(--radius-md)] border border-white/20 px-5 text-ink transition-[transform,border-color] duration-150 hover:border-white/50 active:scale-[0.97]"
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
      </div>

      <div className="pt-12">
        <PracticeStrip />
      </div>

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
                  <span className="font-mono text-xs text-[var(--course-text)]">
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
    </div>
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
      <div className="relative aspect-[16/9] w-full border-b border-line bg-[radial-gradient(100%_100%_at_50%_0%,#142033_0%,var(--surface)_75%)] p-3">
        <LessonScene scene={l.scene} tone={l.tone} playing={hover && ready} />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-bg/75 py-1 pl-2 pr-2.5 font-mono text-xs text-ink">
          <CourseIcon course={course} className="size-3.5" />
          {courseInfo[course].label}
        </span>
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
          className={`${cls} hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--course)_55%,transparent)]`}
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
