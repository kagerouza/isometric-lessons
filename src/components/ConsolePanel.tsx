import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

/** A fake devtools console that prints lines as the lesson steps forward. */
export function ConsolePanel({ lines }: { lines: string[] }) {
  const reduce = useReducedMotion()
  return (
    <section
      aria-label="Console output"
      className="rounded-[var(--radius-lg)] border border-line bg-surface font-mono text-sm"
    >
      <header className="border-b border-line px-4 py-2.5 text-xs text-muted">console</header>
      <ol className="min-h-[7.5rem] px-4 py-3" aria-live="polite">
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
              <span className={i === lines.length - 1 ? 'text-stack' : 'text-ink'}>{l}</span>
            </motion.li>
          ))}
        </AnimatePresence>
        {lines.length === 0 && <li className="text-muted/60">nothing logged yet</li>}
      </ol>
    </section>
  )
}
