import { useCallback, useEffect, useState } from 'react'

export const SPEEDS = [0.5, 1, 2] as const
export type Speed = (typeof SPEEDS)[number]

/** Base time each step stays on screen while playing, at 1×. */
const STEP_MS = 2200

/**
 * Play / pause / step through a fixed number of steps.
 * Keyboard: ← → step, space toggles play, Home resets (ignored while typing in a field).
 */
export function useStepper(count: number, start = 0) {
  const [index, setIndex] = useState(() => Math.min(Math.max(start, 0), Math.max(count - 1, 0)))
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<Speed>(1)

  const last = count - 1
  // Reaching the last step ends playback (stepping back afterwards doesn't resume it).
  if (playing && index >= last) setPlaying(false)
  const next = useCallback(() => setIndex((i) => Math.min(i + 1, last)), [last])
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), [])
  const reset = useCallback(() => {
    setPlaying(false)
    setIndex(0)
  }, [])
  const toggle = useCallback(() => {
    // Pressing play at the end starts again from the top.
    if (!playing && index >= last) setIndex(0)
    setPlaying(!playing)
  }, [playing, index, last])

  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(next, STEP_MS / speed)
    return () => window.clearTimeout(t)
  }, [playing, index, last, speed, next])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        setPlaying(false)
        next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setPlaying(false)
        prev()
      } else if (e.key === ' ' && !(target instanceof HTMLButtonElement)) {
        e.preventDefault()
        toggle()
      } else if (e.key === 'Home') {
        e.preventDefault()
        reset()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, toggle, reset])

  return {
    index,
    count,
    playing,
    speed,
    setSpeed,
    setIndex: (i: number) => {
      setPlaying(false)
      setIndex(Math.max(0, Math.min(i, last)))
    },
    next: () => {
      setPlaying(false)
      next()
    },
    prev: () => {
      setPlaying(false)
      prev()
    },
    toggle,
    reset,
    atStart: index === 0,
    atEnd: index === last,
  }
}

export type Stepper = ReturnType<typeof useStepper>
