import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { COURSE_GROUPS, courseInfo, coursePath, type CourseId } from '../courses'
import { CourseIcon } from './CourseIcon'
import { localePath, useLang, useT } from '../i18n'
import { lessons, tracks } from '../lessons/registry'
import { concepts } from '../learn/concepts'
import { paths } from '../learn/paths'

type T = { en: string; az: string }
type Lang = 'en' | 'az'

const copy = {
  open: { en: 'Search lessons, paths and ideas', az: 'Dərslərdə, yollarda və ideyalarda axtar' },
  close: { en: 'Close search', az: 'Axtarışı bağla' },
  placeholder: { en: 'Search…', az: 'Axtar…' },
  none: { en: 'Nothing matches.', az: 'Uyğun nəticə yoxdur.' },
  results: { en: 'results', az: 'nəticə' },
  scope: { en: 'Search in', az: 'Harada' },
  all: { en: 'Everything', az: 'Hər yerdə' },
  practice: { en: 'Paths and ideas', az: 'Yollar və ideyalar' },
  path: { en: 'Path', az: 'Yol' },
  concept: { en: 'Idea across courses', az: 'Kurslararası ideya' },
  lessonsN: { en: 'lessons', az: 'dərs' },
}

/** Where to look: one course, the paths and concepts ('practice'), or everything. */
type Scope = CourseId | 'practice' | 'all'

interface Entry {
  key: string
  scope: CourseId | 'practice'
  /** App path without the language prefix. */
  to: string
  title: T
  /** The grey line under the title. */
  sub: (lang: Lang) => string
  /** Lowercased English and Azerbaijani text to match. */
  text: string
  /** Lowercased titles in both languages, for ranking. */
  titles: string
}

const courseOfTrack = new Map(tracks.map((t) => [t.id, t.course]))
const low = (s: string) => s.toLocaleLowerCase('en')
const pick = (x: T, lang: Lang) => (lang === 'az' ? x.az : x.en)
const join = (parts: (string | undefined)[]) => low(parts.filter(Boolean).join(' \n '))

const lessonEntries: Entry[] = lessons.flatMap((l) => {
  const course = courseOfTrack.get(l.track)
  if (!course || !l.Component) return []
  return [
    {
      key: `${course}/${l.slug}`,
      scope: course,
      to: coursePath(course, `/lessons/${l.slug}`),
      title: { en: l.title, az: l.az?.title ?? l.title },
      sub: (lang: Lang) => `${courseInfo[course].label} · ${(lang === 'az' && l.az?.topic) || l.topic}`,
      text: join([l.title, l.summary, l.topic, l.az?.title, l.az?.summary, l.az?.topic, courseInfo[course].label]),
      titles: join([l.title, l.az?.title]),
    },
  ]
})

const practiceEntries: Entry[] = [
  ...paths.map((p) => ({
    key: `path/${p.id}`,
    scope: 'practice' as const,
    to: `/paths/${p.id}`,
    title: p.title,
    sub: (lang: Lang) => `${pick(copy.path, lang)} · ${p.lessons.length} ${pick(copy.lessonsN, lang)}`,
    text: join([p.title.en, p.title.az, p.blurb.en, p.blurb.az, 'path yol']),
    titles: join([p.title.en, p.title.az]),
  })),
  ...concepts.map((c) => ({
    key: `concept/${c.id}`,
    scope: 'practice' as const,
    to: `/concepts/${c.id}`,
    title: c.title,
    sub: (lang: Lang) => pick(copy.concept, lang),
    text: join([c.title.en, c.title.az, c.idea.en, c.idea.az, c.takeaway.en, c.takeaway.az]),
    titles: join([c.title.en, c.title.az]),
  })),
]

// Paths and ideas first: on an equal score they rank above lessons.
const index: Entry[] = [...practiceEntries, ...lessonEntries]

