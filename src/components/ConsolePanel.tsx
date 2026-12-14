import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useT } from '../i18n'
import { ui } from '../i18n/ui'

/**
 * A fake devtools console that prints lines as the lesson steps forward. Spaces are kept (route tables
 * and aligned columns), and a long log scrolls inside the panel, always showing the newest line.
 */
export function ConsolePanel({ lines, title = 'console' }: { lines: string[]; title?: string }) {
  const reduce = useReducedMotion()
  const t = useT()
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = list.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])
  return (
    <section
      aria-label={t(ui.consoleLabel)}
      className="rounded-[var(--radius-lg)] border border-line bg-surface font-mono text-sm [font-variant-ligatures:none]"
    >
      <header className="border-b border-line px-4 py-2.5 text-xs text-muted">{title}</header>
      <ol
        ref={list}
        tabIndex={0}
        aria-label={title}
        className="max-h-[26rem] min-h-[7.5rem] overflow-y-auto px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-stack"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {lines.map((l, i) => (
            <motion.li
              key={`${i}-${l}`}
              initial={reduce ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex gap-3 py-0.5"
            >
              <span className="text-muted" aria-hidden="true">
                ›
              </span>
              <span
                className={`min-w-0 whitespace-pre-wrap break-words ${i === lines.length - 1 ? 'text-stack' : 'text-ink'}`}
              >
                {l}
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
        {lines.length === 0 && <li className="text-muted/60">{t(ui.consoleEmpty)}</li>}
      </ol>
    </section>
  )
}
