import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { LangLink, useLang, useT } from '../i18n'
import { ui } from '../i18n/ui'
import { COURSE_GROUPS, courseInfo, coursePath, type CourseId } from '../courses'
import { builtLessons, doneCount } from '../learn/lessonRef'
import { useProgress } from '../learn/progress'
import { PracticeStrip } from '../components/PracticeStrip'
import { hero } from './courseHero'

/** The front page: every course by group, each with its lesson count and how far you are. */
export function Courses() {
  const t = useT()
  const lang = useLang()
  const location = useLocation()
  const { done } = useProgress()
  const all = COURSE_GROUPS.flatMap((g) => g.courses as readonly CourseId[])
  const total = all.reduce((n, c) => n + builtLessons(c).length, 0)
  const finished = all.reduce((n, c) => n + doneCount(done, c), 0)

  useEffect(() => {
    document.title = t(ui.coursesDocTitle)
  }, [t])

  // Old links to the JavaScript course's sections (/?section=…) still land there.
  if (new URLSearchParams(location.search).get('section')) {
    return <Navigate to={`${lang === 'az' ? '/az' : ''}/javascript${location.search}`} replace />
  }

  return (
    <>
      <section className="mx-auto max-w-[1240px] px-5 pb-12 pt-14 sm:px-8 sm:pt-20">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-stack">{t(ui.coursesKicker)}</p>
        <h1 className="mt-4 max-w-[20ch] font-display text-[clamp(2.2rem,4.6vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-balance">
          {t(ui.coursesTitle)}
        </h1>
        <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-muted">
          {all.length} {t(ui.coursesCount)} · {total} {t(ui.coursesLessons)}. {t(ui.coursesBody)}
        </p>
        {finished > 0 && (
          <p className="mt-4 font-mono text-xs text-micro">
            {finished} / {total} {t(ui.doneMark)}
          </p>
        )}
      </section>

      <div className="mx-auto max-w-[1240px] space-y-14 px-5 pb-16 sm:px-8">
        {COURSE_GROUPS.map((g) => (
          <section key={g.id} aria-labelledby={`group-${g.id}`}>
            <h2 id={`group-${g.id}`} className="mb-5 border-t border-line pt-8 font-display text-2xl font-semibold tracking-tight">
              {t(g.title)}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(g.courses as readonly CourseId[]).map((c) => (
                <CourseCard key={c} course={c} done={doneCount(done, c)} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <PracticeStrip />
    </>
  )
}

function CourseCard({ course, done }: { course: CourseId; done: number }) {
  const t = useT()
  const lang = useLang()
  const n = builtLessons(course).length
  const pct = n ? Math.round((done / n) * 100) : 0
  return (
    <li>
      <LangLink
        to={coursePath(course)}
        className="group flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-5 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-stack/50 active:scale-[0.99]"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="font-display text-lg font-semibold text-ink">{courseInfo[course].label}</span>
          <span className="shrink-0 font-mono text-xs text-muted">
            {done > 0 ? `${done}/${n}` : n} {lang === 'az' ? 'dərs' : n === 1 ? 'lesson' : 'lessons'}
          </span>
        </span>
        <span className="mt-2 flex-1 text-[15px] leading-snug text-muted">{t(hero[course].title)}</span>
        {done > 0 && (
          <span className="mt-4 block h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <span className="block h-full rounded-full bg-micro" style={{ width: `${pct}%` }} />
          </span>
        )}
      </LangLink>
    </li>
  )
}