/** Every word must appear somewhere; title hits rank first, then index order. */
function find(query: string, scope: Scope) {
  const words = low(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return index
    .filter((e) => (scope === 'all' || e.scope === scope) && words.every((w) => e.text.includes(w)))
    .map((e, i) => ({ e, score: words.filter((w) => e.titles.includes(w)).length * 1000 - i }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((r) => r.e)
}

/**
 * Navbar search over every built lesson's title, summary and topic, the learning paths and the cross-course ideas,
 * in both languages; a list above the results (ScopeSelect) narrows it to one course, or to paths and ideas. The magnifier (or "/" or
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
  const [scope, setScope] = useState<Scope>('all')
  const [picking, setPicking] = useState(false)
  const results = useMemo(() => find(query, scope), [query, scope])
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const refocusButton = useRef(false)

  const close = (refocus = false) => {
    setOpen(false)
    setPicking(false)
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
  const [shownPath, setShownPath] = useState(pathname)
  if (pathname !== shownPath) {
    setShownPath(pathname)
    setOpen(false)
    setPicking(false)
    setQuery('')
    setActive(0)
  }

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

  const go = (e: Entry) => navigate(localePath(lang, e.to))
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
          <ScopeSelect
            value={scope}
            onChange={(v) => {
              setScope(v)
              setActive(0)
              input.current?.focus()
            }}
            onOpenChange={setPicking}
          />
          <p className="sr-only" aria-live="polite">
            {results.length} {t(copy.results)}
          </p>
          {picking ? null : results.length ? (
            <ul id={listId} role="listbox" aria-label={t(copy.open)} className="max-h-[70vh] overflow-y-auto p-1.5">
              {results.map((r, i) => {
                return (
                  <li
                    key={r.key}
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
                      {pick(r.title, lang)}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-muted">
                      {r.scope !== 'practice' && <CourseIcon course={r.scope} className="size-3.5" />}
                      <span className="truncate">{r.sub(lang)}</span>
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

type Option = { value: Scope; label: string; group?: string }

/**
 * The scope picker: a button that opens a list of every course (with its icon) by group, plus Everything and Paths and
 * ideas. A native <select> can't show icons, so this follows the select-only combobox pattern: Up/Down/Home/End move,
 * Enter or Space picks, Escape closes, a letter jumps to the next option starting with it. The list opens in place of the
 * results (the panel clips anything that would float over it).
 */
function ScopeSelect({
  value,
  onChange,
  onOpenChange,
}: {
  value: Scope
  onChange: (v: Scope) => void
  onOpenChange: (open: boolean) => void
}) {
  const t = useT()
  const lang = useLang()
  const id = useId()
  const [open, setOpenState] = useState(false)
  const [hi, setHi] = useState(0)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const options: Option[] = [
    { value: 'all', label: t(copy.all) },
    { value: 'practice', label: t(copy.practice) },
    ...COURSE_GROUPS.flatMap((g) =>
      (g.courses as readonly CourseId[]).map((c) => ({ value: c, label: courseInfo[c].label, group: g.title[lang] })),
    ),
  ]
  const current = options.find((o) => o.value === value) ?? options[0]
  const setOpen = (o: boolean) => {
    setOpenState(o)
    onOpenChange(o)
  }
  const show = () => {
    setHi(Math.max(0, options.indexOf(current)))
    setOpen(true)
  }
  const pick = (o: Option) => {
    setOpen(false)
    onChange(o.value)
  }

  useEffect(() => {
    if (!open) return
    list.current?.focus()
    const away = (e: Event) => {
      if (!list.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (open) document.getElementById(`${id}-${hi}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, hi, id])

  const icon = (v: Scope, size = 'size-4') =>
    v === 'all' ? (
      <Glass className={`${size} shrink-0 text-muted`} />
    ) : v === 'practice' ? (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className={`${size} shrink-0 text-muted`}>
        <circle cx="6" cy="18" r="2.2" />
        <circle cx="18" cy="6" r="2.2" />
        <path d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5" />
      </svg>
    ) : (
      <CourseIcon course={v} className={size} />
    )

  return (
    <>
      <div className="flex items-center gap-2 border-b border-line px-3 py-2 text-xs text-muted">
        <span id={`${id}-label`}>{t(copy.scope)}</span>
        <button
          ref={button}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-labelledby={`${id}-label ${id}-value`}
          onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={(e) => {
            if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
              e.preventDefault()
              show()
            }
          }}
          className={`flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[var(--radius-sm)] border bg-bg px-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-stack ${
            open ? 'border-stack' : 'border-line'
          }`}
        >
          {icon(current.value)}
          <span id={`${id}-value`} className="truncate">
            {current.label}
          </span>
          <svg viewBox="0 0 24 24" aria-hidden="true" className={`ml-auto size-4 shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={`${id}-${hi}`}
          onKeyDown={(e) => {
            const last = options.length - 1
            const move = (i: number) => {
              e.preventDefault()
              setHi(Math.min(last, Math.max(0, i)))
            }
            if (e.key === 'ArrowDown') move(hi + 1)
            else if (e.key === 'ArrowUp') move(hi - 1)
            else if (e.key === 'Home') move(0)
            else if (e.key === 'End') move(last)
            else if (e.key === 'PageDown') move(hi + 8)
            else if (e.key === 'PageUp') move(hi - 8)
            else if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              pick(options[hi])
            } else if (e.key === 'Escape' || e.key === 'Tab') {
              if (e.key === 'Escape') {
                e.preventDefault()
                e.stopPropagation()
              }
              setOpen(false)
              button.current?.focus()
            } else if (e.key.length === 1 && /\S/.test(e.key)) {
              const k = e.key.toLowerCase()
              const order = [...options.slice(hi + 1), ...options.slice(0, hi + 1)]
              const next = order.find((o) => o.label.toLowerCase().startsWith(k))
              if (next) move(options.indexOf(next))
            }
          }}
          className="max-h-[60vh] overflow-y-auto p-1.5 outline-none"
        >
          {options.map((o, i) => (
            <li key={o.value} role="presentation">
              {o.group && o.group !== options[i - 1]?.group && (
                <div
                  role="presentation"
                  className="px-2 pb-1 pt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                >
                  {o.group}
                </div>
              )}
              <div
                id={`${id}-${i}`}
                role="option"
                aria-selected={o.value === value}
                onMouseEnter={() => setHi(i)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => pick(o)}
                className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-2 text-sm text-ink ${
                  i === hi ? 'bg-line/50' : ''
                } ${o.value === value ? 'font-medium shadow-[inset_2px_0_0_var(--color-stack)]' : ''}`}
              >
                {icon(o.value)}
                {o.label}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
