import { MotionConfig } from 'motion/react'
import { useEffect, useState, type ComponentType } from 'react'
import { useParams } from 'react-router-dom'
import { courseInfo, type CourseId } from '../courses'
import { LangLink, useLang, useT } from '../i18n'
import { concepts } from '../learn/concepts'
import { findLesson, lessonPath, type LessonRef } from '../learn/lessonRef'
import { paths } from '../learn/paths'
import { lessonKey, resetLessons, useDocTitle, useProgress } from '../learn/progress'
import { ResetProgress } from '../components/ResetProgress'

const copy = {
  paths: { en: 'Paths', az: 'Yollar' },
  pathsIntro: {
    en: 'Routes through lessons from several courses, in the order to take them. Pick the one closest to your work; finished lessons are ticked as you go.',
    az: 'Bir neçə kursun dərslərindən keçən yollar, keçmək lazım olan ardıcıllıqla. İşinə ən yaxın olanı seç; bitirdiyin dərslər yol boyu işarələnir.',
  },
  concepts: { en: 'One idea, many runtimes', az: 'Bir ideya, çox runtime' },
  conceptsIntro: {
    en: 'The courses keep meeting the same few ideas. Each page lines one of them up across the runtimes where it appears, with the lesson that shows it.',
    az: 'Kurslar eyni bir neçə ideya ilə dəfələrlə qarşılaşır. Hər səhifə onlardan birini göründüyü runtime-lar boyu düzür, onu göstərən dərslə birlikdə.',
  },
  lessons: { en: 'lessons', az: 'dərs' },
  done: { en: 'done', az: 'bitib' },
  next: { en: 'Next', az: 'Növbəti' },
  minutes: { en: 'min', az: 'dəq' },
  carry: { en: 'What carries over', az: 'Nə keçir' },
  notFound: { en: 'Nothing here.', az: 'Burada heç nə yoxdur.' },
  reset: { en: 'Clear finished lessons', az: 'Bitmiş dərsləri sil' },
  storage: { en: 'Ticks are saved in this browser only.', az: 'İşarələr yalnız bu brauzerdə saxlanır.' },
  stepsLeft: { en: 'left', az: 'qalıb' },
}

// Each lesson's own scene, loaded on demand for the concept pages (shown at its busiest step).
const sceneModules = import.meta.glob<{ Scene: ComponentType<{ step: unknown; stepIndex: number }> }>(
  '../lessons/**/Scene.tsx',
)
const stepModules = import.meta.glob<{ steps: unknown[] }>('../lessons/**/steps.ts')
const folder = (c: CourseId, slug: string) => `../lessons/${c === 'js' ? '' : c + '/'}${slug}`

function ScenePreview({ course, slug }: LessonRef) {
  const [view, setView] = useState<{
    Scene: ComponentType<{ step: unknown; stepIndex: number }>
    steps: unknown[]
  } | null>(null)
  useEffect(() => {
    const scene = sceneModules[`${folder(course, slug)}/Scene.tsx`]
    const steps = stepModules[`${folder(course, slug)}/steps.ts`]
    if (!scene || !steps) return
    let live = true
    Promise.all([scene(), steps()]).then(([a, b]) => live && setView({ Scene: a.Scene, steps: b.steps }))
    return () => {
      live = false
    }
  }, [course, slug])
  if (!view) return null
  // The busiest step: the one with the most scene data (text and console fields left out, as they only grow).
  const size = (st: unknown) =>
    JSON.stringify(st, (k, v) => (['title', 'caption', 'line', 'out'].includes(k) ? undefined : v)).length
  const last = view.steps.reduce<number>((best, st, i) => (size(st) > size(view.steps[best]) ? i : best), 0)
  return (
    <MotionConfig reducedMotion="always">
      <view.Scene step={view.steps[last]} stepIndex={last} />
    </MotionConfig>
  )
}

const page = 'mx-auto max-w-[1040px] px-5 pb-28 pt-12 sm:px-8'
const h1 = 'font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.05] tracking-tight'

