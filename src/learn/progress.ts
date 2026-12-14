import { useEffect, useSyncExternalStore } from 'react'

/** Sets the tab title for the practice pages. */
export function useDocTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · isometric`
  }, [title])
}

/*
 * What this browser has done: finished lessons and review-gym cards. Saved in localStorage only (no accounts), so it
 * stays on this device. Every read tolerates a missing or broken store.
 */

const KEY = 'iso.progress.v1'

/** One review card's schedule. */
export interface Card {
  /** Days between reviews: 0 = new or just missed. */
  interval: number
  /** When it is due again (ms since epoch). */
  due: number
  seen: number
  missed: number
}

interface Store {
  /** "course/slug" → when the lesson's last step was reached. */
  done: Record<string, number>
  /** "course/slug" → the step (0-based) the reader was last on, for lessons started but not finished. */
  at: Record<string, number>
  /** "course/slug#n" → schedule. */
  cards: Record<string, Card>
  /** Days the gym was finished on, as local yyyy-mm-dd, newest last (capped). */
  days: string[]
}

const empty: Store = { done: {}, at: {}, cards: {}, days: [] }
let cache: Store | null = null
const listeners = new Set<() => void>()

function read(): Store {
  if (cache) return cache
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Store> | null
    cache = { done: s?.done ?? {}, at: s?.at ?? {}, cards: s?.cards ?? {}, days: s?.days ?? [] }
  } catch {
    cache = empty
  }
  return cache
}

function write(next: Store) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Private mode or full storage: progress lasts for this visit only.
  }
  for (const l of listeners) l()
}

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return
    cache = null
    l()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

/** The store as it is now, outside React (for reading once on mount). */
export const readProgress = (): Store => read()

export function useProgress(): Store {
  return useSyncExternalStore(subscribe, read, () => empty)
}

export const lessonKey = (course: string, slug: string) => `${course}/${slug}`

/** Forget finished and started lessons (the gym keeps its schedule). */
export const resetLessons = () => write({ ...read(), done: {}, at: {} })

/** Forget the gym: every card new again, no streak (finished lessons stay). */
export const resetGym = () => write({ ...read(), cards: {}, days: [] })

export function markDone(key: string) {
  const s = read()
  if (s.done[key]) return
  const at = { ...s.at }
  delete at[key]
  write({ ...s, done: { ...s.done, [key]: Date.now() }, at })
}

/** Remember where the reader is in a lesson they haven't finished (step 0 and finished lessons aren't kept). */
export function saveStep(key: string, step: number) {
  const s = read()
  if (s.done[key] || step <= 0 || s.at[key] === step) return
  write({ ...s, at: { ...s.at, [key]: step } })
}

const DAY = 86_400_000

/** Grade a review card: a first hit brings it back in a week, later hits double the gap (at most 60 days); a miss brings it back in 2 days. */
export function grade(id: string, hit: boolean, now = Date.now()) {
  const s = read()
  const c = s.cards[id] ?? { interval: 0, due: now, seen: 0, missed: 0 }
  const interval = hit ? Math.min(60, c.interval ? c.interval * 2 : 7) : 0
  const next: Card = {
    interval,
    due: now + (hit ? interval : 2) * DAY,
    seen: c.seen + 1,
    missed: c.missed + (hit ? 0 : 1),
  }
  write({ ...s, cards: { ...s.cards, [id]: next } })
}

/** Local calendar day, yyyy-mm-dd. */
export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function finishDay() {
  const s = read()
  const t = today()
  if (s.days[s.days.length - 1] === t) return
  write({ ...s, days: [...s.days, t].slice(-400) })
}

/** Consecutive days up to today (or yesterday, if today isn't finished yet). */
export function streak(days: string[]) {
  const set = new Set(days)
  const d = new Date()
  if (!set.has(today(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (set.has(today(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
