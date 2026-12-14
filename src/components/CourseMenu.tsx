import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { COURSE_GROUPS, courseInfo, coursePath, type CourseId } from '../courses'
import { LangLink, useLang, useT } from '../i18n'
import { ui } from '../i18n/ui'
import { lessons, tracks } from '../lessons/registry'

/** Built lessons per course, for the count next to each name. */
const courseOfTrack = new Map(tracks.map((t) => [t.id, t.course]))
const lessonCount = lessons.reduce<Partial<Record<CourseId, number>>>((acc, l) => {
  const c = courseOfTrack.get(l.track)
  if (c && l.Component) acc[c] = (acc[c] ?? 0) + 1
  return acc
}, {})

type Group = (typeof COURSE_GROUPS)[number]

/**
 * The navbar's course menus. From lg up, one menu per group of COURSE_GROUPS, its button marked when the current
 * course is in it; below lg, one menu showing the current course that holds every group (four buttons don't fit).
 */
export function CourseMenus({ course }: { course: CourseId }) {
  const t = useT()
  const lang = useLang()
  return (
    <>
      <div className="flex items-center gap-1.5 lg:hidden">
        <CourseMenu
          course={course}
          groups={COURSE_GROUPS}
          label={
            <>
              <span className="sr-only">{t(ui.navCourse)}: </span>
              {courseInfo[course].label}
            </>
          }
        />
      </div>
      <div className="hidden items-center gap-1.5 lg:flex">
        {COURSE_GROUPS.map((g) => (
          <CourseMenu
            key={g.id}
            course={course}
            groups={[g]}
            label={g.title[lang]}
            current={(g.courses as readonly CourseId[]).includes(course)}
          />
        ))}
      </div>
    </>
  )
}

/**
 * One disclosure button and its panel of courses, by group. Escape, a click outside or picking a course closes it;
 * focus goes to the current course (or the first) on open and back to the button on Escape. On phones the panel spans
 * the screen under the header.
 */
function CourseMenu({
  course,
  groups,
  label,
  current = false,
}: {
  course: CourseId
  groups: readonly Group[]
  label: React.ReactNode
  current?: boolean
}) {
  const lang = useLang()
  const single = groups.length === 1
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const { pathname } = useLocation()

  // Picking a course changes the route: close.
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const links = panel.current
    ;(links?.querySelector<HTMLElement>('[aria-current]') ?? links?.querySelector<HTMLElement>('a'))?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setOpen(false)
    }
    // Tabbing out of the panel closes it too, so it never hangs open behind the page.
    const onFocus = (e: FocusEvent) => {
      const target = e.target as Node
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('focusin', onFocus)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('focusin', onFocus)
    }
  }, [open])

  const count = (c: CourseId) => {
    const n = lessonCount[c] ?? 0
    return lang === 'az' ? `${n} dərs` : `${n} ${n === 1 ? 'lesson' : 'lessons'}`
  }

  return (
    <div className="sm:relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-current={current ? 'true' : undefined}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-11 items-center gap-2 rounded-[var(--radius-md)] border px-3 text-sm font-medium transition-colors duration-150 ${
          open ? 'border-stack/60 bg-stack/10 text-ink' : 'border-line text-ink hover:border-muted'
        }`}
      >
        {current && <span aria-hidden="true" className="size-1.5 rounded-full bg-stack" />}
        {label}
        <svg
          viewBox="0 0 16 16"
          width={14}
          height={14}
          aria-hidden="true"
          className={`text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            id={id}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className={`absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-line bg-bg/95 px-4 py-4 shadow-2xl backdrop-blur sm:inset-x-auto sm:top-[calc(100%+0.5rem)] sm:rounded-[var(--radius-md)] sm:border sm:p-5 ${
              single ? 'sm:left-0 sm:w-72' : 'sm:right-0 sm:w-[min(44rem,calc(100vw-4rem))]'
            }`}
          >
            <div className={single ? '' : 'grid gap-x-6 gap-y-5 sm:grid-cols-2'}>
              {groups.map((g) => (
                <section key={g.id} aria-labelledby={`${id}-${g.id}`}>
                  <h2
                    id={`${id}-${g.id}`}
                    className={
                      single ? 'sr-only' : 'mb-1.5 px-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted'
                    }
                  >
                    {g.title[lang]}
                  </h2>
                  <ul>
                    {g.courses.map((c) => (
                      <li key={c}>
                        <LangLink
                          to={coursePath(c)}
                          aria-current={c === course ? 'true' : undefined}
                          className={`flex min-h-11 items-center justify-between gap-3 rounded-[var(--radius-sm)] px-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-stack ${
                            c === course
                              ? 'bg-stack/15 font-medium text-ink shadow-[inset_2px_0_0_var(--color-stack)]'
                              : 'text-ink hover:bg-line/50'
                          }`}
                        >
                          <span>{courseInfo[c].label}</span>
                          <span className="font-mono text-xs text-muted">{count(c)}</span>
                        </LangLink>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