function useLessonText() {
  const lang = useLang()
  return (r: LessonRef) => {
    const l = findLesson(r.course, r.slug)
    if (!l) return { title: r.slug, summary: '', minutes: 0 }
    return {
      title: lang === 'az' ? (l.az?.title ?? l.title) : l.title,
      summary: lang === 'az' ? (l.az?.summary ?? l.summary) : l.summary,
      minutes: l.minutes,
    }
  }
}

export function PathsIndex() {
  const t = useT()
  useDocTitle(t(copy.paths))
  const { done } = useProgress()
  return (
    <div className={page}>
      <h1 className={h1}>{t(copy.paths)}</h1>
      <p className="mt-4 max-w-[62ch] text-lg text-muted">{t(copy.pathsIntro)}</p>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2">
        {paths.map((p) => {
          const n = p.lessons.filter((r) => done[lessonKey(r.course, r.slug)]).length
          return (
            <li key={p.id}>
              <LangLink
                to={`/paths/${p.id}`}
                className="flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-6 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-stack/50"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight">{t(p.title)}</h2>
                <p className="mt-2 flex-1 text-muted">{t(p.blurb)}</p>
                <Progress n={n} of={p.lessons.length} />
                <p className="mt-3 flex flex-wrap gap-1.5" aria-hidden="true">
                  {[...new Set(p.lessons.map((r) => r.course))].map((c) => (
                    <span key={c} className="rounded-full border border-line px-2 py-0.5 font-mono text-xs text-muted">
                      {courseInfo[c].short}
                    </span>
                  ))}
                </p>
              </LangLink>
            </li>
          )
        })}
      </ul>
      <ResetProgress note={copy.storage} label={copy.reset} onReset={resetLessons} />
    </div>
  )
}

function Progress({ n, of }: { n: number; of: number }) {
  const t = useT()
  return (
    <div className="mt-5">
      <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full rounded-full bg-micro" style={{ width: `${(n / of) * 100}%` }} />
      </div>
      <p className="mt-2 font-mono text-xs text-muted">
        {n} / {of} {t(copy.done)}
      </p>
    </div>
  )
}

