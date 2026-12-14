import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { courseInfo, coursePath, type CourseId } from '../courses'
import { localePath, useLang, useT } from '../i18n'
import { lessons, tracks, type LessonMeta } from '../lessons/registry'

const copy = {
  open: { en: 'Search lessons', az: 'Dərslərdə axtar' },
  placeholder: {
    en: 'Search every course: "n+1", "closure", "ipc"…',
    az: 'Bütün kurslarda axtar: "n+1", "closure", "ipc"…',
  },
  none: { en: 'No lesson matches.', az: 'Uyğun dərs yoxdur.' },
  hint: { en: '↑ ↓ to move, Enter to open, Esc to close', az: '↑ ↓ keçmək, Enter açmaq, Esc bağlamaq üçün' },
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
    { lesson: l, course, text: low(parts.filter(Boolean).join(' \n ')), title: low(`${l.title} ${l.az?.title ?? ''}`) },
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
    .slice(0, 12)
    .map((r) => r.e)
}

/**
 * Navbar search over every built lesson's title, summary and topic in both languages. Opens with the button, "/" or
 * Ctrl/⌘+K, in a native modal <dialog> (focus stays inside, Esc closes).
 */
export function Search() {
  const t = useT()
  const lang = useLang()
  const navigate = useNavigate()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const results = useMemo(() => find(query), [query])
  const listId = useId()

  const open = () => {
    dialog.current?.showModal()
    input.current?.select()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (e: Entry) => {
    dialog.current?.close()
    navigate(localePath(lang, coursePath(e.course, `/lessons/${e.lesson.slug}`)))
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={t(copy.open)}
        aria-keyshortcuts="/ Control+K"
        title={`${t(copy.open)} (/)`}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-line text-muted transition-colors duration-150 hover:border-muted hover:text-ink"
      >
        <svg
          viewBox="0 0 24 24"
          width={18}
          height={18}
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" strokeLinecap="round" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-label={t(copy.open)}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-0 mx-auto mt-[10vh] w-[min(40rem,calc(100vw-2rem))] max-w-none rounded-[var(--radius-lg)] border border-line bg-bg p-0 text-ink shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <svg
            viewBox="0 0 24 24"
            width={18}
            height={18}
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="shrink-0 text-muted"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" strokeLinecap="round" />
          </svg>
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
            aria-label={t(copy.open)}
            placeholder={t(copy.placeholder)}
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
              } else if (e.key === 'Enter' && results[active]) {
                e.preventDefault()
                go(results[active])
              }
            }}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70"
          />
        </div>
        {query.trim() && (
          <>
            <p className="sr-only" aria-live="polite">
              {results.length} {t(copy.results)}
            </p>
            {results.length ? (
              <ul id={listId} role="listbox" aria-label={t(copy.open)} className="max-h-[60vh] overflow-y-auto p-2">
                {results.map((r, i) => {
                  const az = lang === 'az'
                  return (
                    <li
                      key={`${r.course}/${r.lesson.slug}`}
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={i === active}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(r)}
                      className={`cursor-pointer rounded-[var(--radius-md)] px-3 py-2.5 ${
                        i === active ? 'bg-stack/15 shadow-[inset_2px_0_0_var(--color-stack)]' : ''
                      }`}
                    >
                      <span className="block font-mono text-xs text-stack">
                        {courseInfo[r.course].label} · {(az && r.lesson.az?.topic) || r.lesson.topic}
                      </span>
                      <span className="mt-0.5 block font-medium">{(az && r.lesson.az?.title) || r.lesson.title}</span>
                      <span className="mt-0.5 block truncate text-sm text-muted">
                        {(az && r.lesson.az?.summary) || r.lesson.summary}
                      </span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="px-4 py-6 text-muted">{t(copy.none)}</p>
            )}
          </>
        )}
        <p className="border-t border-line px-4 py-2 font-mono text-[11px] text-muted">{t(copy.hint)}</p>
      </dialog>
    </>
  )
}
