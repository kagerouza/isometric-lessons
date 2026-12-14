import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { courseInfo, coursePath, type CourseId } from '../courses'
import { localePath, useLang, useT } from '../i18n'
import { lessons, tracks, type LessonMeta } from '../lessons/registry'

const copy = {
  open: { en: 'Search lessons', az: 'Dərslərdə axtar' },
  close: { en: 'Close search', az: 'Axtarışı bağla' },
  placeholder: { en: 'Search lessons…', az: 'Dərslərdə axtar…' },
  none: { en: 'No lesson matches.', az: 'Uyğun dərs yoxdur.' },
  results: { en: 'results', az: 'nəticə' },
}

interface Entry {
  lesson: LessonMeta
  course: CourseId
  /** Lowercased English and Azerbaijani title, summary and topic, plus the course name. */
  text: string
  title: string
}

const courseOfTrack = new Map(tracks.map((t) => [t.id, t.course]))
const low = (s: string) => s.toLocaleLowerCase('en')
const index: Entry[] = lessons.flatMap((l) => {
  const course = courseOfTrack.get(l.track)
  if (!course || !l.Component) return []
  const parts = [l.title, l.summary, l.topic, l.az?.title, l.az?.summary, l.az?.topic, courseInfo[course].label]
  return [
    {
      lesson: l,
      course,
      text: low(parts.filter(Boolean).join(' \n ')),
      title: low(`${l.title} ${l.az?.title ?? ''}`),
    },
  ]
})

/** Every word must appear somewhere; title hits rank first, then the order of the courses. */
function find(query: string) {
  const words = low(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return index
    .filter((e) => words.every((w) => e.text.includes(w)))
    .map((e, i) => ({ e, score: words.filter((w) => e.title.includes(w)).length * 1000 - i }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((r) => r.e)
}

/**
 * Navbar search over every built lesson's title, summary and topic in both languages. The magnifier (or "/" or
 * Ctrl/⌘+K) opens a field in its place; results drop down under it and Enter opens the highlighted one. From 2xl the
 * field sits inline and the menus make room; below that it slides out over them. Esc, × or a click outside closes it.
 */
export function Search() {
  const t = useT()
  const lang = useLang()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const results = useMemo(() => find(query), [query])
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const refocusButton = useRef(false)

  const close = (refocus = false) => {
    setOpen(false)
    setQuery('')
    setActive(0)
    refocusButton.current = refocus
  }

  // The button only exists again after the field closes: give it focus then (Esc, ×).
  useEffect(() => {
    if (open || !refocusButton.current) return
    refocusButton.current = false
    button.current?.focus()
  }, [open])

  // Opening a lesson changes the route: close.
  useEffect(() => close(), [pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!open) return
    input.current?.focus()
    const away = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) close()
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('focusin', away)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('focusin', away)
    }
  }, [open])

  const go = (e: Entry) => navigate(localePath(lang, coursePath(e.course, `/lessons/${e.lesson.slug}`)))
  const showList = open && query.trim().length > 0

  return (
    <div ref={box} className="relative flex min-w-11 justify-end">
      {!open && (
        <button
          ref={button}
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t(copy.open)}
          aria-keyshortcuts="/ Control+K"
          title={`${t(copy.open)} (/)`}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-line text-muted transition-colors duration-150 hover:border-muted hover:text-ink"
        >
          <Glass />
        </button>
      )}
      <AnimatePresence>
        {open && (
          <motion.form
            role="search"
            initial={{ opacity: 0, width: 44 }}
            animate={{ opacity: 1, width: 'var(--search-w)' }}
            exit={{ opacity: 0, width: 44, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={(e) => {
              e.preventDefault()
              if (results[active]) go(results[active])
            }}
            className="absolute right-0 top-1/2 z-40 flex h-11 -translate-y-1/2 items-center gap-2 rounded-[var(--radius-md)] border border-line bg-bg pl-3 transition-[border-color,box-shadow] duration-150 focus-within:border-stack/50 focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--zone-stack)_12%,transparent)] [--search-w:min(22rem,calc(100vw-8rem))] 2xl:static 2xl:translate-y-0"
          >
            <Glass className="shrink-0 text-muted" />
            <input
              ref={input}
              type="text"
              role="combobox"
              aria-expanded={showList}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={showList && results.length ? `${listId}-${active}` : undefined}
              aria-label={t(copy.open)}
              placeholder={t(copy.placeholder)}
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(0)
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  setActive((a) => Math.min(a + 1, results.length - 1))
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault()
                  setActive((a) => Math.max(a - 1, 0))
                } else if (e.key === 'Escape') {
                  e.preventDefault()
                  close(true)
                }
              }}
              className="search-input h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
            />
            <button
              type="button"
              onClick={() => close(true)}
              aria-label={t(copy.close)}
              className="inline-flex size-11 shrink-0 items-center justify-center text-muted hover:text-ink"
            >
              <svg
                viewBox="0 0 24 24"
                width={16}
                height={16}
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </motion.form>
        )}
      </AnimatePresence>
      {showList && (
        <div className="absolute right-0 top-[calc(100%+0.75rem)] z-40 w-[min(26rem,calc(100vw-1.5rem))] overflow-hidden rounded-[var(--radius-md)] border border-line bg-bg/95 shadow-2xl backdrop-blur max-sm:fixed max-sm:inset-x-3 max-sm:top-[4.25rem] max-sm:w-auto">
          <p className="sr-only" aria-live="polite">
            {results.length} {t(copy.results)}
          </p>
          {results.length ? (
            <ul id={listId} role="listbox" aria-label={t(copy.open)} className="max-h-[70vh] overflow-y-auto p-1.5">
              {results.map((r, i) => {
                const az = lang === 'az'
                return (
                  <li
                    key={`${r.course}/${r.lesson.slug}`}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => go(r)}
                    className={`cursor-pointer rounded-[var(--radius-sm)] px-3 py-2 ${
                      i === active ? 'bg-stack/15 shadow-[inset_2px_0_0_var(--color-stack)]' : ''
                    }`}
                  >
                    <span className="block text-sm font-medium text-ink">
                      {(az && r.lesson.az?.title) || r.lesson.title}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-xs text-muted">
                      {courseInfo[r.course].label} · {(az && r.lesson.az?.topic) || r.lesson.topic}
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="px-4 py-3 text-sm text-muted">{t(copy.none)}</p>
          )}
        </div>
      )}
    </div>
  )
}

function Glass({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className={className}
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" strokeLinecap="round" />
    </svg>
  )
}
