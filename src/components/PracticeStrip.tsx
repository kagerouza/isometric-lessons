import { LangLink, useT } from '../i18n'
import { ui } from '../i18n/ui'
import { PRACTICE } from '../learn/practice'

/** The cross-course practice pages (paths, review gym, concepts), also in the navbar's Practice menu. */
export function PracticeStrip() {
  const t = useT()
  return (
    <section aria-labelledby="practice-title" className="mx-auto max-w-[1240px] px-5 pb-16 sm:px-8">
      <h2 id="practice-title" className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-stack">
        {t(ui.navPractice)}
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {PRACTICE.map((p) => (
          <li key={p.to}>
            <LangLink
              to={p.to}
              className="group flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-5 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-stack/50"
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-display text-lg font-semibold text-ink">{t(p.label)}</span>
                <span className="shrink-0 font-mono text-xs text-muted">{t(p.meta)}</span>
              </span>
              <span className="mt-2 text-[15px] text-muted">{t(p.blurb)}</span>
            </LangLink>
          </li>
        ))}
      </ul>
    </section>
  )
}
