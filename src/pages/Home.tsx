import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LessonThumb } from '../components/LessonThumb'
import { lessons, tracks, type LessonMeta } from '../lessons/registry'
import { HeroScene } from './HeroScene'

export function Home() {
  const reduce = useReducedMotion()
  const location = useLocation()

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
            Advanced JavaScript, visualised
          </motion.p>
          <motion.h1
            {...enter(0.06)}
            className="mt-4 font-display text-[clamp(2.4rem,5.2vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance"
          >
            See what the engine does with your code.
          </motion.h1>
          <motion.p {...enter(0.12)} className="mt-6 max-w-[48ch] text-lg leading-relaxed text-muted">
            Each lesson is an isometric scene you step through one line at a time: stacks push, queues fill, and the
            console prints in the order JavaScript really runs it.
          </motion.p>
          <motion.div {...enter(0.18)} className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/lessons/values-references"
              className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-md)] bg-stack px-5 font-medium text-[#1c1203] transition-[transform,background-color] duration-150 hover:bg-[#fbbf24] active:scale-[0.97]"
            >
              Start with the basics
              <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link
              to="/?section=lessons"
              className="inline-flex h-12 items-center rounded-[var(--radius-md)] border border-line px-5 text-ink transition-[transform,border-color] duration-150 hover:border-muted active:scale-[0.97]"
            >
              Browse lessons
            </Link>
          </motion.div>
        </div>
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroScene />
        </motion.div>
      </section>

      <section id="lessons" className="mx-auto max-w-[1240px] scroll-mt-8 px-5 pb-28 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-14">
          <h2 className="font-display text-3xl font-semibold tracking-tight">Lessons</h2>
          <p className="max-w-[44ch] text-muted">
            Written for developers who already ship JavaScript and want the model underneath.
          </p>
        </div>
        <div className="space-y-16">
          {tracks.map((t, ti) => (
            <section key={t.id} aria-labelledby={`track-${t.id}`}>
              <div className="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-mono text-xs text-stack">Track {ti + 1}</span>
                <h3 id={`track-${t.id}`} className="font-display text-xl font-semibold tracking-tight">
                  {t.title}
                </h3>
                <p className="w-full text-muted sm:w-auto">{t.blurb}</p>
              </div>
              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {lessons
                  .filter((l) => l.track === t.id)
                  .map((l) => (
                    <LessonCard key={l.slug} lesson={l} index={lessons.indexOf(l)} />
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </>
  )
}

function LessonCard({ lesson: l, index }: { lesson: LessonMeta; index: number }) {
  const [hover, setHover] = useState(false)
  const ready = !!l.Component
  const body = (
    <>
      <div className="aspect-[16/9] w-full border-b border-line bg-[radial-gradient(100%_100%_at_50%_0%,#142033_0%,var(--surface)_75%)] p-6">
        <LessonThumb tone={l.tone} playing={hover && ready} />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="flex items-center gap-3 font-mono text-xs text-muted">
          <span>{String(index + 1).padStart(2, '0')}</span>
          <span>{l.topic}</span>
          <span>{l.minutes} min</span>
          {!ready && <span className="ml-auto rounded-full border border-line px-2 py-0.5">planned</span>}
        </p>
        <h4 className="mt-3 font-display text-lg font-semibold leading-snug tracking-tight text-ink">{l.title}</h4>
        <p className="mt-2 text-[15px] text-muted">{l.summary}</p>
      </div>
    </>
  )
  const cls =
    'flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface transition-[transform,border-color] duration-200'
  return (
    <li>
      {ready ? (
        <Link
          to={`/lessons/${l.slug}`}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          className={`${cls} hover:-translate-y-0.5 hover:border-stack/50`}
        >
          {body}
        </Link>
      ) : (
        <div className={`${cls} opacity-60`} aria-disabled="true">
          {body}
        </div>
      )}
    </li>
  )
}