export function PathPage() {
  const t = useT()
  const text = useLessonText()
  const { done } = useProgress()
  const { id } = useParams()
  const p = paths.find((x) => x.id === id)
  useDocTitle(p ? t(p.title) : t(copy.paths))
  if (!p) return <p className={page}>{t(copy.notFound)}</p>
  const isDone = (r: LessonRef) => Boolean(done[lessonKey(r.course, r.slug)])
  const next = p.lessons.find((r) => !isDone(r))
  const n = p.lessons.filter(isDone).length
  const left = p.lessons.filter((r) => !isDone(r)).reduce((m, r) => m + text(r).minutes, 0)
  return (
    <div className={page}>
      <nav className="mb-6 font-mono text-xs text-muted">
        <LangLink to="/paths" className="hover:text-ink">
          {t(copy.paths)}
        </LangLink>{' '}
        / <span className="text-ink">{t(p.title)}</span>
      </nav>
      <h1 className={h1}>{t(p.title)}</h1>
      <p className="mt-4 max-w-[62ch] text-lg text-muted">{t(p.blurb)}</p>
      <div className="max-w-[420px]">
        <Progress n={n} of={p.lessons.length} />
        {left > 0 && (
          <p className="mt-1 font-mono text-xs text-muted">
            ~{left} {t(copy.minutes)} {t(copy.stepsLeft)}
          </p>
        )}
      </div>
      <ol className="mt-10 space-y-2">
        {p.lessons.map((r, i) => {
          const l = text(r)
          const d = isDone(r)
          const isNext = r === next
          return (
            <li key={`${r.course}/${r.slug}`}>
              <LangLink
                to={lessonPath(r)}
                aria-current={isNext ? 'step' : undefined}
                className={`grid grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-3 rounded-[var(--radius-md)] border px-4 py-3 transition-colors duration-150 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] ${
                  isNext ? 'border-stack/60 bg-stack/10' : 'border-transparent hover:border-line hover:bg-surface'
                }`}
              >
                <span
                  className={`mt-0.5 grid size-7 place-items-center rounded-full font-mono text-xs ${
                    d ? 'bg-micro text-[#04140b]' : 'border border-line text-muted'
                  }`}
                >
                  {d ? <span aria-label={t(copy.done)}>✓</span> : i + 1}
                </span>
                <span>
                  <span className="block font-medium text-ink">{l.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{l.summary}</span>
                </span>
                <span className="col-start-2 font-mono text-xs text-muted sm:col-start-auto sm:mt-1">
                  {isNext && <span className="mr-2 text-stack">{t(copy.next)} →</span>}
                  {courseInfo[r.course].label} · {l.minutes} {t(copy.minutes)}
                </span>
              </LangLink>
            </li>
          )
        })}
      </ol>
      <ResetProgress note={copy.storage} label={copy.reset} onReset={resetLessons} />
    </div>
  )
}

export function ConceptsIndex() {
  const t = useT()
  useDocTitle(t(copy.concepts))
  return (
    <div className={page}>
      <h1 className={h1}>{t(copy.concepts)}</h1>
      <p className="mt-4 max-w-[62ch] text-lg text-muted">{t(copy.conceptsIntro)}</p>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2">
        {concepts.map((c) => (
          <li key={c.id}>
            <LangLink
              to={`/concepts/${c.id}`}
              className="flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-6 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-stack/50"
            >
              <h2 className="font-display text-2xl font-semibold tracking-tight">{t(c.title)}</h2>
              <p className="mt-2 flex-1 text-muted">{t(c.idea)}</p>
              <p className="mt-4 flex flex-wrap gap-1.5" aria-hidden="true">
                {c.appearances.map((a) => (
                  <span
                    key={a.slug}
                    className="rounded-full border border-line px-2 py-0.5 font-mono text-xs text-muted"
                  >
                    {t(a.where)}
                  </span>
                ))}
              </p>
            </LangLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ConceptPage() {
  const t = useT()
  const text = useLessonText()
  const { done } = useProgress()
  const { id } = useParams()
  const c = concepts.find((x) => x.id === id)
  useDocTitle(c ? t(c.title) : t(copy.concepts))
  if (!c) return <p className={page}>{t(copy.notFound)}</p>
  return (
    <div className={page}>
      <nav className="mb-6 font-mono text-xs text-muted">
        <LangLink to="/concepts" className="hover:text-ink">
          {t(copy.concepts)}
        </LangLink>{' '}
        / <span className="text-ink">{t(c.title)}</span>
      </nav>
      <h1 className={h1}>{t(c.title)}</h1>
      <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted">{t(c.idea)}</p>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {c.appearances.map((a) => {
          const l = text(a)
          const d = done[lessonKey(a.course, a.slug)]
          return (
            <li key={`${a.course}/${a.slug}`}>
              <LangLink
                to={lessonPath(a)}
                className="flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-stack/50"
              >
                <div
                  aria-hidden="true"
                  inert
                  className="grid aspect-[16/10] w-full place-items-center border-b border-line bg-[radial-gradient(100%_100%_at_50%_0%,#142033_0%,var(--surface)_75%)] p-3"
                >
                  <ScenePreview course={a.course} slug={a.slug} />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-2 font-mono text-xs text-stack">
                    {t(a.where)}
                    {d && <span className="ml-auto text-micro">✓ {t(copy.done)}</span>}
                  </p>
                  <p className="mt-2 text-ink">{t(a.how)}</p>
                  <p className="mt-auto pt-4 font-mono text-xs text-muted">
                    {courseInfo[a.course].label} · {l.title}
                  </p>
                </div>
              </LangLink>
            </li>
          )
        })}
      </ul>
      <section className="mt-12 rounded-[var(--radius-lg)] border border-line bg-surface-2/50 p-6">
        <h2 className="font-display text-xl font-semibold">{t(copy.carry)}</h2>
        <p className="mt-2 max-w-[70ch] text-muted">{t(c.takeaway)}</p>
      </section>
    </div>
  )
}
