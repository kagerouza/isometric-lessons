import { coursePath, type CourseId } from '../courses'
import { LangLink, useLang, useT } from '../i18n'
import { ui } from '../i18n/ui'
import { nextLesson } from '../learn/lessonRef'
import { lessonKey, useProgress } from '../learn/progress'
import { lessonText } from '../lessons/registry'

const arrow = (
  <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2}>
    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Small link to the next lesson, shown under the player once the last step is reached. */
export function NextLessonLink({ course, slug }: { course: CourseId; slug: string }) {
  const t = useT()
  const lang = useLang()
  const next = nextLesson(course, slug)
  if (!next) return null
  return (
    <LangLink
      to={coursePath(course, `/lessons/${next.slug}`)}
      className="inline-flex min-h-11 items-center gap-2 self-start text-sm text-stack hover:underline"
    >
      {t(ui.nextLesson)}: {lessonText(next, lang).title}
      {arrow}
    </LangLink>
  )
}

/** The card at the end of a lesson page: the next lesson in this course, or the way out after the last one. */
export function NextLessonCard({ course, slug }: { course: CourseId; slug: string }) {
  const t = useT()
  const lang = useLang()
  const { done } = useProgress()
  const next = nextLesson(course, slug)
  const box = 'mt-20 block rounded-[var(--radius-lg)] border border-line bg-surface p-6 sm:p-8'
  if (!next) {
    return (
      <div className={box}>
        <p className="font-display text-xl font-semibold">{t(ui.lastLesson)}</p>
        <div className="mt-4 flex flex-wrap gap-x-6">
          <LangLink to={coursePath(course)} className="inline-flex min-h-11 items-center text-stack hover:underline">
            {t(ui.backToLessons)}
          </LangLink>
          <LangLink to="/paths" className="inline-flex min-h-11 items-center text-stack hover:underline">
            {t(ui.tryPaths)}
          </LangLink>
        </div>
      </div>
    )
  }
  const text = lessonText(next, lang)
  return (
    <LangLink
      to={coursePath(course, `/lessons/${next.slug}`)}
      className={`${box} group transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-stack/50`}
    >
      <p className="flex items-center gap-3 font-mono text-xs text-stack">
        {t(ui.nextLesson)}
        <span className="text-muted">
          {text.topic} · {next.minutes} {t(ui.minutes)}
        </span>
        {done[lessonKey(course, next.slug)] && <span className="ml-auto text-micro">✓ {t(ui.doneMark)}</span>}
      </p>
      <p className="mt-3 flex items-center gap-3 font-display text-2xl font-semibold tracking-tight text-ink">
        {text.title}
        <span className="text-stack transition-transform duration-150 group-hover:translate-x-1">{arrow}</span>
      </p>
      <p className="mt-2 max-w-[60ch] text-muted">{text.summary}</p>
    </LangLink>
  )
}
