import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, type RefObject } from 'react'
import { useT } from '../i18n'
import { ui } from '../i18n/ui'
import type { Stepper } from '../iso'

/**
 * Phones and tablets (below lg): once the reader has scrolled past the player's own controls (reading the code or the
 * console under them) and the player is still on screen, a compact bar pinned to the bottom of the screen steps the
 * lesson. Not before: while the title and scene are in view, the controls are just below.
 */
export function PhoneStepBar({
  stepper: s,
  titles,
  player,
  controls,
}: {
  stepper: Stepper
  titles: string[]
  player: RefObject<HTMLElement | null>
  controls: RefObject<HTMLElement | null>
}) {
  const t = useT()
  const [show, setShow] = useState(false)

  // Checked on scroll and resize (an observer misses a jump from below the screen straight to above it).
  useEffect(() => {
    let frame = 0
    const check = () => {
      frame = 0
      const p = player.current?.getBoundingClientRect()
      const c = controls.current?.getBoundingClientRect()
      if (!p || !c) return
      const past = c.top + c.height / 2 < 0
      const inPlayer = p.bottom > 0 && p.top < window.innerHeight
      setShow(past && inPlayer)
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [player, controls])

  const btn =
    'inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-line bg-surface-2 text-ink active:scale-95 disabled:opacity-40'
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="group"
          aria-label={t(ui.steps)}
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        >
          <div className="h-0.5 bg-line" aria-hidden="true">
            <div
              className="h-full bg-stack transition-[width] duration-200"
              style={{ width: `${((s.index + 1) / s.count) * 100}%` }}
            />
          </div>
          <div className="flex items-center gap-2 px-3 py-2">
            <button type="button" className={btn} onClick={s.prev} disabled={s.atStart} aria-label={t(ui.prev)}>
              <svg
                viewBox="0 0 24 24"
                width={18}
                height={18}
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className={`${btn} border-stack/50 bg-stack/15`}
              onClick={s.toggle}
              aria-label={s.playing ? t(ui.pause) : s.atEnd ? t(ui.replay) : t(ui.play)}
            >
              <svg
                viewBox="0 0 24 24"
                width={18}
                height={18}
                aria-hidden="true"
                fill={s.playing ? 'none' : 'currentColor'}
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  d={s.playing ? 'M8 5v14M16 5v14' : 'M7 4.5v15l12-7.5z'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <p className="min-w-0 flex-1 font-mono text-xs" aria-live="polite">
              <span className="text-stack">
                {String(s.index + 1).padStart(2, '0')} / {s.count}
              </span>{' '}
              <span className="block truncate text-ink">{titles[s.index]}</span>
            </p>
            <button type="button" className={btn} onClick={s.next} disabled={s.atEnd} aria-label={t(ui.next)}>
              <svg
                viewBox="0 0 24 24"
                width={18}
                height={18}
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
